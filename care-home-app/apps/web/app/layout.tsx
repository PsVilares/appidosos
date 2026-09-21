import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CareApp',
  description: 'Care home resident tracking for staff and family',
}

// Sets `.dark` on <html> before React hydrates, based on a saved preference
// or the OS setting. Runs synchronously and blocking to avoid a flash of
// the wrong theme on load. Wrapped in try/catch since localStorage can
// throw in some browser contexts (private browsing, blocked storage).
const NO_FLASH_THEME_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'dark' || stored === 'light'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
