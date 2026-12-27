import { TypeSection } from '@/components/type/type-section'
import { curlyQuotes } from '@/lib/utils/curly-quotes'
import type { ReactNode } from 'react'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export function TypeArticle({
  title,
  date,
  children,
}: {
  title: string
  date: Date
  children: ReactNode
}) {
  return (
    <article className="type-article">
      <TypeSection label="Writing" heading="p">
        <time className="type-note" dateTime={date.toISOString()}>
          {dateFormat.format(date)}
        </time>
        <h1 className="type-headline">{curlyQuotes(title)}</h1>
        <div className="type-body">{children}</div>
      </TypeSection>
    </article>
  )
}
