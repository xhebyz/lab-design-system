
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import Invaders from '../../../demo/src/features/arcade/Invaders'

import '@seba-araos/tokens/styles.css'
import '@seba-araos/brand/fonts.css'
import '@seba-araos/brand/styles.css'

type ArcadeTheme = 'light' | 'dark'

function ArcadePreview({
                           initialTheme = 'dark',
                       }: {
    initialTheme?: ArcadeTheme
}) {
    const [open, setOpen] = useState(false)

    return (
        <div
            data-brand="lab"
            data-theme={initialTheme}
            style={{
                minHeight: '100vh',
                display: 'grid',
                placeItems: 'center',
                background: initialTheme === 'dark'
                    ? '#131820'
                    : '#FFFFFF',
                color: initialTheme === 'dark'
                    ? '#F5F7FA'
                    : '#131820',
                fontFamily: 'var(--lab-font-heading)',
            }}
        >
            <div style={{
                textAlign: 'center',
                padding: 24,
            }}>
                <p style={{
                    fontFamily: 'var(--lab-font-mono)',
                    fontSize: 12,
                }}>
                    LAB / ARCADE / EXP.001
                </p>

                <h1 style={{
                    fontSize: 'clamp(32px, 6vw, 64px)',
                    letterSpacing: '-0.06em',
                    margin: '16px 0',
                }}>
                    TRAMA INVADERS
                </h1>

                <p>
                    Experimento interactivo con las
                    geometrías de TRAMA Core.
                </p>

                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    style={{
                        background: '#C7F36B',
                        color: '#131820',
                        border: 0,
                        padding: '16px 32px',
                        fontFamily: 'var(--lab-font-mono)',
                        fontWeight: 700,
                        cursor: 'pointer',
                        marginTop: 24,
                    }}
                >
                    INICIAR EXPERIMENTO →
                </button>
            </div>

            {open && (
                <Invaders
                    initialTheme={initialTheme}
                    onClose={() => setOpen(false)}
                />
            )}
        </div>
    )
}

const meta = {
    title: 'TRAMA/Experimentos/Invaders',
    component: ArcadePreview,

    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Videojuego inspirado en Space Invaders, ' +
                    'construido con Canvas 2D y las geometrías ' +
                    'canónicas de TRAMA Core.',
            },
        },
    },

    argTypes: {
        initialTheme: {
            control: 'inline-radio',
            options: ['dark', 'light'],
            description: 'Tema inicial del videojuego',
        },
    },
} satisfies Meta<typeof ArcadePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Dark: Story = {
    name: 'Arcade / Dark',
    args: {
        initialTheme: 'dark',
    },
}

export const Light: Story = {
    name: 'Arcade / Light',
    args: {
        initialTheme: 'light',
    },
}
