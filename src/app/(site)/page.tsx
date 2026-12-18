import { generateDefaultMetadata } from '@/lib/utils/metadata'

export const metadata = generateDefaultMetadata({
  title: 'Aron Jones',
  description:
    'Personal site and blog of Aron Jones, software engineer and technologist.',
})

// The shared layout keeps the WebGL scene alive across article navigation.
export default function Page() {
  return null
}
