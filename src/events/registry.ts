

// NOTE: the registry is a global data manager. 
// https://docs.phaser.io/phaser/concepts/game#data-manager
// https://docs.phaser.io/phaser/concepts/game#registry
//
export const REGISTRY_KEYS = {
  PLAYER_HP: 'player-hp',
  BOSS_HP: 'boss_hp',
  OBJECIVES: 'objectives',
  SPAWN_REAPER:'reaper-exists'
} as const;

export type RegKey = typeof REGISTRY_KEYS[keyof typeof REGISTRY_KEYS];


export interface REGISTRY_PAYLOAD {
  [REGISTRY_KEYS.PLAYER_HP]: { hp: number, max: number };
  [REGISTRY_KEYS.BOSS_HP]: { hp: number, max: number };
  [REGISTRY_KEYS.OBJECIVES]: Record<string, { x: number, y: number }>;
  [REGISTRY_KEYS.SPAWN_REAPER]:boolean
}


// NOTE: future reminder, dont remove extends because thats what actually locks down the type to just keys of the payload.
export function getRegistry<k extends keyof REGISTRY_PAYLOAD>(scene: Phaser.Scene, key: k): REGISTRY_PAYLOAD[k] | undefined {
  return scene.registry.get(key) as REGISTRY_PAYLOAD[k] | undefined;
}

export function setRegistry<k extends keyof REGISTRY_PAYLOAD>(scene: Phaser.Scene, key: k, value: REGISTRY_PAYLOAD[k]) {
  scene.registry.set(key, value);
}
