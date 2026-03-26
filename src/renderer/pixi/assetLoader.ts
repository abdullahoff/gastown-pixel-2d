import { Assets } from 'pixi.js'

let loaded = false

export async function loadAllAssets(): Promise<void> {
  if (loaded) return

  try {
    // Register bundles — these will resolve from the publicDir (resources/)
    Assets.addBundle('office', {
      officeTiles: 'spritesheets/office-tiles.json',
    })

    Assets.addBundle('characters', {
      coordinator: 'spritesheets/char-coordinator.json',
      healthcheck: 'spritesheets/char-healthcheck.json',
      witness: 'spritesheets/char-witness.json',
      refinery: 'spritesheets/char-refinery.json',
      polecat: 'spritesheets/char-polecat.json',
      crew: 'spritesheets/char-crew.json',
    })

    // Try loading — will fail gracefully if files don't exist yet
    try {
      await Assets.loadBundle('office')
    } catch {
      console.warn('Office tile sprites not found — using fallback graphics')
    }

    try {
      await Assets.loadBundle('characters')
    } catch {
      console.warn('Character sprites not found — using fallback graphics')
    }
  } catch (err) {
    console.warn('Asset loading failed — using fallback graphics:', err)
  }

  loaded = true
}

export function isAssetsLoaded(): boolean {
  return loaded
}
