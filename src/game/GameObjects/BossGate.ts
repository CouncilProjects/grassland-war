import * as Phaser from "phaser";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { Hittable } from "./Interfaces";
import { REGISTRY_KEYS, setRegistry } from "../../events/registry";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { BOSS_EVENT_KEY, BOSS_EVENTS, BOSS_PAYLOADS } from "../../events/bossEvents";


export class BossGate extends Phaser.Physics.Arcade.Sprite implements Hittable {
  public hitbox: Phaser.Geom.Rectangle;
  private health: number;

  public events = new TypedEventEmitter<BOSS_PAYLOADS>();



  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, ASSET_KEYS.BOSS_SHEET);

    this.health = 20;





    this.hitbox = this.getBounds();
    setRegistry(this.scene, REGISTRY_KEYS.BOSS_HP, { hp: this.health, max: 20 });

    this.setDepth(4);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
  }


  applyDamage(damage: number, onDeath: () => void): void {
    this.health -= damage;

    setRegistry(this.scene, REGISTRY_KEYS.BOSS_HP, { hp: this.health, max: 20 });


    if (this.health == 15 || this.health == 19) {
      this.play(ANIMATION_KEYS.BOSS);
      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_MINNION, { ammount: 5 + Phaser.Math.Between(-1, 3) });
      })
    } else if (this.health == 10) {
      this.play(ANIMATION_KEYS.BOSS);
      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_FROM_LOCATION, null);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
      })
    } else if (this.health == 5) {
      this.play(ANIMATION_KEYS.BOSS);
      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
        this.events.emit(BOSS_EVENTS.SUMMON_MINNION, { ammount: 10 + Phaser.Math.Between(0, 4) });
      })
    }








    if (this.health <= 0) {
      onDeath();
    }
  }
}
