import { ArrowUpRightIcon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export function WidgetShell({
  label,
  href,
  className,
  children,
}: {
  label: string
  href?: LinkProps['to']
  className?: string
  children: React.ReactNode
}) {
  const { t } = useTranslation()

  return (
    <section
      aria-label={label}
      className={cn(
        'group/widget relative flex size-full min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border bg-card/90 p-4 text-card-foreground backdrop-blur-sm',
        className,
      )}
    >
      {children}
      {href && (
        <Link
          to={href}
          aria-label={t('zen.openPage', { page: label })}
          className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground opacity-50 transition-opacity outline-none group-hover/widget:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowUpRightIcon className="size-3.5" />
        </Link>
      )}
    </section>
  )
}

/** Quiet one-liner for a widget's empty and error states. */
export function WidgetMessage({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-sm text-muted-foreground">{children}</p>
}
