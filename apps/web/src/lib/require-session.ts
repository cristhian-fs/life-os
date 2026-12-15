import { authClient } from './auth-client'
import { queryClient } from './react-query'
import { redirect } from '@tanstack/react-router'

// beforeLoad reruns on every navigation/preload (it's not cached by the router,
// per TanStack Router's docs), so hovering many links in a row would otherwise
// hit /api/auth/get-session once per hover. Routing it through the query client
// dedupes/caches it for queryClient's default staleTime (30s).
export const requireSession = async () => {
  const session = await queryClient.ensureQueryData({
    queryKey: ['session'],
    queryFn: () => authClient.getSession(),
  })
  if (!session.data) redirect({ to: '/login', throw: true })
  return { session }
}
