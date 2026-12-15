import { HabitsPage } from '#/features/habits/components/habits-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/habits/')({
  component: () => <HabitsPage />,
})
