import { LoginForm } from './LoginForm'
import { ThemeToggle } from '@/components/ThemeToggle'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>
}) {
  const params = await searchParams

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <LoginForm redirectTo={params.redirectTo ?? '/'} urlError={params.error} />
    </div>
  )
}
