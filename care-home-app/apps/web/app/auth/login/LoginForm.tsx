'use client'

import { useActionState, useState } from 'react'
import { signInWithPassword, signInWithMagicLink } from './actions'

type Props = {
  redirectTo: string
  urlError?: string
}

type Tab = 'password' | 'magic'

export function LoginForm({ redirectTo, urlError }: Props) {
  const [tab, setTab] = useState<Tab>('password')

  const [passwordState, passwordAction, passwordPending] = useActionState(
    signInWithPassword,
    { error: null }
  )

  const [magicState, magicAction, magicPending] = useActionState(
    signInWithMagicLink,
    { error: null, sent: false }
  )

  return (
    <div className="w-full max-w-sm">

      {/* Logo / brand */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-teal-700 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Care Home</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Caregiver portal</p>
      </div>

      {/* Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          {(['password', 'magic'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-3.5 text-sm font-medium transition-colors ${
                tab === t
                  ? 'text-teal-700 dark:text-teal-400 border-b-2 border-teal-700 -mb-px bg-white dark:bg-gray-900'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t === 'password' ? 'Password' : 'Magic link'}
            </button>
          ))}
        </div>

        <div className="p-6">

          {/* URL-level error (e.g. from OAuth callback) */}
          {urlError && (
            <div className="mb-4 px-3 py-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-400">
              {urlError === 'no_caregiver'
                ? 'Your account is not linked to a caregiver profile. Contact your administrator.'
                : 'Authentication error. Please try again.'}
            </div>
          )}

          {/* Password tab */}
          {tab === 'password' && (
            <form action={passwordAction} className="space-y-4">
              <input type="hidden" name="redirectTo" value={redirectTo} />

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@carehome.org"
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder:text-gray-300 dark:placeholder:text-gray-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder:text-gray-300 dark:placeholder:text-gray-600"
                />
              </div>

              {passwordState.error && (
                <p className="text-sm text-red-600 dark:text-red-400">{passwordState.error}</p>
              )}

              <button
                type="submit"
                disabled={passwordPending}
                className="w-full py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {passwordPending ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          )}

          {/* Magic link tab */}
          {tab === 'magic' && (
            <>
              {magicState.sent ? (
                <div className="text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center mx-auto mb-3">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Check your email</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">We sent a sign-in link to your inbox. It expires in 1 hour.</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 text-xs text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    Send again
                  </button>
                </div>
              ) : (
                <form action={magicAction} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="magic-email" className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      Email
                    </label>
                    <input
                      id="magic-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@carehome.org"
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder:text-gray-300 dark:placeholder:text-gray-600"
                    />
                  </div>

                  {magicState.error && (
                    <p className="text-sm text-red-600 dark:text-red-400">{magicState.error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={magicPending}
                    className="w-full py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                  >
                    {magicPending ? 'Sending…' : 'Send magic link'}
                  </button>

                  <p className="text-xs text-center text-gray-400 dark:text-gray-500">
                    We'll email you a one-time sign-in link — no password needed.
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
        Access is restricted to registered caregivers only.
      </p>
    </div>
  )
}
