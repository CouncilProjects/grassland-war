export const ASSET_KEYS = Object.freeze({
  LAVA: "lava-patch",
  GRAVEL: "gravel-patch",
  RED_PARTICLE: "red-part",

  PLAYER_WALK_ANI_SHEET: "player-walk",
  PLAYER_IDLE_ANI_SHEET: "player-idle",
  PLAYER_ATTACK_ANI_SHEET: "player-attack",
  NPC_WALK_ANI_SHEET: "npc-walk",

  BUFF_ANIMATION_SHEET: "buff-sheet",

  LIGHTING_ANIMATION: "light-animation",
  ATTACK_SHEET: "attack-sheet",
  BOSS_SHEET: "boss-sheet",
  TOWER_SHEET: "tower-sheet",

  EXPLOSION: "npc-explod-attack",

  JOYSTICKBASE: "joybase",
  JOYSTICKTHUMB: "joythumb",

  PICKUP_SOUND: "pickupsound",
  PLAYER_HURT_SOUND: "playerhurtsound",
  PLAYER_ATTACK_SOUND: "playerattacksound",
  NPC_ATTACK_SOUND: "npcattacksound",
  REAPER_DEATH_SOUND: "reperdeath",
  BOSS_HURT_SOUND: "boss_hurt_sound",
  BG_MUSIC: "backgroundmusic",
  BG_BOSS_MUSIC: "bgbossmusic",
  MENU_MUSIC: "menumisic",
  REAPER_ATTACK_SOUND: "reapersoundattack",
  LIGHTING_STIKE_SOUND: "lihtingsound",

  REAPER_MOVE_SHEET: "reaper-move",
  REAPER_ATTACK: "reaper-attack",
  REAPER_REGEN: "reaper-regen",

  BITMAPFONT: "bitmap-font",
});

export const TILEMAP_ASSET_KEYS = Object.freeze({
  TILESET: "tileset",
  TILESETNAME: "base",
  LAYER1: "bg",
  LAYER2: "foreground",
  TILEMAP: "tilemap",
});

type AssetKey = (typeof ASSET_KEYS)[keyof typeof ASSET_KEYS];

type asset = {
  key: AssetKey;
  path: string;
};

export const AUDIO_ASSETS: asset[] = [
  {
    key: ASSET_KEYS.PICKUP_SOUND,
    path: "assets/audio/pickup.ogg",
  },
  {
    key: ASSET_KEYS.PLAYER_HURT_SOUND,
    path: "assets/audio/playerPain.ogg",
  },
  {
    key: ASSET_KEYS.NPC_ATTACK_SOUND,
    path: "assets/audio/npcAttack.ogg",
  },
  {
    key: ASSET_KEYS.PLAYER_ATTACK_SOUND,
    path: "assets/audio/attack.ogg",
  },
  {
    key: ASSET_KEYS.BOSS_HURT_SOUND,
    path: "assets/audio/pain.ogg",
  },
  {
    key: ASSET_KEYS.BG_MUSIC,
    path: "assets/audio/bg.ogg",
  },
  {
    key: ASSET_KEYS.BG_BOSS_MUSIC,
    path: "assets/audio/bgboss.ogg",
  },
  {
    key: ASSET_KEYS.MENU_MUSIC,
    path: "assets/audio/menuMusic.ogg",
  },
  {
    key: ASSET_KEYS.REAPER_DEATH_SOUND,
    path: "assets/audio/reaperDeath.ogg",
  },
  {
    key: ASSET_KEYS.REAPER_ATTACK_SOUND,
    path: "assets/audio/attackReaperSound.ogg",
  },
  {
    key: ASSET_KEYS.LIGHTING_STIKE_SOUND,
    path: "assets/audio/lighting.ogg",
  },
];

export const TILEMAP_ASSETS = {
  [TILEMAP_ASSET_KEYS.TILESET]: "assets/tilemap/basictiles.png",
  [TILEMAP_ASSET_KEYS.TILEMAP]: "assets/tilemap/mapSimple.json",
};

export const ASSETS: asset[] = [
  {
    key: ASSET_KEYS.JOYSTICKBASE,
    path: "assets/particles/Joystick.png",
  },
  {
    key: ASSET_KEYS.JOYSTICKTHUMB,
    path: "assets/particles/SmallHandleFilled.png",
  },
  {
    key: ASSET_KEYS.GRAVEL,
    path: "/assets/particles/gravel.png",
  },
  {
    key: ASSET_KEYS.LAVA,
    path: "/assets/particles/lava.png",
  },
  {
    key: ASSET_KEYS.RED_PARTICLE,
    path: "/assets/particles/red.webp",
  },
];

type spriteSheetAsset = asset & {
  fw: number;
  fh: number;
  margin?: number;
  spacing?: number;
};
export const SPRITESHEETS: spriteSheetAsset[] = [
  {
    key: ASSET_KEYS.PLAYER_ATTACK_ANI_SHEET,
    path: "/assets/sprites/attack_sheet.png",
    fh: 24,
    fw: 24,
  },
  {
    key: ASSET_KEYS.PLAYER_IDLE_ANI_SHEET,
    path: "/assets/sprites/idle_sheet.png",
    fh: 24,
    fw: 24,
  },
  {
    key: ASSET_KEYS.PLAYER_WALK_ANI_SHEET,
    path: "/assets/sprites/walk_sheet.png",
    fw: 24,
    fh: 24,
  },
  {
    key: ASSET_KEYS.NPC_WALK_ANI_SHEET,
    path: "/assets/sprites/npc_walk_sheet.png",
    fh: 24,
    fw: 24,
  },
  {
    key: ASSET_KEYS.BUFF_ANIMATION_SHEET,
    path: "/assets/sprites/gameBuffs.png",
    fw: 24,
    fh: 24,
    margin: 2,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.ATTACK_SHEET,
    path: "/assets/sprites/playerFire.png",
    fh: 24,
    fw: 24,
  },
  {
    key: ASSET_KEYS.BOSS_SHEET,
    path: "/assets/sprites/gateBoss.png",
    fh: 100,
    fw: 100,
  },
  {
    key: ASSET_KEYS.TOWER_SHEET,
    path: "/assets/sprites/spawntower.png",
    fh: 100,
    fw: 40,
    margin: 4,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.EXPLOSION,
    path: "assets/sprites/explosion.png",
    fh: 24,
    fw: 24,
    margin: 4,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.REAPER_MOVE_SHEET,
    path: "assets/sprites/reaper.png",
    fh: 24,
    fw: 24,
    margin: 4,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.REAPER_ATTACK,
    path: "assets/sprites/reaperAttack1.png",
    fh: 36,
    fw: 36,
    margin: 4,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.REAPER_REGEN,
    path: "assets/sprites/reaperRegen.png",
    fh: 24,
    fw: 24,
    margin: 4,
    spacing: 4,
  },
  {
    key: ASSET_KEYS.LIGHTING_ANIMATION,
    path: "assets/sprites/lighting.png",
    fw: 16,
    fh: 128,
    margin: 4,
    spacing: 4,
  },
];
