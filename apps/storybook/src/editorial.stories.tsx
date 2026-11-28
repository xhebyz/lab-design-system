import type { Meta, StoryObj } from '@storybook/react-vite'
import { signature } from '@seba-araos/brand'
import { Metric, ProjectFooter } from '@seba-araos/ui'
import { CoverageBars } from './coverage-bars'
import { exampleNotice, territories, totalVisits } from './fixtures'

const meta = { title: 'LAB', parameters: { editorial: true } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Portada: Story = {
  render: () => (
    <div className="editorial">
      <header className="editorial-masthead">
        <span className="editorial-signature">
          <span className="lab-mark" aria-hidden="true"><span /><span /><span /><span /></span>
          {signature}
        </span>
        <span className="editorial-meta">Sistema de diseño · v0.2.0</span>
      </header>
      <main>
        <div className="editorial-hero">
          <h1>Diseño para<br />lo público<span>.</span></h1>
          <div>
            <p>Un sistema de diseño para tecnología cívica, datos abiertos y transparencia pública.</p>
            <a className="editorial-cta" href="#muestra">Explorar el caso de salud</a>
          </div>
        </div>
        <section className="editorial-sample" id="muestra" aria-labelledby="sample-title">
          <header>
            <p className="editorial-meta">{exampleNotice}</p>
            <h2 id="sample-title">Cobertura de atención primaria</h2>
            <p>El ejemplo reúne atenciones completadas y cobertura de tres territorios inventados.</p>
            <nav aria-label="Componentes del caso" className="editorial-index">
              <a href="./?path=/docs/datos-metric--docs" target="_top">Métricas</a>
              <a href="./?path=/docs/datos-datatable--docs" target="_top">Tablas</a>
              <a href="./?path=/docs/datos-chartcontainer--docs" target="_top">Gráficos</a>
            </nav>
          </header>
          <div className="editorial-evidence">
            <Metric label="Atenciones completadas" value={totalVisits} context="Suma del ejemplo territorial" />
            <CoverageBars rows={territories} />
          </div>
        </section>
      </main>
      <ProjectFooter
        title={signature}
        description="Biblioteca de componentes y patrones de datos."
        links={[{ label: 'Muestra sanitaria', href: '#muestra' }]}
      />
    </div>
  ),
}
