import { postDetailsPath } from '@/app/(site)/posts/[slug]/path'
import { postList } from '@/lib/post-list'

export type SiteItem = {
  id: string
  title: string
  href: string
  date: Date
  type: 'Article' | 'Experiment' | 'Tool'
  description: string
}

const projects: Omit<SiteItem, 'id'>[] = [
  {
    title: 'Autobuild',
    href: 'https://autobuild.run/',
    date: new Date('2026-06-01'),
    type: 'Tool',
    description: 'Coding agents for your backlog',
  },
  {
    title: 'Vizier',
    href: 'https://vizier.so/',
    date: new Date('2025-08-01'),
    type: 'Tool',
    description: 'AI agents for business analytics',
  },
  {
    title: 'Abiogenesis.fun',
    href: 'https://abiogenesis.fun/',
    date: new Date('2024-08-30'),
    type: 'Experiment',
    description: 'Simulate the emergence of life',
  },
  {
    title: 'Spendwell',
    href: 'https://spendwell.defrex.com/',
    date: new Date('2025-03-26'),
    type: 'Tool',
    description: 'Track spending and subscriptions',
  },
  {
    title: 'Dicetribution',
    href: 'https://dicestribution.com/',
    date: new Date('2024-11-23'),
    type: 'Tool',
    description: 'Calculate dice roll odds',
  },
  {
    title: 'Neuroevolution',
    href: 'https://neuroevolution.defrex.com/',
    date: new Date('2022-12-01'),
    type: 'Experiment',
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

/** Articles and projects, newest first. */
export function siteItems(): SiteItem[] {
  const articles = postList().map(
    ({ slug, title, date }): SiteItem => ({
      id: slug,
      title,
      href: postDetailsPath(slug),
      date,
      type: 'Article',
      description: postDescriptions[slug] ?? '',
    }),
  )
  return [
    ...articles,
    ...projects.map((project) => ({ ...project, id: project.title })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())
}
