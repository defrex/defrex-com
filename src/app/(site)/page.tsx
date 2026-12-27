import { DesignView } from '@/components/design/design-view'
import { ItemList } from '@/components/particles/item-list'
import { TypeIndex } from '@/components/type/type-index'
import { generateDefaultMetadata } from '@/lib/utils/metadata'
import { siteItems } from '@/lib/site-items'

export const metadata = generateDefaultMetadata({
  title: 'Aron Jones',
  description:
    'Personal site and blog of Aron Jones, software engineer and technologist.',
})

export default function Page() {
  const items = siteItems()
  return (
    <DesignView
      // The shared layout keeps the WebGL scene alive across article navigation.
      hallway={null}
      particles={<ItemList items={items} />}
      type={<TypeIndex items={items} />}
    />
  )
}
