import type { ReactNode } from 'react'

/** A page section with its label set vertically down the margin. */
export function TypeSection({
  label,
  heading: Heading = 'h2',
  children,
}: {
  label: string
  heading?: 'h2' | 'p'
  children: ReactNode
}) {
  return (
    <section className="type-section">
      <Heading className="type-label">{label}</Heading>
      <div className="type-column">{children}</div>
    </section>
  )
}
