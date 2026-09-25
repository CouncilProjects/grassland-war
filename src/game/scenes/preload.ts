import { Scene } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";
import { ASSETS, SPRITESHEETS } from "./asset_mappings/asset_maps";
import { ANIMATION_ASSETS } from "./asset_mappings/animation_map";



export class PreloadScene extends Scene {
  constructor() {
    super(SCENE_KEYS.PRELOAD);
  }

  preload() {
    ASSETS.forEach((asset) => {
      this.load.image(asset.key, asset.path);
    });

    SPRITESHEETS.forEach((spritesheet) => {
      this.load.spritesheet({
        key: spritesheet.key,
        url: spritesheet.path,
        frameConfig: {
          frameWidth: spritesheet.fw,
          frameHeight: spritesheet.fh,
          margin: spritesheet.margin,
          spacing: spritesheet.spacing
        }
      })
    })
  }

  create() {
    this.#createAnimations();
    this.scene.start(SCENE_KEYS.MAIN_SCENE);
  }

  #createAnimations() {
    ANIMATION_ASSETS.forEach((anim) => {
      this.anims.create({
        key: anim.key,
        frameRate: anim.frameRate,
        repeat: anim.repeat,
        frames: this.anims.generateFrameNumbers(anim.source, {
          start: anim.start,
          end: anim.end
        })
      })
    })
  }
}
