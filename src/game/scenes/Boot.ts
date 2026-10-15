import { SCENE_KEYS } from "../../Scene_Keys";
import { Scene } from "phaser";
import { ASSET_KEYS } from "./asset_mappings/asset_maps";

export class BootScene extends Scene {

  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }


  preload() {
    this.load.image(ASSET_KEYS.GRASS, 'icon.svg');
  }

  create() {
    this.scene.start(SCENE_KEYS.PRELOAD);
  }
}
