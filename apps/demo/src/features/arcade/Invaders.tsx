
import { createGame, update, WIDTH, HEIGHT } from './engine'
import { render } from './renderer'
import './arcade.css'
import { useState, useEffect, useRef } from 'react'
import { getArcadeTheme } from './theme'
import type { ArcadeTheme } from './theme'
import { createGeometries } from './geometry'

export default function Invaders({
                                     onClose,
                                     initialTheme = 'dark',
                                 }: {
    onClose: () => void
    initialTheme?: ArcadeTheme
}) {
    const [mode, setMode] =
        useState<ArcadeTheme>(initialTheme)
    const canvas = useRef<HTMLCanvasElement>(null)
    const dialog = useRef<HTMLDialogElement>(null)
    const game = useRef(createGame())
    const keys = useRef(new Set<string>())
    const paused = useRef(false)

    useEffect(() => {
        const element = dialog.current
        element?.showModal()
        return () => element?.close()
    }, [])

    useEffect(() => {
        const element = canvas.current
        if (!element) return

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            3,
        )

        element.width = Math.round(WIDTH * dpr)
        element.height = Math.round(HEIGHT * dpr)

        const ctx = element.getContext('2d')
        if (!ctx) return

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'

        const palette = getArcadeTheme(mode)
        const geometries = createGeometries(mode)
        let frame = 0
        let previous = 0

        function keydown(event: KeyboardEvent) {
            if (
                ['ArrowLeft', 'ArrowRight', ' ', 'a', 'd']
                    .includes(event.key)
            ) {
                event.preventDefault()
                keys.current.add(event.key)
            }

            if (event.key === 'p' && !event.repeat) {
                paused.current = !paused.current
            }
        }

        function keyup(event: KeyboardEvent) {
            keys.current.delete(event.key)
        }

        function blur() {
            keys.current.clear()
            paused.current = true
        }

        function loop(now: number) {
            const dt = previous
                ? Math.min((now - previous) / 1000, 0.05)
                : 0

            previous = now

            if (!paused.current) {
                update(game.current, keys.current, dt)
            }

            render(
                ctx!,
                game.current,
                geometries,
                palette,
            )

            if (paused.current) {
                ctx!.fillStyle = '#101418cc'
                ctx!.fillRect(0, 0, WIDTH, HEIGHT)
                ctx!.fillStyle = palette.foreground
                ctx!.textAlign = 'center'
                ctx!.font = '24px monospace'
                ctx!.fillText('PAUSA', WIDTH / 2, HEIGHT / 2)
            }

            frame = requestAnimationFrame(loop)
        }

        window.addEventListener('keydown', keydown)
        window.addEventListener('keyup', keyup)
        window.addEventListener('blur', blur)

        frame = requestAnimationFrame(loop)

        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('keydown', keydown)
            window.removeEventListener('keyup', keyup)
            window.removeEventListener('blur', blur)
        }
    }, [mode])

        function handleControlDown(
            event: React.PointerEvent<HTMLButtonElement>,
            key: string,
        ) {
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            keys.current.add(key)
        }

        function handleControlUp(key: string) {
            keys.current.delete(key)
        }

    return (
        <dialog
            ref={dialog}
            className="lab-arcade"
            data-arcade-theme={mode}
            aria-labelledby="arcade-title"
            onCancel={event => {
                event.preventDefault()
                onClose()
            }}
        >
            <header className="arcade-header">
                <div>
                    <small>LAB / ARCADE — EXP. 001</small>
                    <h2 id="arcade-title">TRAMA INVADERS</h2>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setMode(current =>
                            current === 'dark' ? 'light' : 'dark'
                        )
                    }}
                    aria-label="Cambiar tema del juego"
                >
                    {mode === 'dark' ? 'LIGHT' : 'DARK'}
                </button>

                <button onClick={onClose} aria-label="Cerrar">
                    ×
                </button>
            </header>

            <canvas
                ref={canvas}
                width={WIDTH}
                height={HEIGHT}
                aria-label="Área de juego TRAMA Invaders"
            />

            <div className="arcade-controls">
                {([
                    ['ArrowLeft', 'Izquierda', '←'],
                    [' ', 'Disparar', 'FIRE'],
                    ['ArrowRight', 'Derecha', '→'],
                ] as const).map(([key, label, icon]) => (
                    <button
                        key={key}
                        type="button"
                        aria-label={label}
                        onPointerDown={event => handleControlDown(event, key)}
                        onPointerUp={() => handleControlUp(key)}
                        onPointerCancel={() => handleControlUp(key)}
                        onLostPointerCapture={() => handleControlUp(key)}
                    >
                        {icon}
                    </button>
                ))}
            </div>

            <div className="arcade-actions">
                <button onClick={() => {
                    paused.current = !paused.current
                }}>
                    Pausa / Continuar
                </button>

                <button onClick={() => {
                    game.current = createGame()
                    paused.current = false
                    keys.current.clear()
                }}>
                    Reiniciar
                </button>
            </div>

            <small>← → Mover · Espacio Disparar · P Pausa · Esc Salir</small>
        </dialog>
    )
}
