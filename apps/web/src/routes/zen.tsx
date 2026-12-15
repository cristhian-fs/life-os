import { ZenGrid } from '#/features/zen/components/zen-grid'
import { ZenLayout } from '#/features/zen/components/zen-layout'
import { requireSession } from '#/lib/require-session'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/zen')({
  component: RouteComponent,
  beforeLoad: requireSession,
})

function RouteComponent() {
  return (
    <ZenLayout>
      <ZenGrid />
    </ZenLayout>
  )
}
