import type { Meta, StoryObj } from '@storybook/react-vite'
import { signature } from '@seba-araos/brand'
import { Button } from '@seba-araos/ui'

const meta = { title: 'LAB/Identidad', parameters: { editorial: true } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const SaludTerritorial: Story = {
  render: () => (
    <main className="editorial">
      <h1 className="lab-section__title">Identidad de Salud Territorial</h1>
      <div className="health-identity">
        {(['light', 'dark'] as const).map((theme) => (
          <section key={theme} aria-labelledby={`identity-${theme}`} data-brand="lab" data-theme={theme} className="health-identity__sample">
            <div className="editorial-signature">
              <span className="lab-mark" aria-hidden="true"><span /><span /><span /><span /></span>
              {signature}
            </div>
            <h2 id={`identity-${theme}`}>{theme === 'light' ? 'Tema claro' : 'Tema oscuro'}</h2>
            <div className="health-identity__surface">
              <span className="editorial-meta">Datos ficticios · junio de 2026</span>
              <p>Las cifras de cobertura se consultan por territorio y período.</p>
              <Button asChild variant="primary">
                <a href="./?path=/story/lab-salud-territorial--explorar" target="_top">Consultar cobertura</a>
              </Button>
              <p><a className="editorial-case-link" href="#notas-identidad">Notas de identidad</a></p>
            </div>
          </section>
        ))}
      </div>
      <p id="notas-identidad">Space Grotesk en titulares, Inter en cuerpo y JetBrains Mono en cifras y metadatos.</p>
    </main>
  ),
}
