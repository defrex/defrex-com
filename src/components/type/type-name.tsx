import type { ReactNode } from 'react'

/** The name as a wordmark. Its j is dotless, with a red dot placed above. */
export function TypeName({
  dot = <span className="type-dot" />,
}: {
  dot?: ReactNode
}) {
  return (
    <>
      <span className="sr-only">Aron Jones</span>
      <span aria-hidden>aron </span>
      <span className="type-j">
        <span aria-hidden>ȷ</span>
        {dot}
      </span>
      <span aria-hidden>ones</span>
    </>
  )
}
