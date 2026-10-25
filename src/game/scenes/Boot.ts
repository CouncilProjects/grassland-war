import { Scene } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";

export class BootScene extends Scene {

  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }



  create() {
    this.scene.start(SCENE_KEYS.PRELOAD);
  }
}
