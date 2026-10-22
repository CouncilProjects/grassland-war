import { ANIMATION_KEYS } from "./animation_map";


export type EntityOrientedActions = {
  walk: string;
  idle: string;
  attack: string;
  flipX: boolean;
};

export type Orientation =
  | 'TOP'
  | 'BOTTOM'
  | 'LEFT'
  | 'RIGHT'
  | 'TOP_LEFT'
  | 'TOP_RIGHT'
  | 'BOTTOM_LEFT'
  | 'BOTTOM_RIGHT';

export const PLAYER_ORIENTED: Record<Orientation, EntityOrientedActions> = {
  TOP: {
    walk: ANIMATION_KEYS.PLAYER.WALK.TOP,
    idle: ANIMATION_KEYS.PLAYER.IDLE.TOP,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.TOP,
    flipX: false,
  },
  BOTTOM: {
    walk: ANIMATION_KEYS.PLAYER.WALK.BOTTOM,
    idle: ANIMATION_KEYS.PLAYER.IDLE.BOTTOM,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.BOTTOM,
    flipX: false,
  },
  RIGHT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.RIGHT,
    flipX: false,
  },
  TOP_RIGHT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.TOP_RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.TOP_RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.TOP_RIGHT,
    flipX: false,
  },
  BOTTOM_RIGHT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.BOTTOM_RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.BOTTOM_RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.BOTTOM_RIGHT,
    flipX: false,
  },
  // Flipped Left variants reuse Right animation keys
  LEFT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.RIGHT,
    flipX: true,
  },
  TOP_LEFT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.TOP_RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.TOP_RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.TOP_RIGHT,
    flipX: true,
  },
  BOTTOM_LEFT: {
    walk: ANIMATION_KEYS.PLAYER.WALK.BOTTOM_RIGHT,
    idle: ANIMATION_KEYS.PLAYER.IDLE.BOTTOM_RIGHT,
    attack: ANIMATION_KEYS.PLAYER.ATTACK.BOTTOM_RIGHT,
    flipX: true,
  },
};



export const NPC_ORIENTED: Record<Orientation, EntityOrientedActions> = {
  TOP: {
    walk: ANIMATION_KEYS.NPC.WALK.TOP,
    idle: '',
    attack: '',
    flipX: false,
  },
  BOTTOM: {
    walk: ANIMATION_KEYS.NPC.WALK.BOTTOM,
    idle: '',
    attack: '',
    flipX: false,
  },
  RIGHT: {
    walk: ANIMATION_KEYS.NPC.WALK.RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  TOP_RIGHT: {
    walk: ANIMATION_KEYS.NPC.WALK.TOP_RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  BOTTOM_RIGHT: {
    walk: ANIMATION_KEYS.NPC.WALK.BOTTOM_RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  // Flipped Left variants reuse Right animation keys
  LEFT: {
    walk: ANIMATION_KEYS.NPC.WALK.RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
  TOP_LEFT: {
    walk: ANIMATION_KEYS.NPC.WALK.TOP_RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
  BOTTOM_LEFT: {
    walk: ANIMATION_KEYS.NPC.WALK.BOTTOM_RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
};

export const REAPER_ORIENTED: Record<Orientation, EntityOrientedActions> = {
  TOP: {
    walk: ANIMATION_KEYS.REAPER.WALK.TOP,
    idle: '',
    attack: '',
    flipX: false,
  },
  BOTTOM: {
    walk: ANIMATION_KEYS.REAPER.WALK.BOTTOM,
    idle: '',
    attack: '',
    flipX: false,
  },
  RIGHT: {
    walk: ANIMATION_KEYS.REAPER.WALK.RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  TOP_RIGHT: {
    walk: ANIMATION_KEYS.REAPER.WALK.TOP_RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  BOTTOM_RIGHT: {
    walk: ANIMATION_KEYS.REAPER.WALK.BOTTOM_RIGHT,
    idle: '',
    attack: '',
    flipX: false,
  },
  // Flipped Left variants reuse Right animation keys
  LEFT: {
    walk: ANIMATION_KEYS.REAPER.WALK.RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
  TOP_LEFT: {
    walk: ANIMATION_KEYS.REAPER.WALK.TOP_RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
  BOTTOM_LEFT: {
    walk: ANIMATION_KEYS.REAPER.WALK.BOTTOM_RIGHT,
    idle: '',
    attack: '',
    flipX: true,
  },
};

export const FIRE_ORIENTED: Record<Orientation, { animation: number; flipX: boolean }> = {
  TOP: {
    animation: 4,
    flipX: false,
  },
  BOTTOM: {
    animation: 0,
    flipX: false,
  },
  RIGHT: {
    animation: 2,
    flipX: false,
  },
  TOP_RIGHT: {
    animation: 3,
    flipX: false,
  },
  BOTTOM_RIGHT: {
    animation: 1,
    flipX: false,
  },
  // Flipped Left variants reuse Right animation keys
  LEFT: {
    animation: 2,
    flipX: true,
  },
  TOP_LEFT: {
    animation: 3,
    flipX: true,
  },
  BOTTOM_LEFT: {
    animation: 1,
    flipX: true,
  },
};
