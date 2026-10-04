


export const BOSS_EVENTS = {
  TELEPORT_PLAYER: 'tele-player',
  SUMMON_MINNION: 'summon',
  SUMMON_FROM_LOCATION: 'summon-local'
} as const;

export type BOSS_EVENT_KEY = typeof BOSS_EVENTS[keyof typeof BOSS_EVENTS];

export interface BOSS_PAYLOADS {
  [BOSS_EVENTS.TELEPORT_PLAYER]: null,
  [BOSS_EVENTS.SUMMON_FROM_LOCATION]: null,
  [BOSS_EVENTS.SUMMON_MINNION]: { ammount: number }
}


