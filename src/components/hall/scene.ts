import * as T from 'three'
import { doorGeometry } from './relief'
import { travel, passage, passageDuration, type Pose } from './motion'
import { Entry, theme } from './themes'
import { frame, floor, floorMask } from './art'

export type SceneControls = ReturnType<typeof createScene>
export function createScene(
  canvas: HTMLCanvasElement,
  panel: HTMLElement,
  items: Entry[],
  highlight: (i: number) => void,
  start: (href: string) => void,
  finish: (href: string) => void,
  setTransition: (active: boolean) => void,
) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    stencil: true,
  })
  if (!context) throw new Error('WebGL unavailable')
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
    stencil: true,
  })
  const world = new T.Scene()
  // The hallway and sky stay unlit. Only the door surfaces catch these lights.
  const key = new T.DirectionalLight(0xffedda, 2.1)
  key.position.set(-0.45, 1, 1)
  const fill = new T.DirectionalLight(0xcddcff, 1.2)
  fill.position.set(1, 0.35, 0.6)
  world.add(key, fill, new T.AmbientLight(0xffffff, 1.78))
  const camera = new T.PerspectiveCamera(60, 1, 0.04, 100)
  world.add(camera)
  const sky = canvas.previousElementSibling as HTMLElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const keys = new Set<string>()
  const clock = new T.Clock()
  const loader = new T.TextureLoader()
  const textures = new Set<T.Texture>()
  const failedTextures = new Set<T.Texture>()
  function texture(source: HTMLCanvasElement | string) {
    const map =
      typeof source === 'string'
        ? loader.load(
            source,
            () => {
              dirty = true
            },
            undefined,
            () => failedTextures.add(map),
          )
        : new T.CanvasTexture(source)
    map.colorSpace = T.SRGBColorSpace
    textures.add(map)
    return map
  }
  function plane(
    parent: T.Object3D,
    w: number,
    h: number,
    map: T.Texture,
    opacity = 1,
  ) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        opacity,
        side: T.DoubleSide,
        alphaTest: 0.001,
        depthWrite: true,
      }),
    )
    parent.add(mesh)
    return mesh
  }
  const paving = texture(floor())
  paving.wrapT = T.RepeatWrapping
  paving.repeat.y = 11
  const ground = plane(world, 24, 110, paving, 0.86)
  ground.material.alphaMap = new T.CanvasTexture(floorMask())
  textures.add(ground.material.alphaMap)
  ground.rotation.x = -Math.PI / 2
  ground.position.z = -12
  ground.renderOrder = 1
  const edge = new T.MeshBasicMaterial({ color: 0x55382a, transparent: true })
  const doors = items.map((item, i) => {
    const side = i % 2 ? 1 : -1
    const { index } = theme(item.id)
    const group = new T.Group()
    group.position.set(side * 3.04, 0, -7 - 5 * Math.floor(i / 2))
    group.rotation.y = -side * 0.78
    world.add(group)
    const frameMap = texture(frame(item))
    const frameHeight = frameMap.image.height / 200
    const trim = plane(group, 3, frameHeight, frameMap)
    trim.position.y = frameHeight / 2
    trim.renderOrder = 4
    const hinge = new T.Group()
    group.add(hinge)
    hinge.position.set(-1.1, 2.225, -0.08)
    const faceMap = texture('/hall/door-' + index + '.webp')
    faceMap.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy())
    // The large forms are sculpted in the mesh. Use the artwork for small
    // embossed details and for the brighter metal's specular response.
    const panelMaterial = new T.MeshPhongMaterial({
      bumpMap: faceMap,
      bumpScale: 0.009,
      specularMap: faceMap,
      specular: 0x98918a,
      shininess: 32,
      map: faceMap,
      transparent: true,
    })
    const leaf = new T.LOD()
    const materials = [edge, edge, edge, edge, panelMaterial, edge]
    // Only subdivide finely enough to resolve the relief at this distance.
    for (const [distance, segments] of [
      [0, 72],
      [9, 28],
      [16, 12],
    ]) {
      const mesh = new T.Mesh(doorGeometry(index, segments), materials)
      mesh.renderOrder = 3
      leaf.addLevel(mesh, distance, 0.08)
    }
    hinge.add(leaf)
    leaf.position.x = 1.1
    const mirror = plane(group, 3, frameHeight, frameMap, 0.35)
    mirror.position.y = -frameHeight / 2
    mirror.scale.y = -1
    const reflection = plane(group, 2.2, 3.95, faceMap, 0.48)
    reflection.position.y = -2.225
    reflection.scale.y = -1
    // Keep the room behind the moving door until the camera crosses the sill.
    const mask = plane(group, 2.2, 3.95, faceMap)
    mask.position.y = 2.225
    mask.renderOrder = 5
    mask.visible = false
    Object.assign(mask.material, {
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilZPass: T.ReplaceStencilOp,
    })
    return { group, mask, leaf, hinge, trim }
  })
  // A single panorama fills the opening, then matches the article's CSS
  // background exactly at the end of the dolly, including on portrait screens.
  const room = plane(camera, 1, 1, paving)
  room.visible = false
  room.position.z = -10
  room.renderOrder = 6
  Object.assign(room.material, {
    depthTest: false,
    depthWrite: false,
    stencilRef: 1,
    stencilFunc: T.EqualStencilFunc,
  })
  const panoramas = new Map<number, T.Texture>()
  function panorama(i: number) {
    const cached = panoramas.get(i)
    if (cached) return cached
    const map = texture(theme(items[i].id).image)
    panoramas.set(i, map)
    return map
  }
  let reading = false
  let exiting = false
  let waiting = 0
  let dirty = true,
    preview = -1,
    entering = -1,
    elapsed = 0,
    offset = 0,
    desiredOffset = 0
  const home = () => ({ x: 0, z: 0, yaw: 0, pitch: 0 })
  const pose = home()
  let returnPose = home()
  let trip: ReturnType<typeof travel> | null = null
  let manual = false
  function glide(destination: Pose, opening = false) {
    manual = false
    trip = travel(pose, destination, opening)
  }
  let saved = home()
  function resize() {
    dirty = true
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setSize(w, h, false)
    alignCamera()
  }
  function alignCamera() {
    desiredOffset =
      canvas.clientWidth > 760 && !panel.inert && entering < 0
        ? (panel.offsetLeft + panel.offsetWidth) * 0.47
        : 0
  }
  resize()
  offset = desiredOffset
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new MutationObserver(alignCamera)
  visibility.observe(panel, { attributes: true, attributeFilter: ['inert'] })
  function face(i: number, distance: number) {
    const { group } = doors[i]
    const p = group.localToWorld(new T.Vector3(0, 0, distance))
    return { x: p.x, z: p.z, yaw: group.rotation.y, pitch: 0 }
  }
  function focus(i: number) {
    if (entering >= 0 || preview === i) return
    if (preview === -1 && manual) saved = { ...pose }
    preview = i
    if (items[i].href.startsWith('/')) panorama(i)
    highlight(i)
    glide(face(i, 6.6))
  }
  function leave() {
    if (entering >= 0 || preview < 0) return
    glide(saved)
    preview = -1
    highlight(-1)
  }
  function reset() {
    if (entering >= 0) return
    preview = -1
    highlight(-1)
    saved = home()
    glide(saved)
  }
  function enter(i: number) {
    if (entering >= 0) return
    const href = items[i].href
    if (!href.startsWith('/')) {
      window.open(href, '_blank', 'noopener,noreferrer')
      return
    }
    if (reduced.matches) {
      finish(href)
      return
    }
    returnPose = preview >= 0 ? saved : { ...pose }
    keys.clear()
    entering = i
    room.material.map = panorama(i)
    desiredOffset = 0
    glide(face(i, 5.6), true)
    start(href)
  }
  function clearPassage() {
    if (entering >= 0) {
      const { hinge, mask, leaf } = doors[entering]
      hinge.rotation.y = 0
      mask.visible = false
      for (const level of leaf.children) level.renderOrder = 3
    }
    room.visible = false
    elapsed = 0
    waiting = 0
    entering = -1
    exiting = false
    preview = -1
    highlight(-1)
    dirty = true
    alignCamera()
  }

  // This also handles the browser's history buttons and direct article URLs.
  function navigate(path: string) {
    if (path !== '/') {
      reading = true
      keys.clear()
      trip = null
      const i = items.findIndex((item) => item.href === path)
      if (i !== entering) {
        clearPassage()
        returnPose = home()
        entering = i
      }
      if (i >= 0) {
        elapsed = passageDuration
        room.material.map = panorama(i)
      }
      return
    }
    if (!reading) return
    reading = false
    if (entering < 0 || reduced.matches || !room.material.map?.image) {
      clearPassage()
      Object.assign(pose, returnPose)
      setTransition(false)
      return
    }
    setTransition(true)
    exiting = true
    manual = false
    offset = desiredOffset = 0
    dirty = true
    clock.getDelta()
  }
  function renderPassage(w: number, h: number) {
    const { hinge, leaf, mask } = doors[entering]
    const { angle, distance } = passage(elapsed)
    hinge.rotation.y = angle
    for (const level of leaf.children) level.renderOrder = 7
    Object.assign(pose, face(entering, distance))
    // Switch off the stencil only once the doorway covers the viewport.
    mask.visible = distance > 0.08
    room.material.stencilWrite = mask.visible
    room.visible = true
    const image = room.material.map!.image
    const aspect = image.width / image.height
    const viewHeight = 20 * Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    // Let the vista grow with the approach until its edges would become visible.
    const zoom = 1 - 0.18 * T.MathUtils.smoothstep(distance, 3.95, 5.6)
    const height = viewHeight * Math.max(1, w / h / aspect) * zoom
    room.scale.set(height * aspect, height, 1)
  }
  const ray = new T.Raycaster()
  const targets = doors.map(({ trim }) => trim)
  function pick(x: number, y: number) {
    ray.setFromCamera(
      new T.Vector2(
        (x / canvas.clientWidth) * 2 - 1,
        1 - (y / canvas.clientHeight) * 2,
      ),
      camera,
    )
    const hit = ray
      .intersectObjects(targets)
      .find(
        ({ uv }) => uv && Math.abs(uv.x - 0.5) <= 250 / 600 && uv.y <= 0.975,
      )
    return hit ? targets.findIndex((target) => target === hit.object) : -1
  }
  function click(e: MouseEvent) {
    const i = pick(e.clientX, e.clientY)
    if (i >= 0) enter(i)
    else reset()
  }
  function hover(e: PointerEvent) {
    const i = pick(e.clientX, e.clientY)
    canvas.style.cursor = i >= 0 ? 'pointer' : 'default'
    if (preview < 0) highlight(i)
  }
  function down(e: KeyboardEvent) {
    if (reading || e.metaKey || e.ctrlKey || e.altKey || entering >= 0) return
    if (e.key === 'Escape') reset()
    if (
      e.key === 'Enter' &&
      !e.repeat &&
      !(e.target as Element).closest('a,button')
    ) {
      const i = pick(canvas.clientWidth / 2 + offset, canvas.clientHeight / 2)
      if (i >= 0) enter(i)
    }
    if (
      ![
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowRight',
        'ArrowDown',
        'ArrowLeft',
      ].includes(e.code)
    )
      return
    e.preventDefault()
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur()
    keys.add(e.code)
    trip = null
    manual = true
    preview = -1
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.code)
  }
  function clear() {
    keys.clear()
  }
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', clear)
  canvas.addEventListener('click', click)
  canvas.addEventListener('pointermove', hover)
  function tick() {
    if (reading) return
    const dt = Math.min(0.08, clock.getDelta())
    if (
      !dirty &&
      entering < 0 &&
      !keys.size &&
      Math.abs(desiredOffset - offset) < 0.05 &&
      !trip
    )
      return
    dirty = false
    const ease = reduced.matches ? 1 : 1 - Math.exp(-6 * dt)
    if (trip) {
      if (trip(pose, reduced.matches ? Infinity : dt)) trip = null
    } else if (entering >= 0) {
      const map = room.material.map!
      if (!map.image) {
        // Never trap the visitor behind a missing or stalled download.
        waiting += dt
        if (failedTextures.has(map) || waiting > 3) {
          reading = true
          finish(items[entering].href)
        }
        return
      }
      elapsed = T.MathUtils.clamp(
        elapsed + (exiting ? -dt : dt),
        0,
        passageDuration,
      )
      if (exiting && elapsed === 0) {
        Object.assign(pose, face(entering, 5.6))
        clearPassage()
        saved = returnPose
        glide(returnPose, true)
        setTransition(false)
      }
    } else if (manual) {
      const axis = (a: string, b: string) =>
        Number(keys.has(a)) - Number(keys.has(b))
      pose.yaw += axis('ArrowLeft', 'ArrowRight') * dt * 1.5
      pose.pitch = T.MathUtils.clamp(
        pose.pitch + axis('ArrowUp', 'ArrowDown') * dt,
        -0.85,
        0.85,
      )
      const forward = axis('KeyW', 'KeyS') * dt * 4,
        right = axis('KeyD', 'KeyA') * dt * 4
      const { sin, cos } = Math
      pose.x = T.MathUtils.clamp(
        pose.x + right * cos(pose.yaw) - forward * sin(pose.yaw),
        -1.84,
        1.84,
      )
      pose.z = T.MathUtils.clamp(
        pose.z - forward * cos(pose.yaw) - right * sin(pose.yaw),
        doors[doors.length - 1].group.position.z - 3,
        3,
      )
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    offset += (desiredOffset - offset) * ease
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(h / (2 * Math.min(0.95 * h, 0.68 * (w - offset * 2)))),
    )
    camera.setViewOffset(w, h, -offset, 0, w, h)
    if (entering >= 0 && !trip && elapsed > 0) renderPassage(w, h)
    camera.position.set(pose.x, 2.17, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
    const skyHeight = Math.max(h * 1.26, w * 0.78)
    const pan = T.MathUtils.clamp(
      offset + Math.sin(pose.yaw) * w * 0.16,
      w / 2 - skyHeight * 0.887,
      skyHeight * 0.887 - w / 2,
    )
    const tilt = T.MathUtils.clamp(
      pose.pitch * h * 0.46 - h * 0.07,
      (h - skyHeight) / 2,
      (skyHeight - h) / 2,
    )
    sky.style.backgroundSize = 'auto ' + skyHeight + 'px'
    sky.style.backgroundPosition =
      'calc(50% + ' + pan + 'px) calc(50% + ' + tilt + 'px)'
    renderer.render(world, camera)
    if (entering >= 0 && !exiting && elapsed === passageDuration) {
      reading = true
      finish(items[entering].href)
    }
    if (manual && keys.size) highlight(pick(w / 2 + offset, h / 2))
  }
  renderer.setAnimationLoop(tick)
  return {
    navigate,
    preview: focus,
    leave,
    enter,
    reset,
    dispose() {
      observer.disconnect()
      visibility.disconnect()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('pointermove', hover)
      renderer.setAnimationLoop(null)
      world.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material))
            obj.material.forEach((material) => material.dispose())
          else obj.material.dispose()
        }
      })
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    },
  }
}
