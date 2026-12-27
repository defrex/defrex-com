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
    <html lang="en">
      <body className={cn('font-[Inter]', 'h-screen')}>
        {children}
      </body>
    </html>
  )
}
