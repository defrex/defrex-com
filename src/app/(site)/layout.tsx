import { DesignPicker } from '@/components/design/design-picker'
import { DesignView } from '@/components/design/design-view'
import { Hall } from '@/components/hall/hall'
import { ParticlesShell } from '@/components/particles/particles-shell'
import { TypeShell } from '@/components/type/type-shell'
import { siteItems } from '@/lib/site-items'

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const items = siteItems().map(({ id, title, href, date, description }) => ({
    id,
    title,
    href,
    year: date.getUTCFullYear(),
    description,
  }))
  return (
    <>
      <DesignPicker />
      <DesignView
        hallway={
          <>
            <Hall items={items} />
            {children}
          </>
        }
        particles={<ParticlesShell>{children}</ParticlesShell>}
        type={<TypeShell>{children}</TypeShell>}
      />
    </>
  )
}
