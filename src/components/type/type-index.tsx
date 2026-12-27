import { TypeLinks } from '@/components/type/type-links'
import { TypeName } from '@/components/type/type-name'
import { TypeSection } from '@/components/type/type-section'
import type { SiteItem } from '@/lib/site-items'
import { curlyQuotes } from '@/lib/utils/curly-quotes'
import Link from 'next/link'

export function TypeIndex({ items }: { items: SiteItem[] }) {
  const sections = [
    { label: 'Projects', items: items.filter((i) => i.type !== 'Article') },
    { label: 'Writing', items: items.filter((i) => i.type === 'Article') },
  ]
  return (
    <div>
      <h1 className="type-nameplate">
        <TypeName />
      </h1>
      <div className="type-intro">
        <p>Product engineer and generalist thinker</p>
        <TypeLinks />
      </div>
      {sections.map(({ label, items }) => (
        <TypeSection key={label} label={label}>
          <ul className="type-list">
            {items.map(({ id, title, href, date, description }) => (
              <li key={id}>
                <Link href={href}>
                  <span className="type-title">{curlyQuotes(title)}</span>
                  <span className="type-note">{description}</span>
                  <time className="type-note" dateTime={date.toISOString()}>
                    {date.getUTCFullYear()}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </TypeSection>
      ))}
    </div>
  )
}
