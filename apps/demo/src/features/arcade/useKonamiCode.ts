
import { useEffect } from 'react'

const sequence = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
]

export function useKonamiCode(
    onActivate: () => void,
) {
    useEffect(() => {
        let index = 0

        function handleKey(event: KeyboardEvent) {
            if (event.repeat) return

            if (
                event.target instanceof HTMLElement &&
                event.target.closest(
                    'input, textarea, select, [contenteditable], dialog'
                )
            ) return

            const key = event.key.length === 1
                ? event.key.toLowerCase()
                : event.key

            if (key === sequence[index]) {
                index++

                if (index === sequence.length) {
                    index = 0
                    onActivate()
                }
            } else {
                index = key === sequence[0] ? 1 : 0
            }
        }

        window.addEventListener('keydown', handleKey)

        return () => {
            window.removeEventListener('keydown', handleKey)
        }
    }, [onActivate])
}
