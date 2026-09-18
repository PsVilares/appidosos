import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CareApp',
  description: 'Care home resident tracking for staff and family',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
