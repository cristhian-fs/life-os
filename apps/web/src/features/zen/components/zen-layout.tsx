import { ArrowLeftIcon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'

// The first layer is optional: while public/zen-bg.webp doesn't exist the
// browser skips it and the gradients show through.
const BACKDROP = [
  'url(/zen-bg.webp) center / cover no-repeat',
  'radial-gradient(60rem 40rem at 95% 10%, oklch(91% 0.05 60 / 80%), transparent 70%)',
  'radial-gradient(50rem 36rem at 80% 55%, oklch(90% 0.03 250 / 80%), transparent 70%)',
  'radial-gradient(40rem 30rem at 0% 100%, oklch(94% 0.035 80 / 70%), transparent 70%)',
  'oklch(98.8% 0.005 95)',
].join(', ')

export function ZenLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()

  // On <body>, not this wrapper: dialogs, selects and popovers are portaled
  // there. ThemeProvider only writes to <html>, so the user's theme is intact.
  useLayoutEffect(() => {
    document.body.dataset.colorTheme = 'zen'
    return () => {
      delete document.body.dataset.colorTheme
    }
  }, [])

  return (
    <div className="relative isolate flex min-h-svh items-center justify-center bg-background px-4 py-16 text-foreground">
      <div
        aria-hidden
        className="fixed inset-0 -z-10 dark:brightness-20"
        style={{ background: BACKDROP }}
      />
      <div
        aria-hidden
        className="fixed inset-0 -z-10 hidden bg-background/75 dark:block"
      />
      <Link
        to="/dashboard"
        className="absolute top-4 left-4 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeftIcon className="size-3.5" />
        {t('zen.backToDashboard')}
      </Link>
      {children}
    </div>
  )
}
