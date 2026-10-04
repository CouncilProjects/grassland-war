import * as Phaser from 'phaser';
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { EnviromentAffectable } from "../utils/Interfaces";

export class MapElement extends Phaser.Physics.Arcade.Image {
  predictive: boolean;
  debugGraphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, size: number, predictive: boolean, effect: (a: EnviromentAffectable) => void) {
    super(scene, x, y, texture);
    this.displayWidth = size;
    this.displayHeight = size;
    this.body?.setSize(size, size);
    this.predictive = predictive;
    this.applyEffect = effect;
    this.depth = 0;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
  }

  debugOn(scene: Phaser.Scene) {
    this.debugGraphics = scene.add.graphics({ lineStyle: { width: 2, alpha: 1, color: 0xff0000 } });
    let rect = this.getBounds();
    this.debugGraphics.strokeRect(rect.x, rect.y, rect.width, rect.height);
  }

  destroy(fromScene?: boolean): void {
    if (this.debugGraphics) {
      this.debugGraphics.destroy();
    }
    super.destroy();
  }

  applyEffect: (affected: EnviromentAffectable) => void;
}

export function makeLava(scene: Phaser.Scene, x: number, y: number) {
  return new MapElement(scene, x, y, ASSET_KEYS.LAVA, 120, true, (affected) => {
    affected.affectSpeed(0, (og, cur) => { return 0; })
  })
}

export function makeGravel(scene: Phaser.Scene, x: number, y: number) {
  return new MapElement(scene, x, y, ASSET_KEYS.GRAVEL, 120, false, (affected) => {
    affected.affectSpeed(0, (og, cur) => { if (cur > og / 2) return og / 2; else return cur })
  })
}


