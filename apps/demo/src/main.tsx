import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { signature } from '@seba-araos/brand'
import { themes } from '@seba-araos/tokens'
import type { LabTheme } from '@seba-araos/tokens'
import { Badge, Button, Section } from '@seba-araos/ui'
import '@seba-araos/tokens/styles.css'
import '@seba-araos/brand/fonts.css'
import '@seba-araos/brand/styles.css'
import '@seba-araos/ui/styles.css'
import './demo.css'

const themeLabels: Record<LabTheme, string> = {
  light: 'Claro',
  dark: 'Oscuro',
  compat: 'Compatibilidad',
}

function App() {
  const [theme, setTheme] = useState<LabTheme>('light')
  const [count, setCount] = useState(0)

  return (
    <div className="demo" data-brand="lab" data-theme={theme}>
      <div className="shell">
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <header className="masthead">
          <div className="signature">
            <span className="lab-mark" aria-hidden="true"><span /><span /><span /><span /></span>
            <span>{signature}</span>
          </div>
          <label className="theme-switch">
            Tema
            <select value={theme} onChange={(event) => {
              const selected = themes.find((option) => option === event.target.value)
              if (selected) setTheme(selected)
            }}>
              {themes.map((option) => <option key={option} value={option}>{themeLabels[option]}</option>)}
            </select>
          </label>
        </header>
        <main id="contenido" tabIndex={-1}>
          <div className="intro">
            <Badge>v0.1.0</Badge>
            <h1>LAB UI</h1>
            <p>Componentes React y temas para interfaces de seba.araos.</p>
          </div>
          <Section id="acciones" title="Acciones" description="Prueba los botones con el teclado y cambia el tema para comparar sus estados.">
            <div className="examples">
              <Button variant="primary" onClick={() => setCount((value) => value + 1)}>Activar</Button>
              <Button onClick={() => setCount(0)}>Restablecer</Button>
              <Button asChild variant="ghost"><a href="#estados">Ver estados</a></Button>
              <Button disabled>No disponible</Button>
            </div>
            <p className="result" role="status">Activaciones: {count}</p>
          </Section>
          <Section id="estados" title="Estados" description="Las etiquetas incluyen texto para comunicar su significado.">
            <div className="examples">
              <Badge>Borrador</Badge>
              <Badge tone="positive">Validado</Badge>
              <Badge tone="warning">Requiere revisión</Badge>
            </div>
          </Section>
        </main>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
