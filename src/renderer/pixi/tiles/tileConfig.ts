export const TILE_SIZE = 16
export const HQ_WIDTH_TILES = 12
export const HQ_HEIGHT_TILES = 10
export const RIG_HEIGHT_TILES = 8
export const RIG_MIN_WIDTH_TILES = 8

// RPG warm palette
export const COLORS = {
  // Indoor floors (warm wood)
  floorDark: 0x8b7355,
  floorLight: 0xa08868,

  // Stone walls
  wall: 0x6b5344,
  wallHighlight: 0x8a7060,

  // Furniture
  desk: 0x6b4423,
  deskTop: 0x8b6433,
  monitor: 0x2a2a3a,
  monitorScreen: 0x1a2a1a,
  chair: 0x7a4a2a,
  bookshelf: 0x6b4226,
  plant: 0x2d8a4e,
  plantPot: 0x8b6914,

  // Outdoor ground
  grass: 0x5a8a3a,
  grassLight: 0x6b9b4a,
  grassDark: 0x4a7a2a,

  // Paths
  path: 0xc4a882,
  pathEdge: 0xa08868,

  // Roofs
  roofMain: 0xb85c38,
  roofShadow: 0x8a4428,
  roofHighlight: 0xd87848,

  // Decorations
  water: 0x4a8ab8,
  fence: 0x7a5a3a,
  doorway: 0x4a3a2a,
  sign: 0x8b7355,
} as const
