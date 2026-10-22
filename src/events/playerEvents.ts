import { Orientation } from "../game/scenes/asset_mappings/oriantation_ani_map";


// NOTE: Player specific events that only concern the player object and the scene that holds them.
export const PLAYER_EVENTS = {
  HP_CHANGE: 'player:hp-change',
} as const;

export type PlayerEventType = typeof PLAYER_EVENTS[keyof typeof PLAYER_EVENTS];


export interface PlayerEventPayloads {
  [PLAYER_EVENTS.HP_CHANGE]: { hp: number; maxHp: number };

}
