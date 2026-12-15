import { workTypeIcon, workTypeLabel } from '#/features/works/lib/format'
import { WorkType } from '#/types/api'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { lazy, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// The same pages the dashboard routes render, loaded when a panel first opens
// so /zen doesn't ship charts and the editor upfront.
const HabitsPage = lazy(() =>
  import('#/features/habits/components/habits-page').then((m) => ({
    default: m.HabitsPage,
  })),
)
const HabitDetailPage = lazy(() =>
  import('#/features/habits/components/habit-detail-page').then((m) => ({
    default: m.HabitDetailPage,
  })),
)
const StudyPage = lazy(() =>
  import('#/features/study/components/study-page').then((m) => ({
    default: m.StudyPage,
  })),
)
const TopicPage = lazy(() =>
  import('#/features/study/components/topic-page').then((m) => ({
    default: m.TopicPage,
  })),
)
const VaultOverviewPage = lazy(() =>
  import('#/features/works/components/vault-overview-page').then((m) => ({
    default: m.VaultOverviewPage,
  })),
)
const VaultTypePage = lazy(() =>
  import('#/features/works/components/vault-type-page').then((m) => ({
    default: m.VaultTypePage,
  })),
)

/** A list that drills into one item and back, without leaving the panel. */
function DrillDown({
  list,
  detail,
  onBack,
}: {
  list: React.ReactNode
  /** Shown instead of the list while set. */
  detail: React.ReactNode
  onBack: () => void
}) {
  const { t } = useTranslation()
  const x = detail ? 12 : -12

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={detail ? 'detail' : 'list'}
        initial={{ opacity: 0, x }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      >
        {detail ? (
          <>
            <Button variant="ghost" className="mt-3 ml-4" onClick={onBack}>
              <ArrowLeftIcon />
              {t('zen.back')}
            </Button>
            {detail}
          </>
        ) : (
          list
        )}
      </motion.div>
    </AnimatePresence>
  )
}

export function HabitsPanel({
  habitId,
  onHabitChange,
}: {
  habitId: string | null
  onHabitChange: (habitId: string | null) => void
}) {
  const back = () => onHabitChange(null)

  return (
    <DrillDown
      onBack={back}
      list={<HabitsPage onOpenHabit={onHabitChange} />}
      detail={habitId && <HabitDetailPage habitId={habitId} onDeleted={back} />}
    />
  )
}

export function StudyPanel() {
  const [topicId, setTopicId] = useState<string | null>(null)
  const back = () => setTopicId(null)

  return (
    <DrillDown
      onBack={back}
      list={<StudyPage onOpenTopic={setTopicId} />}
      detail={topicId && <TopicPage topicId={topicId} onDeleted={back} />}
    />
  )
}

export function VaultPanel({
  initialTab = 'overview',
}: {
  initialTab?: WorkType | 'overview'
}) {
  const { t } = useTranslation()
  const [tab, setTab] = useState(initialTab)

  return (
    <div className="flex flex-col gap-2 p-2">
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as typeof tab)}
        className="max-w-full overflow-x-auto px-4 pt-2"
      >
        <TabsList>
          <TabsTrigger value="overview">{t('zen.overview')}</TabsTrigger>
          {Object.values(WorkType).map((type) => (
            <TabsTrigger key={type} value={type}>
              {workTypeLabel(type)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {tab === 'overview' ? (
        <VaultOverviewPage />
      ) : (
        <VaultTypePage key={tab} type={tab} icon={workTypeIcon[tab]} />
      )}
    </div>
  )
}
