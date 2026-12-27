import { designScript } from '@/lib/designs'
import { cn } from '@/lib/utils/cn'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import type React from 'react'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: designScript }} />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%2210 0 100 100%22><text y=%22.90em%22 font-size=%2290%22>🤍</text></svg>"
        ></link>
      </head>
      <body className={cn('font-[Inter]', 'h-screen')}>
        {children}
      </body>
    </html>
  )
}
