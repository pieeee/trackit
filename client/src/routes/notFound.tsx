import { useNavigate } from '@solidjs/router'
import type { Component } from 'solid-js'
import { Button } from '~/components/ui/Button'
import { EmptyState } from '~/components/ui/EmptyState'

const NotFoundPage: Component = () => {
  const navigate = useNavigate()
  return (
    <div style={{ padding: '64px 40px' }}>
      <EmptyState
        title="Page not found"
        body="The page you're looking for doesn't exist."
        actionLabel="Back to projects"
        onAction={() => navigate('/')}
      />
      <div class="flex justify-center" style={{ 'margin-top': '8px' }}>
        <Button variant="ghost" onClick={() => history.back()}>
          Go back
        </Button>
      </div>
    </div>
  )
}

export default NotFoundPage
