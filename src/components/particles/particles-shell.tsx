import { BackgroundGradient } from '@/components/background-gradient/background-gradient'
import { Inline } from '@/components/inline'
import { Stack } from '@/components/stack'
import { Text } from '@/components/text/text'
import { cn } from '@/lib/utils/cn'
import Link from 'next/link'
import type { ReactNode } from 'react'

export function ParticlesShell({ children }: { children: ReactNode }) {
  return (
    <BackgroundGradient>
      <main
        className={cn(
          'flex',
          'flex-col',
          'items-center',
          'min-h-full',
          'min-w-full',
          'justify-start',
          'sm:justify-center',
        )}
      >
        <Stack
          gap={12}
          className={cn(
            'container',
            'mx-auto',
            'max-w-[65ch]',
            'bg-zinc-900/30',
            'rounded-lg',
            'shadow-lg',
            'shadow-violet-800/30',
            'p-8',
            'my-0',
            'sm:my-8',
            'sm:min-h-fit',
          )}
        >
          <header
            className={cn(
              'flex',
              'flex-col',
              'gap-2',
              'sm:flex-row',
              'sm:items-center',
              'sm:justify-between',
            )}
          >
            <Link
              href="/"
              className="self-start text-zinc-100 transition-colors
                hover:text-violet-300"
            >
              <Text value="Aron Jones" size="xl" color="inherit" />
            </Link>

            <Inline className="gap-4">
              <a
                href="https://github.com/defrex"
                className="text-violet-300 transition-colors
                  hover:text-violet-400"
              >
                <Text value="GitHub" color="inherit" />
              </a>
              <a
                href="https://www.linkedin.com/in/aronjones/"
                className="text-violet-300 transition-colors
                  hover:text-violet-400"
              >
                <Text value="LinkedIn" color="inherit" />
              </a>
            </Inline>
          </header>
          {children}
        </Stack>
      </main>
    </BackgroundGradient>
  )
}
