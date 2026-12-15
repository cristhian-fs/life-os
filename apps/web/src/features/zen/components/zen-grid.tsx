import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { zenWidgets } from '#/features/zen/widgets'
import { CatchBoundary } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

function WidgetError() {
  const { t } = useTranslation()
  return (
    <WidgetShell label={t('zen.loadError')}>
      <WidgetMessage>{t('zen.loadError')}</WidgetMessage>
    </WidgetShell>
  )
}

export function ZenGrid() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="grid w-full max-w-5xl auto-rows-[13rem] grid-cols-1 gap-1 md:auto-rows-auto md:grid-cols-3 md:grid-rows-[10rem_13rem_13rem]">
        {zenWidgets.map(({ id, Component, mobileOrder }, index) => (
          <div
            key={id}
            className={cn(
              'min-w-0 motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-2',
              mobileOrder,
            )}
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <CatchBoundary getResetKey={() => id} errorComponent={WidgetError}>
              <Component />
            </CatchBoundary>
          </div>
        ))}
      </main>
    </MotionConfig>
  )
}
