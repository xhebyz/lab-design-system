import type { TramaComposition, TramaModule } from '@seba-araos/brand/trama'
import { useEffect, useRef, useState } from 'react'

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function angle(a: number, b: number, t: number) {
  return (a + (((b - a) % 360 + 540) % 360 - 180) * t) % 360
}

function interpolate(from: TramaComposition, to: TramaComposition, t: number): TramaComposition {
  const modules: TramaModule[] = to.modules.map((target) => {
    const origin = from.modules.find(({ id }) => id === target.id) ?? { ...target, offset: Math.min(2048, target.offset + 90), scale: 0.001 }
    // Reflection changes orientation discretely. Interpolating through zero scale would collapse the contour.
    return {
      ...target,
      rotation: angle(origin.rotation, target.rotation, t),
      offset: mix(origin.offset, target.offset, t),
      scale: mix(origin.scale, target.scale, t),
      translate: [
        mix(origin.translate[0], target.translate[0], t),
        mix(origin.translate[1], target.translate[1], t),
      ],
    }
  })
  for (const origin of from.modules) {
    if (!to.modules.some(({ id }) => id === origin.id) && modules.length < 64) {
      modules.push({
        ...origin,
        offset: mix(origin.offset, Math.min(2048, origin.offset + 90), t),
        scale: mix(origin.scale, 0.001, t),
      })
    }
  }
  return {
    ...to,
    modules,
    rotation: angle(from.rotation, to.rotation, t),
    core: {
      ...to.core,
      visible: from.core.visible || to.core.visible,
      size: mix(from.core.visible ? from.core.size : 0.001, to.core.visible ? to.core.size : 0.001, t),
      rotation: angle(from.core.rotation, to.core.rotation, t),
    },
  }
}

export function useIdentityMotion(initial: TramaComposition) {
  const [preview, setPreview] = useState(initial)
  const current = useRef(initial)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function show(target: TramaComposition, origin = current.current) {
    cancelAnimationFrame(frame.current)
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    const update = (model: TramaComposition) => {
      current.current = model
      setPreview(model)
    }
    function tick(now: number) {
      const elapsed = Math.max(0, Math.min(1, (now - start) / 300))
      if (elapsed >= 1 || preference.matches) {
        update(target)
        return
      }
      update(interpolate(origin, target, 1 - (1 - elapsed) ** 3))
      frame.current = requestAnimationFrame(tick)
    }
    if (preference.matches) update(target)
    else frame.current = requestAnimationFrame(tick)
  }

  return { preview, show }
}
