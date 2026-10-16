import { Game as MainGame } from './scenes/Game';
import { AUTO, Game, Scale, Types } from 'phaser';
import { PreloadScene } from './scenes/preload';
import { HUD } from './scenes/Hud';
import { TestScene } from './scenes/testScene';
import { BootScene } from './scenes/Boot';
import { TutorialScene } from './scenes/Tutorial';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
  type: AUTO,
  width: 495,
  height: 270,
  parent: 'game-container',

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
    TutorialScene,
    HUD,
    TestScene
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
