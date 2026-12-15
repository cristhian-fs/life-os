import { TopicPage } from '#/features/study/components/topic-page'
import { createFileRoute, useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/study/$topicId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { topicId } = Route.useParams()
  const navigate = useNavigate()

  return (
    <TopicPage
      topicId={topicId}
      onDeleted={() => navigate({ to: '/dashboard/study' })}
    />
  )
}
