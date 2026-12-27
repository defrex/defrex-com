import { TypeLens } from '@/components/type/type-lens'
import { TypeLinks } from '@/components/type/type-links'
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
        <TypeLinks />
      </header>
      <main>{children}</main>
    </TypeLens>
  )
}
