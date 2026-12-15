import { StudyPage } from '#/features/study/components/study-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/study/')({
  component: () => <StudyPage />,
})
