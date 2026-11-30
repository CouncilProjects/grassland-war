import * as Phaser from "phaser";
import { BOSS_EVENTS, BOSS_PAYLOADS } from "../../events/bossEvents";
import { REGISTRY_KEYS } from "../../events/registry";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { UINav } from "../../ui_html/UI-Controller";
import { EntityHealth, HealthEventKeys } from "../components/EntityHealth";
import { CONFIG } from "../config";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { Hittable } from "../utils/Interfaces";

export class BossGate extends Phaser.Physics.Arcade.Sprite implements Hittable {
  public hitbox: Phaser.Geom.Rectangle;
  private health: number;
  private lastAttackId: number;

  private healthComponent: EntityHealth;

  public events = new TypedEventEmitter<BOSS_PAYLOADS>();

  private onDeath: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, ASSET_KEYS.BOSS_SHEET);

    this.health = CONFIG.BOSS_HEALTH;

    this.lastAttackId = 0;

    this.healthComponent = new EntityHealth(scene, 0, 0, {
      max:
        CONFIG.BOSS_HEALTH +
        (UINav.settingsMenu.currentSettings.difficulty == "hard"
          ? CONFIG.BOSS_HEALTH_ADDITION_HARD
          : UINav.settingsMenu.currentSettings.difficulty == "medium"
            ? CONFIG.BOSS_HEALTH_ADDITION_MEDIUM
            : 0),
      registryUpdateFor: REGISTRY_KEYS.BOSS_HP,
    });

    this.healthComponent.on(HealthEventKeys.DEATH, () => {
      if (this.onDeath) {
        this.onDeath();
      }
    });

    this.healthComponent.addCallback(0.98, true, () => {
      this.play(ANIMATION_KEYS.BOSS);
      try {
        this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.once("animationcomplete", () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_MINNION, {
          ammount: 5 + Phaser.Math.Between(-1, 3),
        });
      });
    });

    this.healthComponent.addCallback(0.75, true, () => {
      this.play(ANIMATION_KEYS.BOSS);
      try {
        this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.once("animationcomplete", () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_MINNION, {
          ammount: 5 + Phaser.Math.Between(-1, 3),
        });
      });
    });

    this.healthComponent.addCallback(0.5, true, () => {
      this.play(ANIMATION_KEYS.BOSS);
      try {
        this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.once("animationcomplete", () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.SUMMON_FROM_LOCATION, null);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
      });
    });

    this.healthComponent.addCallback(0.25, true, () => {
      this.play(ANIMATION_KEYS.BOSS);
      try {
        this.scene.sound.play(ASSET_KEYS.BOSS_HURT_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.once("animationcomplete", () => {
        this.setFrame(0);
        this.events.emit(BOSS_EVENTS.TELEPORT_PLAYER, null);
        this.scene.time.delayedCall(1000, () => {
          this.events.emit(BOSS_EVENTS.SUMMON_MINNION, {
            ammount: 10 + Phaser.Math.Between(0, 4),
          });
        });
      });
    });

    this.hitbox = this.getBounds();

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

  applyDamage(damage: number, onDeath?: () => void): void {
    this.healthComponent.current -= damage;

    if (onDeath) {
      this.onDeath = onDeath;
    }
  }
}
