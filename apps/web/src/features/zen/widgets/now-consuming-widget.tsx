import { useWorks } from '#/features/works/api/get-works'
import { workTypeIcon } from '#/features/works/lib/format'
import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { VaultPanel } from '#/features/zen/panels'
import { WorkStatus } from '#/types/api'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

export function NowConsumingWidget() {
  const { t } = useTranslation()
  const works = useWorks()
  const inProgress = (works.data ?? [])
    .filter((work) => work.status === WorkStatus.IN_PROGRESS)
    .sort((a, b) => (b.started_at ?? '').localeCompare(a.started_at ?? ''))
  const work = inProgress.at(0)
  const Icon = work && workTypeIcon[work.type]

  return (
    <WidgetShell
      label={t('zen.consuming.label')}
      panel={{ title: t('routes.vault.index'), content: <VaultPanel /> }}
    >
      {works.isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : !works.data ? (
        <WidgetMessage>{t('zen.loadError')}</WidgetMessage>
      ) : !work || !Icon ? (
        <WidgetMessage>{t('zen.consuming.empty')}</WidgetMessage>
      ) : (
        <div className="flex max-w-full items-center gap-4">
          {work.image_url ? (
            <img
              src={work.image_url}
              alt=""
              className="h-24 w-16 shrink-0 rounded-md object-cover"
            />
          ) : (
            <Icon weight="light" className="size-9 shrink-0" aria-hidden />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xs text-muted-foreground">
              {t('zen.consuming.label')}
              {inProgress.length > 1 &&
                ` · ${t('zen.consuming.more', { count: inProgress.length - 1 })}`}
            </p>
            <p className="line-clamp-2 font-medium" title={work.title}>
              {work.title}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {work.creator}
            </p>
          </div>
        </div>
      )}
    </WidgetShell>
  )
}
