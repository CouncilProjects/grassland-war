import { ASSET_KEYS } from "./asset_maps";

export const ORIENTATIONS = [
  "TOP",
  "BOTTOM",
  "LEFT",
  "RIGHT",
  "TOP_LEFT",
  "TOP_RIGHT",
  "BOTTOM_LEFT",
  "BOTTOM_RIGHT",
] as const;

const ORIGINAL_ANI_ORIENTATIONS = [
  "BOTTOM",
  "BOTTOM_RIGHT",
  "RIGHT",
  "TOP_RIGHT",
  "TOP",
] as const;

type Orientation = (typeof ORIENTATIONS)[number];

// Helper function to generate directional key/value pairs for an action
function createDirectionalKeys<T extends string>(prefix: T) {
  return ORIGINAL_ANI_ORIENTATIONS.reduce(
    (acc, dir) => {
      const key = `${dir}` as const;
      acc[key] = `${prefix}_${dir}`;
      return acc;
    },
    {} as Record<Orientation, string>,
  );
}

// 2. Build the freeze object
export const ANIMATION_KEYS = Object.freeze({
  PLAYER: {
    WALK: createDirectionalKeys("PLAYER_WALK"),
    IDLE: createDirectionalKeys("PLAYER_IDLE"),
    ATTACK: createDirectionalKeys("PLAYER_ATTACK"),
  },
  REAPER: {
    WALK: createDirectionalKeys("REAPER_WALK"),
    ATTACK: "reaperAttack",
    REGEN: "reaperRegen",
  },
  NPC: {
    WALK: createDirectionalKeys("NPC_WALK"),
    ATTACK: "npc_attack",
  },
  BUFF: {
    HEAL: "heal-buff",
    SPEEDUP: "speed-buff",
    FREEZE: "freeze-buff",
    LIGHTING: "lighting-buff",
  },
  LIGTINGBALL: "lighting-ball",
  FIRE: createDirectionalKeys("PLAYER_FIRE"),
  BOSS: "boss-animation",
  TOWER: {
    NORMAL: "normal-idle-tower",
    DESTROY: "destroyed-tower",
  },
});

// 3. Type helper to extract any valid animation key string
export type AnimationKey =
  | (typeof ANIMATION_KEYS.PLAYER.WALK)[Orientation]
  | (typeof ANIMATION_KEYS.PLAYER.IDLE)[Orientation]
  | (typeof ANIMATION_KEYS.PLAYER.ATTACK)[Orientation]
  | (typeof ANIMATION_KEYS.NPC.WALK)[Orientation]
  | (typeof ANIMATION_KEYS.FIRE)[Orientation];

type AnimationAsset = {
  key: string;
  source: string;
  frameRate: number;
  repeat: number;
  start: number;
  end: number;
};

function createAnimationFromRows(
  rows: number,
  columns: number,
  frameRate: number,
  repeat: number,
  src: string,
  keys: string[],
): AnimationAsset[] {
  let animations: AnimationAsset[] = [];

  for (let [index, key] of keys.entries()) {
    animations.push({
      key: key,
      source: src,
      frameRate: frameRate,
      repeat: repeat,
      start: index * columns,
      end: index * columns + columns - 1, // Subtract 1 for zero-indexed end frames
    });
  }

  return animations;
}

export const ANIMATION_ASSETS: AnimationAsset[] = [
  ...createAnimationFromRows(
    5,
    4,
    4,
    -1,
    ASSET_KEYS.PLAYER_WALK_ANI_SHEET,
    Object.values(ANIMATION_KEYS.PLAYER.WALK),
  ),
  ...createAnimationFromRows(
    5,
    6,
    8,
    0,
    ASSET_KEYS.PLAYER_ATTACK_ANI_SHEET,
    Object.values(ANIMATION_KEYS.PLAYER.ATTACK),
  ),
  ...createAnimationFromRows(
    5,
    4,
    8,
    -1,
    ASSET_KEYS.PLAYER_IDLE_ANI_SHEET,
    Object.values(ANIMATION_KEYS.PLAYER.IDLE),
  ),
  ...createAnimationFromRows(
    5,
    4,
    8,
    -1,
    ASSET_KEYS.NPC_WALK_ANI_SHEET,
    Object.values(ANIMATION_KEYS.NPC.WALK), // Pass the array of key strings
  ),
  ...createAnimationFromRows(
    3,
    9,
    6,
    -1,
    ASSET_KEYS.BUFF_ANIMATION_SHEET,
    Object.values(ANIMATION_KEYS.BUFF),
  ),
  ...createAnimationFromRows(
    1,
    1,
    1,
    0,
    ASSET_KEYS.ATTACK_SHEET,
    Object.values(ANIMATION_KEYS.FIRE),
  ),
  ...createAnimationFromRows(1, 9, 5, 0, ASSET_KEYS.BOSS_SHEET, [
    ANIMATION_KEYS.BOSS,
  ]),
  {
    key: ANIMATION_KEYS.TOWER.NORMAL,
    frameRate: 6,
    repeat: -1,
    source: ASSET_KEYS.TOWER_SHEET,
    start: 0,
    end: 15,
  },
  {
    key: ANIMATION_KEYS.TOWER.DESTROY,
    frameRate: 6,
    repeat: 0,
    source: ASSET_KEYS.TOWER_SHEET,
    start: 16,
    end: 25,
  },
  {
    key: ANIMATION_KEYS.NPC.ATTACK,
    frameRate: 8,
    repeat: 0,
    source: ASSET_KEYS.EXPLOSION,
    start: 0,
    end: 4,
  },
  ...createAnimationFromRows(
    5,
    4,
    8,
    -1,
    ASSET_KEYS.REAPER_MOVE_SHEET,
    Object.values(ANIMATION_KEYS.REAPER.WALK),
  ),
  {
    key: ANIMATION_KEYS.REAPER.ATTACK,
    frameRate: 8,
    repeat: 0,
    source: ASSET_KEYS.REAPER_ATTACK,
    start: 0,
    end: 7,
  },
  {
    key: ANIMATION_KEYS.REAPER.REGEN,
    frameRate: 4,
    repeat: -1,
    source: ASSET_KEYS.REAPER_REGEN,
    start: 0,
    end: 7,
  },
  {
    key: ANIMATION_KEYS.LIGTINGBALL,
    frameRate: 6,
    repeat: 0,
    source: ASSET_KEYS.LIGHTING_ANIMATION,
    start: 0,
    end: 5,
  },
];
