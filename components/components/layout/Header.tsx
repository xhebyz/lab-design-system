import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { ArrowUpRight, Menu, Moon, Share2, Sun, X } from 'lucide-react'
import { Button } from '../ui/button'

const links = [
  ['simulador', 'Simulador'],
  ['ley', 'La ley'],
  ['datos', 'Datos'],
  ['algoritmo', 'Algoritmo'],
  ['fuentes', 'Fuentes'],
]
export function Brand() {
  return (
    <a className="brand" href="#inicio">
      <span className="brand-icon" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>
        Sala Cuna Abierta<small>@seba.araos</small>
      </span>
    </a>
  )
}
export function Header() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  const [feedback, setFeedback] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  function theme() {
    const next = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('sca-theme', next)
    } catch {
      /* Theme remains active for this visit. */
    }
    setLight(!light)
  }
  async function share() {
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = ''
    try {
      if (navigator.share) await navigator.share({ title: 'Sala Cuna Abierta', url: url.href })
      else {
        await navigator.clipboard.writeText(url.href)
        setFeedback('Enlace del sitio copiado.')
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setShareUrl(url.href)
      setFeedback('Enlace disponible para copiar.')
    }
  }
  return (
    <header className="site-header">
      <div className="header-inner shell">
        <Brand />
        <nav className="desktop-nav" aria-label="Navegación principal">
          {links.map(([id, label]) => (
            <a key={id} href={'#' + id}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <Button
            variant="ghost"
            type="button"
            aria-label={light ? 'Activar modo oscuro' : 'Activar modo claro'}
            onClick={theme}
          >
            {light ? <Moon size={19} /> : <Sun size={19} />}
          </Button>
          <Button type="button" aria-label="Compartir sitio" onClick={() => void share()}>
            <Share2 size={16} />
            <span className="share-label">Compartir</span>
          </Button>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button className="mobile-menu" variant="ghost" aria-label="Abrir menú">
                <Menu size={22} />
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="menu-overlay" />
              <Dialog.Content className="menu-content">
                <div className="menu-title">
                  <Dialog.Title>Navegación</Dialog.Title>
                  <Dialog.Close asChild>
                    <Button variant="ghost" aria-label="Cerrar menú">
                      <X size={22} />
                    </Button>
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  Ir a una sección de Sala Cuna Abierta.
                </Dialog.Description>
                <nav aria-label="Navegación móvil">
                  {links.map(([id, label]) => (
                    <Dialog.Close asChild key={id}>
                      <a href={'#' + id}>
                        {label}
                        <ArrowUpRight size={17} />
                      </a>
                    </Dialog.Close>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      <div role="status" className="share-feedback">
        {feedback}
      </div>
      {shareUrl && (
        <div className="share-fallback shell">
          <input
            aria-label="Enlace del sitio"
            value={shareUrl}
            readOnly
            onFocus={(event) => event.target.select()}
          />
          <Button
            type="button"
            onClick={() => {
              setShareUrl('')
              setFeedback('')
            }}
          >
            Cerrar
          </Button>
        </div>
      )}
    </header>
  )
}
