import { HabitDetailPage } from '#/features/habits/components/habit-detail-page'
import { createFileRoute, useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/habits/$habitId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { habitId } = Route.useParams()
  const navigate = useNavigate()

  return (
    <HabitDetailPage
      habitId={habitId}
      onDeleted={() => navigate({ to: '/dashboard/habits' })}
    />
  )
}
