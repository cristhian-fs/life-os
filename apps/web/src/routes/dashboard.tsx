import { AppSidebar } from '#/components/app-sidebar'
import { DashboardHeader } from '#/components/dashboard-header'
import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { requireSession } from '#/lib/require-session'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard')({
  component: RouteComponent,
  beforeLoad: requireSession,
})

function RouteComponent() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="border border-border/50">
        <DashboardHeader />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
