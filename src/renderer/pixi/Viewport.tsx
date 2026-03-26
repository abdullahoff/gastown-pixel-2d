import React, { useEffect, useRef, useState } from 'react'
import { useApplication } from '@pixi/react'

interface ViewportProps {
  children: React.ReactNode
}

const MIN_ZOOM = 1
const MAX_ZOOM = 6
const DEFAULT_ZOOM = 3

export function Viewport({ children }: ViewportProps): React.ReactElement {
  const { app } = useApplication()
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const dragging = useRef(false)
  const lastMouse = useRef({ x: 0, y: 0 })

  // Handle wheel zoom
  useEffect(() => {
    const canvas = app.canvas as HTMLCanvasElement | undefined
    if (!canvas) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.3 : 0.3
      setZoom((prev) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev + delta)))
    }

    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [app])

  // Handle pan (drag)
  useEffect(() => {
    const canvas = app.canvas as HTMLCanvasElement | undefined
    if (!canvas) return

    const onDown = (e: PointerEvent) => {
      dragging.current = true
      lastMouse.current = { x: e.clientX, y: e.clientY }
      canvas.style.cursor = 'grabbing'
    }

    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return
      const dx = e.clientX - lastMouse.current.x
      const dy = e.clientY - lastMouse.current.y
      lastMouse.current = { x: e.clientX, y: e.clientY }
      setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
    }

    const onUp = () => {
      dragging.current = false
      canvas.style.cursor = 'grab'
    }

    canvas.style.cursor = 'grab'
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    return () => {
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [app])

  // Calculate container position: center of screen + pan offset
  const screenW = app.screen?.width ?? 800
  const screenH = app.screen?.height ?? 600
  const posX = screenW / 2 + pan.x
  const posY = screenH / 2 + pan.y

  return (
    <pixiContainer
      x={posX}
      y={posY}
      scale={zoom}
    >
      {children}
    </pixiContainer>
  )
}
