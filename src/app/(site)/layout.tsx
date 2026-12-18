import { postDetailsPath } from '@/app/(site)/posts/[slug]/path'
import { Hall } from '@/components/hall/hall'
import { postList } from '@/lib/post-list'

const projects = [
  {
    title: 'Autobuild',
    href: 'https://autobuild.run/',
    year: 2026,
    description: 'Coding agents for your backlog',
  },
  {
    title: 'Vizier',
    href: 'https://vizier.so/',
    year: 2025,
    description: 'AI agents for business analytics',
  },
  {
    title: 'Abiogenesis.fun',
    href: 'https://abiogenesis.fun/',
    year: 2024,
    description: 'Simulate the emergence of life',
  },
  {
    title: 'Spendwell',
    href: 'https://spendwell.defrex.com/',
    year: 2025,
    description: 'Track spending and subscriptions',
  },
  {
    title: 'Dicetribution',
    href: 'https://dicestribution.com/',
    year: 2024,
    description: 'Calculate dice roll odds',
  },
  {
    title: 'Neuroevolution',
    href: 'https://neuroevolution.defrex.com/',
    year: 2022,
    description: 'Watch neural networks evolve',
  },
]

const postDescriptions: Record<string, string> = {
  'burn-damage': 'How burn damage stacks',
  'first-know-all-you-believe-is-wrong': 'The limits of certainty',
  'free-will': 'Free will and the sense of self',
  'maxwells-demon-is-you': 'The energy cost of thought',
  normativity: 'How groups think as one',
}

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const articles = postList().map(({ slug, title, date }) => ({
    id: slug,
    title,
    year: date.getUTCFullYear(),
    description: postDescriptions[slug] ?? '',
    href: postDetailsPath(slug),
  }))
  const items = [
    ...articles,
    ...projects.map((project) => ({ ...project, id: project.title })),
  ]
  return (
    <>
      <Hall items={items} />
      {children}
    </>
  )
}
