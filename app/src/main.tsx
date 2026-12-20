import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { BrowserRouter } from 'react-router'
import './index.css'
import { TRPCProvider } from '@/providers/trpc'
import MediaFeature from '@/components/MediaFeature'
import App from './App.tsx'

function MediaFeaturePortal() {
  const [target, setTarget] = useState<HTMLElement | null>(null)

  useEffect(() => {
    let host: HTMLDivElement | null = null
    const mount = () => {
      const gallery = document.getElementById('gallery')
      if (!gallery || host) return
      host = document.createElement('div')
      host.className = 'section-padding'
      gallery.appendChild(host)
      setTarget(host)
      observer.disconnect()
    }
    const observer = new MutationObserver(mount)
    mount()
    if (!host) observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      host?.remove()
    }
  }, [])

  return target ? createPortal(<MediaFeature />, target) : null
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <TRPCProvider>
      <App />
      <MediaFeaturePortal />
    </TRPCProvider>
  </BrowserRouter>,
)
