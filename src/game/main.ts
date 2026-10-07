import { Game as MainGame } from './scenes/Game';
import { AUTO, Game, Scale, Types } from 'phaser';
import { PreloadScene } from './scenes/preload';
import { HUD } from './scenes/Hud';
import { TestScene } from './scenes/testScene';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
  type: AUTO,
  parent: 'game-container',
  backgroundColor: '#028af8',
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH
  },
  input: {
    activePointers: 2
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
