import { Inline } from '@/components/inline'
import { PageContainer } from '@/components/page-container'
import { Stack } from '@/components/stack'
import { TextLink } from '@/components/text-link'
import { Text } from '@/components/text/text'
import type { SiteItem } from '@/lib/site-items'
import { ExternalLinkIcon } from 'lucide-react'

const typeColors: Record<SiteItem['type'], string> = {
  Article: 'text-indigo-300',
  Experiment: 'text-emerald-300',
  Tool: 'text-amber-200',
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function ItemList({ items }: { items: SiteItem[] }) {
  return (
    <PageContainer>
      {items.map(({ id, title, href, date, type, description }) => (
        <TextLink key={id} href={href}>
          <Stack gap={3}>
            <Inline gap={1}>
              <Text value={dateFormat.format(date)} size="sm" color="light" />
              <Text value="·" size="sm" color="light" />
              <Text value={type} size="sm" className={typeColors[type]} />
            </Inline>
            <Inline gap={1}>
              <Text value={title} color="inherit" />
              {!href.startsWith('/') && <ExternalLinkIcon className="size-3" />}
            </Inline>
            {description && <Text value={description} size="sm" color="light" />}
          </Stack>
        </TextLink>
      ))}
    </PageContainer>
  )
}
