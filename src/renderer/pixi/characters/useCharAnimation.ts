import { useMemo } from 'react'
import { Assets, Texture, Spritesheet } from 'pixi.js'
import { ROLE_SPRITE_CONFIG } from './spriteConfig'

/**
 * Resolves animation frames for a character based on role and animation state.
 * Returns Texture[] for use with AnimatedSprite, or falls back to Texture.WHITE.
 */
export function useCharacterFrames(role: string, animState: string = 'idle-down'): Texture[] {
  return useMemo(() => {
    const config = ROLE_SPRITE_CONFIG[role]
    if (!config) return [Texture.WHITE]

    try {
      const sheet = Assets.get<Spritesheet>(config.spriteKey)
      if (!sheet || !sheet.animations) return [Texture.WHITE]

      // Try exact animation name like "polecat-idle-down"
      const exactKey = `${config.spriteKey}-${animState}`
      if (sheet.animations[exactKey]) {
        return sheet.animations[exactKey]
      }

      // Try just the anim state
      if (sheet.animations[animState]) {
        return sheet.animations[animState]
      }

      // Fall back to first available animation
      const firstAnim = Object.values(sheet.animations)[0]
      if (firstAnim && firstAnim.length > 0) {
        return firstAnim
      }

      // Last resort: first texture
      const textures = Object.values(sheet.textures)
      if (textures.length > 0) {
        return [textures[0]]
      }
    } catch {
      // Asset not loaded
    }

    return [Texture.WHITE]
  }, [role, animState])
}
