import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'
import { TILE_SIZE, COLORS } from './tileConfig'

interface DeskProps {
  x: number
  y: number
}

export function DeskTile({ x, y }: DeskProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()
    const tw = TILE_SIZE * 2
    const th = TILE_SIZE

    // 4 corner legs (vertical rectangles)
    const legW = 2
    const legH = 5
    const legY = th - legH
    g.rect(1, legY, legW, legH).fill(COLORS.desk)
    g.rect(tw - 3, legY, legW, legH).fill(COLORS.desk)
    g.rect(1, legY - 2, legW, legH).fill(COLORS.desk)
    g.rect(tw - 3, legY - 2, legW, legH).fill(COLORS.desk)

    // Tabletop surface
    g.rect(0, 0, tw, 5).fill(COLORS.deskTop)
    // Front edge (darker)
    g.rect(0, 5, tw, 2).fill(COLORS.desk)
  }, [])

  return <pixiGraphics x={x} y={y} draw={draw} />
}

interface MonitorProps {
  x: number
  y: number
  screenColor?: number
}

export function MonitorTile({ x, y, screenColor = COLORS.monitorScreen }: MonitorProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()

    // Pedestal base
    g.rect(5, 12, 6, 2).fill(COLORS.monitor)
    // Pedestal stem
    g.rect(7, 9, 2, 3).fill(COLORS.monitor)

    // Crystal ball (glowing orb) — approximate circle with rects
    g.rect(5, 3, 6, 6).fill(screenColor)
    g.rect(4, 4, 1, 4).fill(screenColor)
    g.rect(11, 4, 1, 4).fill(screenColor)
    g.rect(6, 2, 4, 1).fill(screenColor)
    g.rect(6, 9, 4, 1).fill(screenColor)

    // Highlight glint on orb
    g.rect(6, 4, 2, 1).fill(0x8af0c0)
    g.rect(6, 3, 1, 1).fill(0x6ad0a0)
  }, [screenColor])

  return <pixiGraphics x={x} y={y} draw={draw} />
}

interface ChairProps {
  x: number
  y: number
}

export function ChairTile({ x, y }: ChairProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()

    // Stool legs (4 legs)
    const legColor = COLORS.chair
    g.rect(3, 10, 2, 5).fill(legColor)
    g.rect(11, 10, 2, 5).fill(legColor)
    g.rect(5, 11, 2, 4).fill(legColor)
    g.rect(9, 11, 2, 4).fill(legColor)

    // Cross support between legs
    g.rect(4, 12, 8, 1).fill(0x5a3a1a)

    // Seat (wooden plank)
    g.rect(2, 7, 12, 3).fill(COLORS.chair)
    // Seat highlight
    g.rect(3, 7, 10, 1).fill(0x9a6a3a)
  }, [])

  return <pixiGraphics x={x} y={y} draw={draw} />
}

interface BookshelfProps {
  x: number
  y: number
}

export function BookshelfTile({ x, y }: BookshelfProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()
    // Shelf frame
    g.rect(0, 0, TILE_SIZE, TILE_SIZE).fill(COLORS.bookshelf)

    // Shelves (horizontal planks)
    g.rect(1, 5, 14, 1).fill(0x8b6914)
    g.rect(1, 10, 14, 1).fill(0x8b6914)

    // Top shelf books — vivid RPG book spines (3-4 colors)
    g.rect(2, 1, 3, 4).fill(0xc0392b)  // deep red
    g.rect(5, 1, 2, 4).fill(0x2980b9)  // royal blue
    g.rect(8, 2, 2, 3).fill(0xd4a017)  // gold
    g.rect(10, 1, 3, 4).fill(0x27ae60) // emerald green

    // Bottom shelf books
    g.rect(2, 6, 2, 4).fill(0x8e44ad)  // purple
    g.rect(4, 6, 3, 4).fill(0xd35400)  // burnt orange
    g.rect(8, 7, 2, 3).fill(0x16a085)  // teal
    g.rect(10, 6, 3, 4).fill(0xc0392b) // crimson

    // Below shelf area
    g.rect(3, 11, 4, 4).fill(0x9b59b6)
    g.rect(8, 12, 3, 3).fill(0x2ecc71)
  }, [])

  return <pixiGraphics x={x} y={y} draw={draw} />
}

interface PlantProps {
  x: number
  y: number
}

export function PlantTile({ x, y }: PlantProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()
    // Pot
    g.rect(4, 9, 8, 6).fill(COLORS.plantPot)
    g.rect(3, 8, 10, 2).fill(COLORS.plantPot)
    // Plant leaves
    g.rect(5, 2, 6, 7).fill(COLORS.plant)
    g.rect(3, 4, 3, 4).fill(COLORS.plant)
    g.rect(10, 4, 3, 4).fill(COLORS.plant)
    g.rect(6, 0, 4, 3).fill(0x3aad5e)
  }, [])

  return <pixiGraphics x={x} y={y} draw={draw} />
}
