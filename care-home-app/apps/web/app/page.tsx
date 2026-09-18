import { redirect } from 'next/navigation'

// Middleware already gates unauthenticated access, so the root route just
// hands off to the dashboard.
export default function RootPage() {
  redirect('/dashboard')
}
