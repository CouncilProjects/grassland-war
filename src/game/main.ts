import { Game as MainGame } from './scenes/Game';
import { AUTO, Game, Scale, Types } from 'phaser';
import { PreloadScene } from './scenes/preload';
import { HUD } from './scenes/Hud';
import { BootScene } from './scenes/Boot';
import { TutorialScene } from './scenes/Tutorial';
import { TestScene } from './scenes/testScene';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
  type: AUTO,
  width: 495,
  height: 270,
  parent: 'game-container',
  pixelArt: true,

  backgroundColor: '#0fc03f',
  scale: {
    fullscreenTarget: undefined,
    mode: Scale.EXPAND,
    autoCenter: Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 2,
    windowEvents: true
  },
  scene: [
    BootScene,
    PreloadScene,
    MainGame,
    TestScene,
    TutorialScene,
    HUD,
  ],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },
};

const StartGame = (parent: string) => {
  return new Game({ ...config, parent });
}

export default StartGame;
