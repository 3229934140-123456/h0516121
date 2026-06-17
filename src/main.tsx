import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { useAuthStore } from './store/useAuthStore'

function Bootstrap() {
  const fetchMe = useAuthStore((s) => s.fetchMe)
  useEffect(() => {
    fetchMe()
  }, [fetchMe])
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Bootstrap />
  </StrictMode>,
)
