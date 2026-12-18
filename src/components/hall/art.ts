import { Entry } from './themes'

function surface(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')!
}

// Feather the two axes separately so that the corners blend as well.
function feather(
  c: CanvasRenderingContext2D,
  side: number,
  top: number,
  bottom: number,
) {
  const { width, height } = c.canvas
  c.save()
  c.globalCompositeOperation = 'destination-in'
  function fade(gradient: CanvasGradient, start: number, end: number) {
    gradient.addColorStop(0, 'transparent')
    gradient.addColorStop(start, 'black')
    gradient.addColorStop(1 - end, 'black')
    gradient.addColorStop(1, 'transparent')
    c.fillStyle = gradient
    c.fillRect(0, 0, width, height)
  }
  fade(c.createLinearGradient(0, 0, width, 0), side, side)
  fade(c.createLinearGradient(0, 0, 0, height), top, bottom)
  c.restore()
}

// Shadow the lettering itself so the sky remains visible between the doors.
export function frame(item: Entry) {
  const c = surface(600, 1000)
  c.textAlign = 'center'
  function label(text: string, y: number) {
    c.shadowColor = '#030513'
    c.shadowBlur = 28
    c.lineWidth = 6
    c.strokeStyle = '#040516ad'
    c.strokeText(text, 300, y, 459)
    c.shadowBlur = 6
    c.fillStyle = '#fff1d6'
    c.fillText(text, 300, y, 459)
  }
  const words = item.title.split(' ')
  if (item.title.length > 22) {
    // Balance long essay titles across two engraved lines.
    let split = 1
    for (let i = 2; i < words.length; i++) {
      const distance = (n: number) =>
        Math.abs(words.slice(0, n).join(' ').length - item.title.length / 2)
      if (distance(i) < distance(split)) split = i
    }
    c.font = '39px Georgia'
    label(words.slice(0, split).join(' '), 86)
    label(words.slice(split).join(' '), 124)
  } else {
    c.font = '53px Georgia'
    label(item.title, 110)
  }
  return c.canvas
}

export function floor() {
  const c = surface(1024, 1024)
  const stone = c.createLinearGradient(0, 0, 1024, 0)
  stone.addColorStop(0, '#10121b')
  stone.addColorStop(0.5, '#292c38')
  stone.addColorStop(1, '#10121b')
  c.fillStyle = stone
  c.fillRect(0, 0, 1024, 1024)
  c.strokeStyle = '#080a1266'
  c.lineWidth = 2
  for (let x = 0; x < 1024; x += 256)
    for (let y = 0; y < 1024; y += 256) c.strokeRect(x, y, 256, 256)
  return c.canvas
}

// Keep the falloff independent of the repeating stone texture.
export function floorMask() {
  const c = surface(256, 512)
  c.fillStyle = 'white'
  c.fillRect(0, 0, 256, 512)
  feather(c, 0.36, 0.4, 0.37)
  c.globalCompositeOperation = 'destination-over'
  c.fillStyle = 'black'
  c.fillRect(0, 0, 256, 512)
  return c.canvas
}
