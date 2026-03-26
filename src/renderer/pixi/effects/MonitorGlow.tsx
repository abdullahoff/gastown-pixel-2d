import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'

interface MonitorGlowProps {
  x: number
  y: number
  width: number
  height: number
  color: number
}

export function MonitorGlow({ x, y, width, height, color }: MonitorGlowProps): React.ReactElement {
  const alpha = color === 0xff3333 ? 0.6 : color === 0xffd700 ? 0.4 : 0.6

  const draw = useCallback((g: Graphics) => {
    g.clear()
    // Inner rect: full color at alpha * 0.4
    g.rect(0, 0, width, height).fill({ color, alpha: alpha * 0.4 })
    // Middle rect: +1px padding, alpha * 0.2
    g.rect(-1, -1, width + 2, height + 2).fill({ color, alpha: alpha * 0.2 })
    // Outer rect: +2px padding, alpha * 0.1
    g.rect(-2, -2, width + 4, height + 4).fill({ color, alpha: alpha * 0.1 })
  }, [width, height, color, alpha])

  return <pixiGraphics x={x} y={y} draw={draw} />
}
