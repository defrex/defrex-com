import { TypeShell } from '@/components/type/type-shell'

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <TypeShell>{children}</TypeShell>
}
