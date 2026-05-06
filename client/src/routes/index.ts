import { lazy } from 'solid-js'
import type { RouteDefinition } from '@solidjs/router'
import { RootLayout } from '~/layouts/RootLayout'

export const routes: RouteDefinition[] = [
  {
    path: '/',
    component: RootLayout,
    children: [
      { path: '/', component: lazy(() => import('./projects')) },
      { path: '/projects/:id', component: lazy(() => import('./projectBoard')) },
      { path: '/projects/:id/settings', component: lazy(() => import('./projectSettings')) },
      { path: '*', component: lazy(() => import('./notFound')) },
    ],
  },
]
