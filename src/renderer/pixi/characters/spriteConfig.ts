export interface SpriteRoleConfig {
  spriteKey: string
  tint: number
  animSpeed: number
}

export const ROLE_SPRITE_CONFIG: Record<string, SpriteRoleConfig> = {
  coordinator: { spriteKey: 'coordinator', tint: 0xffd700, animSpeed: 0.08 },
  'health-check': { spriteKey: 'healthcheck', tint: 0xd580ff, animSpeed: 0.1 },
  witness: { spriteKey: 'witness', tint: 0x60a0ff, animSpeed: 0.08 },
  refinery: { spriteKey: 'refinery', tint: 0xff8833, animSpeed: 0.12 },
  polecat: { spriteKey: 'polecat', tint: 0x33cc66, animSpeed: 0.1 },
  crew: { spriteKey: 'crew', tint: 0x33ddcc, animSpeed: 0.1 },
}

export const ROLE_COLORS: Record<string, number> = {
  coordinator: 0xffd700,
  'health-check': 0xd580ff,
  witness: 0x60a0ff,
  refinery: 0xff8833,
  polecat: 0x33cc66,
  crew: 0x33ddcc,
}
