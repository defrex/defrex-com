import { TypeLens } from '@/components/type/type-lens'
import { TypeName } from '@/components/type/type-name'
import '@fontsource-variable/outfit'
import Link from 'next/link'
import type { ReactNode } from 'react'
import './type.css'

export function TypeShell({ children }: { children: ReactNode }) {
  return (
    <TypeLens>
      <header>
        <Link href="/">
          <TypeName />
        </Link>
        <nav>
          <a href="https://github.com/defrex">GitHub</a>
          <a href="https://www.linkedin.com/in/aronjones/">LinkedIn</a>
        </nav>
      </header>
      <main>{children}</main>
    </TypeLens>
  )
}
