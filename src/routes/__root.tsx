import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import type { QueryClient } from '@tanstack/react-query'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { WorldstateTopBar } from '../components/WorldstateTopBar'
import { ErrorBoundary } from '../components/ErrorBoundary'
import StoreDevtools from '../lib/demo-store-devtools'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import { useDashboardPrefs } from '../lib/store/dashboardPrefs'
import { useHydrated } from '../hooks/use-hydrated'
import appCss from '../styles.css?url'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'FrameTracking - Origin System Codex & Live Warframe Portal',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Cinzel:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
      },
      { rel: 'icon', type: 'image/svg+xml', href: '/frametracking.svg' },
      { rel: 'apple-touch-icon', href: '/logo180.png' },
      { rel: 'manifest', href: '/manifest.json' },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),

  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated()
  const prefs = useDashboardPrefs()
  const activeTheme = hydrated ? prefs.uiTheme : 'vitruvian'
  const motionPaused = hydrated && prefs.pauseMotion ? 'true' : 'false'

  return (
    <html
      lang="en"
      className="dark"
      data-wf-theme={activeTheme}
      data-motion-paused={motionPaused}
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <a href="#main-heading" className="skip-link">
          Skip to main content
        </a>
        <ErrorBoundary>
          <WorldstateTopBar />
          <Header />
          {children}
          <Footer />
          {import.meta.env.DEV && (
            <TanStackDevtools
              config={{
                position: 'bottom-right',
              }}
              plugins={[
                {
                  name: 'Tanstack Router',
                  render: <TanStackRouterDevtoolsPanel />,
                },
                StoreDevtools,
                TanStackQueryDevtools,
              ]}
            />
          )}
        </ErrorBoundary>
        <Scripts />
      </body>
    </html>
  )
}
