import React, { useCallback, useMemo } from 'react'
import { Graphics } from 'pixi.js'

interface TreesProps {
  worldWidth: number
  worldHeight: number
  offsetX: number
  offsetY: number
}

interface TreePos {
  x: number
  y: number
  size: number // 0 = small, 1 = medium, 2 = large
  variety: number // 0 = round, 1 = pine, 2 = fruit
}

/** Simple seeded hash for deterministic tree placement */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function drawRoundTree(g: Graphics, x: number, y: number, s: number): void {
  // Trunk
  g.rect(x + s - 1, y + s, 2, s).fill(0x6b4226)
  // Bottom canopy layer (dark)
  g.rect(x - 1, y + 2, s * 2 + 2, s - 1).fill(0x2d6a3e)
  // Middle canopy layer (medium)
  g.rect(x, y, s * 2, s - 1).fill(0x2d8a4e)
  // Top canopy layer (light)
  g.rect(x + 2, y - 2, s * 2 - 4, 3).fill(0x3aad5e)
}

function drawPineTree(g: Graphics, x: number, y: number, s: number): void {
  const cx = x + s // center x
  // Trunk
  g.rect(cx - 1, y + s + 2, 2, s - 2).fill(0x6b4226)
  // Bottom layer (dark, widest)
  g.rect(cx - s, y + s - 1, s * 2, 4).fill(0x2d6a3e)
  // Middle layer (medium)
  g.rect(cx - s + 2, y + Math.floor(s / 2), s * 2 - 4, 4).fill(0x2d8a4e)
  // Top layer (light, narrowest)
  g.rect(cx - s + 4, y, s * 2 - 8, 4).fill(0x3aad5e)
  // Peak
  g.rect(cx - 1, y - 2, 2, 3).fill(0x3aad5e)
}

function drawFruitTree(g: Graphics, x: number, y: number, s: number): void {
  // Trunk
  g.rect(x + s - 1, y + s, 2, s).fill(0x6b4226)
  // Bottom canopy layer (dark)
  g.rect(x - 1, y + 2, s * 2 + 2, s - 1).fill(0x2d6a3e)
  // Middle canopy layer (medium)
  g.rect(x, y, s * 2, s - 1).fill(0x2d8a4e)
  // Top canopy layer (light)
  g.rect(x + 2, y - 2, s * 2 - 4, 3).fill(0x3aad5e)
  // Fruit dots (red and orange)
  g.rect(x + 2, y + 3, 2, 2).fill(0xff4444)
  g.rect(x + s + 1, y + 1, 2, 2).fill(0xff8833)
}

export function Trees({ worldWidth, worldHeight, offsetX, offsetY }: TreesProps): React.ReactElement {
  const trees = useMemo(() => {
    const result: TreePos[] = []
    const spacing = 8 * 16 // every 8 tiles
    let seed = 42

    // Top and bottom edges
    for (let x = -worldWidth / 2; x < worldWidth / 2; x += spacing) {
      seed++
      const jitterX = seededRandom(seed) * 40 - 20
      const jitterSize = Math.floor(seededRandom(seed + 100) * 3)

      // Top edge trees
      result.push({
        x: x + jitterX + offsetX,
        y: -worldHeight / 2 + seededRandom(seed + 200) * 40 + offsetY,
        size: jitterSize,
        variety: Math.floor(seededRandom(seed + 1100) * 3),
      })

      // Bottom edge trees
      result.push({
        x: x + jitterX + offsetX + 20,
        y: worldHeight / 2 - seededRandom(seed + 300) * 40 + offsetY - 30,
        size: Math.floor(seededRandom(seed + 400) * 3),
        variety: Math.floor(seededRandom(seed + 1200) * 3),
      })
    }

    // Left and right edges
    for (let y = -worldHeight / 2; y < worldHeight / 2; y += spacing) {
      seed++
      result.push({
        x: -worldWidth / 2 + seededRandom(seed + 500) * 30 + offsetX,
        y: y + seededRandom(seed + 600) * 20 + offsetY,
        size: Math.floor(seededRandom(seed + 700) * 3),
        variety: Math.floor(seededRandom(seed + 1300) * 3),
      })
      result.push({
        x: worldWidth / 2 - seededRandom(seed + 800) * 30 + offsetX - 20,
        y: y + seededRandom(seed + 900) * 20 + offsetY,
        size: Math.floor(seededRandom(seed + 1000) * 3),
        variety: Math.floor(seededRandom(seed + 1400) * 3),
      })
    }

    return result
  }, [worldWidth, worldHeight, offsetX, offsetY])

  const draw = useCallback((g: Graphics) => {
    g.clear()
    for (const tree of trees) {
      const s = tree.size === 0 ? 4 : tree.size === 1 ? 6 : 8

      if (tree.variety === 0) {
        drawRoundTree(g, tree.x, tree.y, s)
      } else if (tree.variety === 1) {
        drawPineTree(g, tree.x, tree.y, s)
      } else {
        drawFruitTree(g, tree.x, tree.y, s)
      }
    }
  }, [trees])

  return <pixiGraphics draw={draw} />
}
