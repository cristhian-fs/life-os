import { useWorks } from '#/features/works/api/get-works'
import { WorkProgressActions } from '#/features/works/components/work-progress-actions'
import { workTypeLabel } from '#/features/works/lib/format'
import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { VaultPanel } from '#/features/zen/panels'
import { WorkStatus, WorkType } from '#/types/api'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'

export function BacklogPickerWidget() {
  const { t } = useTranslation()
  const works = useWorks()
  const [type, setType] = useState<WorkType | 'all'>('all')
  // Only the id: once the work is started it leaves the backlog, and the card
  // clears itself.
  const [pickedId, setPickedId] = useState<string | null>(null)

  const backlog = (works.data ?? []).filter(
    (work) =>
      work.status === WorkStatus.TO_CONSUME &&
      (type === 'all' || work.type === type),
  )
  const picked = backlog.find((work) => work.id === pickedId)

  const decide = () => {
    const others = backlog.filter((work) => work.id !== pickedId)
    const pool = others.length > 0 ? others : backlog
    setPickedId(pool[Math.floor(Math.random() * pool.length)].id)
  }

  return (
    <WidgetShell
      label={t('zen.picker.label')}
      panel={{
        title: t('routes.vault.index'),
        content: (
          <VaultPanel initialTab={type === 'all' ? WorkType.BOOK : type} />
        ),
      }}
      className="justify-between gap-2"
    >
      {works.isLoading ? (
        <Skeleton className="size-full" />
      ) : !works.data ? (
        <div className="my-auto">
          <WidgetMessage>{t('zen.loadError')}</WidgetMessage>
        </div>
      ) : (
        <>
          <NativeSelect
            aria-label={t('zen.picker.filter')}
            value={type}
            onChange={(e) => setType(e.target.value as WorkType | 'all')}
          >
            <NativeSelectOption value="all">
              {t('zen.picker.all')}
            </NativeSelectOption>
            {Object.values(WorkType).map((value) => (
              <NativeSelectOption key={value} value={value}>
                {workTypeLabel(value)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <div
            aria-live="polite"
            className="flex min-h-0 w-full flex-1 items-center justify-center border-y"
          >
            {picked ? (
              <div
                key={picked.id}
                className="flex max-w-full flex-col items-center gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
              >
                <p
                  className="line-clamp-2 text-center text-sm font-medium"
                  title={picked.title}
                >
                  {picked.title}
                </p>
                <WorkProgressActions work={picked} />
              </div>
            ) : (
              <WidgetMessage>
                {backlog.length === 0
                  ? t('zen.picker.empty')
                  : t('zen.picker.hint')}
              </WidgetMessage>
            )}
          </div>
          <Button
            variant="outline"
            disabled={backlog.length === 0}
            onClick={decide}
          >
            {t('zen.picker.decide')}
          </Button>
        </>
      )}
    </WidgetShell>
  )
}
