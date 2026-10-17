import * as Phaser from "phaser";
import { BOSS_EVENTS, BOSS_PAYLOADS } from "../../events/bossEvents";
import { REGISTRY_KEYS, setRegistry } from "../../events/registry";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { Hittable } from "../utils/Interfaces";
import { CONFIG } from "../config";
import { currentSettings } from "../../UI-Controller";


export class BossGate extends Phaser.Physics.Arcade.Sprite implements Hittable {
  public hitbox: Phaser.Geom.Rectangle;
  private health: number;
  private lastAttackId: number;

  public events = new TypedEventEmitter<BOSS_PAYLOADS>();



  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, ASSET_KEYS.BOSS_SHEET);

    this.health = CONFIG.BOSS_HEALTH;

    this.lastAttackId = 0;





    this.hitbox = this.getBounds();
    setRegistry(this.scene, REGISTRY_KEYS.BOSS_HP, { hp: this.health, max: this.health });

    this.setDepth(CONFIG.DEPTH_BOSS);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
  }

  get lastAttackID() {
    return this.lastAttackId;
  }

  set lastAttackID(id: number) {
    this.lastAttackId = id;
  }


  applyDamage(damage: number, onDeath: () => void): void {
    this.health -= damage;

    setRegistry(this.scene, REGISTRY_KEYS.BOSS_HP, { hp: this.health, max: CONFIG.BOSS_HEALTH });


    if (this.health == 15 || this.health == 19) {
      this.play(ANIMATION_KEYS.BOSS);
      this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });
      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_MINNION, { ammount: 5 + Phaser.Math.Between(-1, 3) });
      })
    } else if (this.health == 10) {
      this.play(ANIMATION_KEYS.BOSS);
      this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });

      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_FROM_LOCATION, null);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
      })
    } else if (this.health == 5) {
      this.play(ANIMATION_KEYS.BOSS);
      this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });

      this.once('animationcomplete', () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
        this.scene.time.delayedCall(1000, () => {

          this.events.emit(BOSS_EVENTS.SUMMON_MINNION, { ammount: 10 + Phaser.Math.Between(0, 4) });
        });

      })
    }








    if (this.health <= 0) {
      onDeath();
    }
  }
}
