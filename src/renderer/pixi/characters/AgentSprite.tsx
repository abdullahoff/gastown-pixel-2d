import React, { useCallback } from 'react'
import { Graphics, TextStyle } from 'pixi.js'
import type { GtAgent } from '../../../main/gastown/types'
import { ROLE_SPRITE_CONFIG, ROLE_COLORS } from './spriteConfig'
import { useTerminalStore } from '../../stores/terminalStore'
import { useTooltipStore } from '../../stores/tooltipStore'
import { TILE_SIZE } from '../tiles/tileConfig'

interface AgentSpriteProps {
  agent: GtAgent
  x: number
  y: number
  rigName?: string
}

const nameStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 3,
  fill: 0xe0e0e0,
  align: 'center',
})

// ─── Role-specific drawing functions ────────────────────────────────
// Each draws a distinct 16x16 pixel-art silhouette using the Graphics API.

function drawShadow(g: Graphics): void {
  g.ellipse(TILE_SIZE / 2, TILE_SIZE - 1, 5, 2).fill({ color: 0x000000, alpha: 0.3 })
}

/** Coordinator — King/Commander: gold crown, red cape, scepter */
function drawCoordinator(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Cape (behind body)
  g.rect(2, 6, 3, 7).fill(0xcc2222)
  g.rect(11, 6, 3, 7).fill(0xcc2222)

  // Head (skin)
  g.rect(5, 2, 6, 5).fill(0xffcc99)
  // Eyes
  g.rect(6, 4, 2, 1).fill(0x222222)
  g.rect(9, 4, 2, 1).fill(0x222222)

  // Crown — 3 pointed
  g.rect(5, 1, 6, 2).fill(roleColor)
  g.rect(5, 0, 2, 1).fill(roleColor)   // left point
  g.rect(7, 0, 2, 1).fill(roleColor)   // center point
  g.rect(10, 0, 1, 1).fill(roleColor)  // right point
  // Crown jewels
  g.rect(6, 1, 1, 1).fill(0xff2222)
  g.rect(9, 1, 1, 1).fill(0x2255ff)

  // Body (armor/tunic)
  g.rect(4, 7, 8, 5).fill(roleColor)
  // Belt
  g.rect(4, 10, 8, 1).fill(0x8B6914)

  // Scepter (right hand)
  g.rect(13, 4, 1, 7).fill(0x8B6914)
  g.rect(12, 3, 3, 2).fill(roleColor)

  // Legs
  g.rect(5, 12, 3, 3).fill(0x333355)
  g.rect(9, 12, 3, 3).fill(0x333355)
  // Boots
  g.rect(4, 14, 4, 2).fill(0x554433)
  g.rect(9, 14, 4, 2).fill(0x554433)
}

/** Health-check — Healer/Cleric: white hat with cross, white robe, staff */
function drawHealthCheck(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head (skin)
  g.rect(5, 2, 6, 5).fill(0xffcc99)
  // Eyes
  g.rect(6, 4, 2, 1).fill(0x222222)
  g.rect(9, 4, 2, 1).fill(0x222222)

  // White hat
  g.rect(4, 0, 8, 3).fill(0xeeeeee)
  // Cross on hat
  g.rect(7, 0, 2, 3).fill(roleColor)
  g.rect(5, 1, 6, 1).fill(roleColor)

  // White robe/coat
  g.rect(3, 7, 10, 6).fill(0xeeeeee)
  // Robe trim
  g.rect(3, 7, 10, 1).fill(roleColor)
  g.rect(3, 12, 10, 1).fill(roleColor)

  // Staff (left side)
  g.rect(1, 2, 1, 12).fill(0x886644)
  // Staff gem
  g.rect(0, 1, 3, 2).fill(roleColor)
  g.rect(1, 0, 1, 1).fill(0xffffff)

  // Legs (hidden under robe, just feet)
  g.rect(5, 13, 3, 2).fill(0xdddddd)
  g.rect(9, 13, 3, 2).fill(0xdddddd)
  // Sandals
  g.rect(4, 14, 4, 2).fill(0x886644)
  g.rect(9, 14, 4, 2).fill(0x886644)
}

/** Witness — Scout/Observer: blue bandana, spyglass, slim build */
function drawWitness(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head (skin)
  g.rect(5, 2, 6, 5).fill(0xffcc99)
  // Eyes
  g.rect(6, 4, 2, 1).fill(0x222222)
  g.rect(9, 4, 2, 1).fill(0x222222)

  // Bandana
  g.rect(5, 1, 6, 2).fill(roleColor)
  // Bandana tail
  g.rect(11, 2, 2, 2).fill(roleColor)

  // Slim body (vest)
  g.rect(5, 7, 6, 5).fill(roleColor)
  // Undershirt
  g.rect(6, 7, 4, 5).fill(0x445566)

  // Spyglass (right hand, extended)
  g.rect(12, 5, 3, 1).fill(0x886644)
  g.rect(14, 4, 2, 3).fill(0xaabbcc)
  // Spyglass lens
  g.rect(15, 5, 1, 1).fill(0x88ccff)

  // Left arm
  g.rect(3, 7, 2, 4).fill(roleColor)

  // Slim legs
  g.rect(5, 12, 3, 3).fill(0x333355)
  g.rect(8, 12, 3, 3).fill(0x333355)
  // Boots
  g.rect(5, 14, 3, 2).fill(0x443322)
  g.rect(8, 14, 3, 2).fill(0x443322)
}

/** Refinery — Blacksmith: headband, wide arms, apron, hammer */
function drawRefinery(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head (skin)
  g.rect(5, 2, 6, 5).fill(0xffcc99)
  // Eyes
  g.rect(6, 4, 2, 1).fill(0x222222)
  g.rect(9, 4, 2, 1).fill(0x222222)

  // Headband
  g.rect(5, 1, 6, 2).fill(roleColor)
  // Headband knot
  g.rect(4, 2, 1, 2).fill(roleColor)

  // Wide body/arms (blacksmith build)
  g.rect(2, 7, 12, 5).fill(roleColor)
  // Brown apron
  g.rect(5, 7, 6, 6).fill(0x664422)
  // Apron strap
  g.rect(6, 7, 1, 2).fill(0x553311)
  g.rect(9, 7, 1, 2).fill(0x553311)

  // Hammer over right shoulder
  g.rect(13, 1, 1, 7).fill(0x886644) // handle
  g.rect(12, 0, 3, 2).fill(0x888888) // head
  g.rect(12, 0, 1, 1).fill(0xaaaaaa) // highlight

  // Big arms
  g.rect(1, 7, 2, 5).fill(0xffcc99)
  g.rect(13, 7, 2, 5).fill(0xffcc99)

  // Legs (wide stance)
  g.rect(4, 12, 3, 3).fill(0x333355)
  g.rect(9, 12, 3, 3).fill(0x333355)
  // Heavy boots
  g.rect(3, 14, 4, 2).fill(0x554433)
  g.rect(9, 14, 4, 2).fill(0x554433)
}

/** Polecat — Ranger/Rogue: pointed hood with cat ears, slim, bow on back */
function drawPolecat(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head (skin)
  g.rect(5, 3, 6, 4).fill(0xffcc99)
  // Eyes (cat-like slits)
  g.rect(6, 5, 2, 1).fill(0x44aa44)
  g.rect(9, 5, 2, 1).fill(0x44aa44)

  // Pointed hood
  g.rect(5, 1, 6, 3).fill(roleColor)
  g.rect(7, 0, 2, 1).fill(roleColor) // point
  // Cat ears
  g.rect(4, 0, 2, 2).fill(roleColor)
  g.rect(10, 0, 2, 2).fill(roleColor)
  // Inner ears
  g.rect(5, 1, 1, 1).fill(0xffaaaa)
  g.rect(10, 1, 1, 1).fill(0xffaaaa)

  // Slim body (tunic)
  g.rect(5, 7, 6, 5).fill(roleColor)
  // Belt with buckle
  g.rect(5, 10, 6, 1).fill(0x553311)
  g.rect(7, 10, 2, 1).fill(0xccaa44)

  // Bow on back (diagonal)
  g.rect(2, 3, 1, 9).fill(0x886644)   // bow stave
  g.rect(1, 3, 1, 1).fill(0x886644)   // top curve
  g.rect(1, 11, 1, 1).fill(0x886644)  // bottom curve
  g.rect(2, 4, 1, 7).fill(0xcccccc)   // bowstring (thin line, redrawn over stave — visual trick)

  // Slim arms
  g.rect(3, 7, 2, 4).fill(roleColor)
  g.rect(11, 7, 2, 4).fill(roleColor)

  // Slim legs
  g.rect(5, 12, 3, 3).fill(0x333344)
  g.rect(8, 12, 3, 3).fill(0x333344)
  // Light boots
  g.rect(5, 14, 3, 2).fill(0x443322)
  g.rect(8, 14, 3, 2).fill(0x443322)
}

/** Crew — Worker/Adventurer: hard hat, backpack, standard gear */
function drawCrew(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head (skin)
  g.rect(5, 2, 6, 5).fill(0xffcc99)
  // Eyes
  g.rect(6, 4, 2, 1).fill(0x222222)
  g.rect(9, 4, 2, 1).fill(0x222222)

  // Hard hat (yellow)
  g.rect(4, 0, 8, 3).fill(0xffdd00)
  // Hat brim
  g.rect(3, 2, 10, 1).fill(0xffdd00)
  // Hat highlight
  g.rect(5, 0, 4, 1).fill(0xffee66)

  // Body (work shirt)
  g.rect(4, 7, 8, 5).fill(roleColor)
  // Vest/pockets
  g.rect(5, 8, 2, 2).fill(0x228888)
  g.rect(9, 8, 2, 2).fill(0x228888)

  // Backpack (behind, visible on sides)
  g.rect(2, 6, 2, 6).fill(0x775533)
  g.rect(12, 6, 2, 6).fill(0x775533)
  // Backpack straps
  g.rect(4, 7, 1, 4).fill(0x664422)
  g.rect(11, 7, 1, 4).fill(0x664422)

  // Legs
  g.rect(5, 12, 3, 3).fill(0x333355)
  g.rect(9, 12, 3, 3).fill(0x333355)
  // Work boots (thick)
  g.rect(4, 14, 4, 2).fill(0x554433)
  g.rect(9, 14, 4, 2).fill(0x554433)
}

/** Default fallback — generic character */
function drawDefaultCharacter(g: Graphics, roleColor: number): void {
  g.clear()
  drawShadow(g)

  // Head
  g.rect(5, 0, 6, 5).fill(0xffcc99)
  // Hair/hat
  g.rect(5, 0, 6, 2).fill(roleColor)
  // Eyes
  g.rect(6, 2, 2, 1).fill(0x222222)
  g.rect(9, 2, 2, 1).fill(0x222222)
  // Body
  g.rect(4, 5, 8, 6).fill(roleColor)
  // Legs
  g.rect(5, 11, 3, 4).fill(0x333355)
  g.rect(9, 11, 3, 4).fill(0x333355)
  // Feet
  g.rect(4, 14, 4, 2).fill(0x554433)
  g.rect(9, 14, 4, 2).fill(0x554433)
}

/** Dispatch to the correct role-specific drawing function */
function drawRoleCharacter(g: Graphics, role: string, roleColor: number): void {
  switch (role) {
    case 'coordinator': drawCoordinator(g, roleColor); break
    case 'health-check': drawHealthCheck(g, roleColor); break
    case 'witness': drawWitness(g, roleColor); break
    case 'refinery': drawRefinery(g, roleColor); break
    case 'polecat': drawPolecat(g, roleColor); break
    case 'crew': drawCrew(g, roleColor); break
    default: drawDefaultCharacter(g, roleColor); break
  }
}

// ─── Mini icon for legend ───────────────────────────────────────────

/** Draw a simplified mini version of each role character for the legend. */
export function drawRoleIcon(g: Graphics, role: string, size: number): void {
  g.clear()
  const roleColor = ROLE_COLORS[role] ?? 0x888888
  const s = size / 16 // scale factor relative to 16px base

  switch (role) {
    case 'coordinator': {
      // Mini crown + head
      g.rect(3 * s, 2 * s, 10 * s, 4 * s).fill(roleColor)
      g.rect(3 * s, 1 * s, 3 * s, 1 * s).fill(roleColor)
      g.rect(7 * s, 0, 2 * s, 2 * s).fill(roleColor)
      g.rect(11 * s, 1 * s, 2 * s, 1 * s).fill(roleColor)
      g.rect(5 * s, 6 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 8 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 8 * s, 2 * s, 1 * s).fill(0x222222)
      break
    }
    case 'health-check': {
      // Mini white hat with cross
      g.rect(3 * s, 1 * s, 10 * s, 4 * s).fill(0xeeeeee)
      g.rect(6 * s, 1 * s, 4 * s, 4 * s).fill(roleColor)
      g.rect(3 * s, 2 * s, 10 * s, 2 * s).fill(roleColor)
      g.rect(5 * s, 6 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 8 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 8 * s, 2 * s, 1 * s).fill(0x222222)
      break
    }
    case 'witness': {
      // Mini bandana + spyglass
      g.rect(5 * s, 2 * s, 6 * s, 3 * s).fill(roleColor)
      g.rect(11 * s, 3 * s, 2 * s, 2 * s).fill(roleColor)
      g.rect(5 * s, 5 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(12 * s, 6 * s, 3 * s, 2 * s).fill(0xaabbcc)
      break
    }
    case 'refinery': {
      // Mini headband + hammer
      g.rect(5 * s, 2 * s, 6 * s, 3 * s).fill(roleColor)
      g.rect(5 * s, 5 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(13 * s, 1 * s, 2 * s, 6 * s).fill(0x886644)
      g.rect(12 * s, 0, 4 * s, 2 * s).fill(0x888888)
      break
    }
    case 'polecat': {
      // Mini pointed hood with cat ears
      g.rect(5 * s, 2 * s, 6 * s, 4 * s).fill(roleColor)
      g.rect(7 * s, 1 * s, 2 * s, 1 * s).fill(roleColor)
      g.rect(4 * s, 1 * s, 2 * s, 2 * s).fill(roleColor)
      g.rect(10 * s, 1 * s, 2 * s, 2 * s).fill(roleColor)
      g.rect(5 * s, 6 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 8 * s, 2 * s, 1 * s).fill(0x44aa44)
      g.rect(9 * s, 8 * s, 2 * s, 1 * s).fill(0x44aa44)
      break
    }
    case 'crew': {
      // Mini hard hat
      g.rect(3 * s, 2 * s, 10 * s, 3 * s).fill(0xffdd00)
      g.rect(2 * s, 4 * s, 12 * s, 1 * s).fill(0xffdd00)
      g.rect(5 * s, 5 * s, 6 * s, 4 * s).fill(0xffcc99)
      g.rect(6 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 7 * s, 2 * s, 1 * s).fill(0x222222)
      break
    }
    default: {
      // Generic head with colored hat
      g.rect(5 * s, 1 * s, 6 * s, 3 * s).fill(roleColor)
      g.rect(5 * s, 4 * s, 6 * s, 5 * s).fill(0xffcc99)
      g.rect(6 * s, 6 * s, 2 * s, 1 * s).fill(0x222222)
      g.rect(9 * s, 6 * s, 2 * s, 1 * s).fill(0x222222)
      break
    }
  }
}

// ─── AgentSprite component ──────────────────────────────────────────

export function AgentSprite({ agent, x, y, rigName }: AgentSpriteProps): React.ReactElement {
  const config = ROLE_SPRITE_CONFIG[agent.role]
  const roleColor = ROLE_COLORS[agent.role] ?? 0x888888
  const isStuck = agent.state === 'stuck' || (agent.has_work && !agent.running)
  const isIdle = agent.state === 'idle' || (!agent.has_work && agent.running)
  const isWorking = agent.state === 'working' || (agent.has_work && agent.running)

  const statusColor = isStuck ? 0xff3333 : isWorking ? 0x4ade80 : 0xffd700
  const agentAlpha = isStuck ? 0.6 : 1.0

  const handleClick = useCallback(() => {
    useTerminalStore.getState().openTerminal(agent.session, agent.name, agent.role, rigName)
  }, [agent.session, agent.name, agent.role, rigName])

  const handlePointerOver = useCallback((e: any) => {
    const global = e.global || e.data?.global
    if (global) {
      useTooltipStore.getState().show(agent, { x: global.x, y: global.y }, rigName)
    }
  }, [agent, rigName])

  const handlePointerOut = useCallback(() => {
    useTooltipStore.getState().hide()
  }, [])

  const drawCharacter = useCallback((g: Graphics) => {
    drawRoleCharacter(g, agent.role, roleColor)
  }, [agent.role, roleColor])

  // Draw status dot
  const drawStatusDot = useCallback((g: Graphics) => {
    g.clear()
    g.circle(0, 0, 2).fill(statusColor)
  }, [statusColor])

  return (
    <pixiContainer x={x} y={y} alpha={agentAlpha}>
      {/* Character body */}
      <pixiGraphics
        draw={drawCharacter}
        eventMode="static"
        cursor="pointer"
        onPointerDown={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      {/* Name tag above head */}
      <pixiText
        text={agent.name}
        style={nameStyle}
        x={TILE_SIZE / 2}
        y={-6}
        anchor={0.5}
      />

      {/* Status dot above name */}
      <pixiGraphics
        draw={drawStatusDot}
        x={TILE_SIZE / 2}
        y={-10}
      />
    </pixiContainer>
  )
}
