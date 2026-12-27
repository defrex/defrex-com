import { TypeIndex } from '@/components/type/type-index'
import { siteItems } from '@/lib/site-items'
import { generateDefaultMetadata } from '@/lib/utils/metadata'

export const metadata = generateDefaultMetadata({
  title: 'Aron Jones',
  description:
    'Personal site and blog of Aron Jones, product engineer and generalist thinker.',
})

export default function Page() {
  return <TypeIndex items={siteItems()} />
}
