import React, { useCallback } from 'react'
import { Graphics, TextStyle } from 'pixi.js'

interface StatusBubbleProps {
  x: number
  y: number
  state?: string
  running: boolean
  hasWork: boolean
}

const stuckStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 4,
  fill: 0xff3333,
})

const idleStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 3,
  fill: 0x888888,
})

export function StatusBubble({ x, y, state, running, hasWork }: StatusBubbleProps): React.ReactElement | null {
  const isStuck = state === 'stuck' || (hasWork && !running)
  const isIdle = state === 'idle' || (!hasWork && running)

  const drawStuckBubble = useCallback((g: Graphics) => {
    g.clear()
    g.roundRect(-4, -5, 8, 10, 2).fill({ color: 0xffffff })
  }, [])

  const drawIdleBubble = useCallback((g: Graphics) => {
    g.clear()
    g.roundRect(-6, -4, 12, 8, 2).fill({ color: 0x888888 })
  }, [])

  if (isStuck) {
    return (
      <pixiContainer x={x} y={y}>
        <pixiGraphics draw={drawStuckBubble} />
        <pixiText
          text="!"
          style={stuckStyle}
          anchor={0.5}
        />
      </pixiContainer>
    )
  }

  if (isIdle) {
    return (
      <pixiContainer x={x} y={y}>
        <pixiGraphics draw={drawIdleBubble} />
        <pixiText
          text="..."
          style={idleStyle}
          anchor={0.5}
        />
      </pixiContainer>
    )
  }

  return null
}
