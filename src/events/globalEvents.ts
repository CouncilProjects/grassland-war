import { TypedEventEmitter } from "./typedEmmiter";


// NOTE: global events that might concern multiple objects and/or scenes
export const GLOBAL_EVENTS = {
  PLAYER_DEATH: 'global-player-death'
} as const;

export type GlobalEventType = typeof GLOBAL_EVENTS[keyof typeof GLOBAL_EVENTS];


export interface GlobalEventPayloads {
  [GLOBAL_EVENTS.PLAYER_DEATH]: null
}

// NOTE: to facilitate this, we create one eventEmmiter that will be shared by all intrested parts. 
export const globalEvent = new TypedEventEmitter<GlobalEventPayloads>();
