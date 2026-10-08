import { Game as MainGame } from './scenes/Game';
import { AUTO, Game, Scale, Types } from 'phaser';
import { PreloadScene } from './scenes/preload';
import { HUD } from './scenes/Hud';
import { TestScene } from './scenes/testScene';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
  type: AUTO,
  width: 800,
  height: 450,
  parent: 'game-container',

  backgroundColor: '#028af8',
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
    PreloadScene,
    MainGame,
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
