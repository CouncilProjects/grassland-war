import { SCENE_KEYS } from "../../Scene_Keys";
import { HealthBar } from "../components/hud/healthBar";
import { Scene } from 'phaser';
import { REGISTRY_KEYS } from "../../events/registry";




export class HUD extends Scene {
  constructor() {
    super(SCENE_KEYS.HUD);
  }


  create() {
    new HealthBar(this, 5, 5, REGISTRY_KEYS.PLAYER_HP, 0x20f032);
    new HealthBar(this, this.scale.width - (this.scale.width / 5 + 24), 5, REGISTRY_KEYS.BOSS_HP, 0xf02233);
  }
}
