import * as Phaser from "phaser";
import { AttackManager } from "../components/attack-manager";
import {
  DirectionalMovement,
  EntityState,
} from "../components/directional-animated-movement";
import { EntityHealth, HealthEventKeys } from "../components/EntityHealth";
import { CONFIG } from "../config";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { REAPER_ORIENTED } from "../scenes/asset_mappings/oriantation_ani_map";
import { hasLava, Hittable } from "../utils/Interfaces";
import { markAchivment } from "../utils/utils";
import { UINav } from "../../ui_html/UI-Controller.ts";

export class Reaper extends Phaser.GameObjects.Container implements Hittable {
  #bodySprite: Phaser.GameObjects.Sprite;

  declare body: Phaser.Physics.Arcade.Body;

  #target: Phaser.Types.Math.Vector2Like;

  #directionalMovementComponent: DirectionalMovement;

  #attackManager: AttackManager;

  #healthBar: EntityHealth;

  #regenarating: boolean;
  #regenSprite: Phaser.GameObjects.Sprite;

  onDeath: () => void;

  _lastAttackID: number;

  set lastAttackID(id: number) {
    this._lastAttackID = id;
  }

  get lastAttackID() {
    return this._lastAttackID;
  }

  #rage: number;

  #dead: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.#bodySprite = new Phaser.GameObjects.Sprite(
      scene,
      0,
      0,
      ASSET_KEYS.REAPER_MOVE_SHEET,
    );
    this.#directionalMovementComponent = new DirectionalMovement(
      this.#bodySprite,
      REAPER_ORIENTED,
    );
    this.#healthBar = new EntityHealth(scene, -12, -24, {
      width: 24,
      color: 0x8f466a,
      max: CONFIG.REAPER_HEALTH,
      text: "reaper",
    });
    this.#regenSprite = new Phaser.GameObjects.Sprite(
      scene,
      0,
      0,
      ASSET_KEYS.REAPER_REGEN,
    );
    this.#regenSprite.visible = false;
    this.#regenarating = false;
    this.#dead = false;
    this.#healthBar.on(HealthEventKeys.DEATH, () => {
      this.#attackManager.cancelAttack();
      this.#dead = true;
      markAchivment("killedReaper");
      try {
        this.scene.sound.play(ASSET_KEYS.REAPER_DEATH_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.destroy();
    });

    this.#healthBar.addCallback(
      0.5,
      true,
      () => {
        this.#attackManager.cancelAttack();
        this.state = EntityState.WALK;
        this.enterRegeneration();
        if (this.#rage > 5) {
          this.#rage -= 2;
        } else {
          this.#rage -= 1;
        }
        this.#healthBar.setBarColor(0xff0000);
      },
      () => {
        this.#healthBar.setBarColor(0x8f466a);
      },
    );

    this.#attackManager = new AttackManager(scene, ASSET_KEYS.REAPER_ATTACK);
    this.#rage = 0;

    this.add([
      this.#bodySprite,
      this.#regenSprite,
      this.#healthBar.bar,
      this.#healthBar.name,
    ]);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.pushable = false;
    this.body.setSize(24, 24);
    this.body.setOffset(-12);

    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update);
    });
  }

  public get attackManager() {
    return this.#attackManager;
  }

  applyDamage(damage: number, onDeath?: () => void): void {
    this.#healthBar.current -= damage;
    if (onDeath) {
      this.onDeath = onDeath;
    }
  }

  set target(tar: Phaser.Types.Math.Vector2Like) {
    console.log(tar);
    this.#target = tar;
  }

  collidedWithPlayer() {
    if (
      this.state != EntityState.ATTACK &&
      this.#attackManager.attackAvailable
    ) {
      this.state = EntityState.ATTACK;

      this.freezeToAnimationStart();

      this.#attackManager.positionAttack(
        this.#bodySprite.getBounds(),
        this.#directionalMovementComponent.oriantation,
        {
          autoApplyAfter: {
            delay: Math.max(250, 2000 - 250 * this.#rage),
            animation: ANIMATION_KEYS.REAPER.ATTACK,
            enabeCollisionAtFrame: 3,
          },
          sourceW: 24,
          sourceH: 24,
          attackW: 50 + (this.#rage > 4 ? 10 : 0),
          attackH: 50 + (this.#rage > 4 ? 10 : 0),
          telegraph: {
            color: 0x6f07f5,
            timer: {
              timercolor: 0xff0000,
            },
          },
        },
      );
    }
  }

  freezeToAnimationStart() {
    this.#bodySprite.stop();
    const currentIndex = parseInt(this.#bodySprite.frame.name, 10) || 0;
    const nearestMultipleOf4 = Math.floor(currentIndex / 4) * 4;
    this.#bodySprite.setFrame(nearestMultipleOf4);
  }

  lastRegen = 0;

  update(time: number, delta: number) {
    if (this.#dead) return;
    console.log("reaper not dead");
    this.#attackManager.timePassed(delta);

    if (this.#attackManager.attackArea.enable) {
      //this.#attackManager.hideSprite();
      try {
        this.scene.sound.play(ASSET_KEYS.REAPER_ATTACK_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        // Sound play failed safely
      }
      this.#attackManager.disableBody(3000);
      this.#rage++;
      console.log(this.#attackManager.attackSprite.anims.isPlaying);

      this.state = EntityState.WALK;
    }

    if (this.#regenarating) {
      console.log("regenerating");
      this.lastRegen -= delta;
      if (this.lastRegen <= 0) {
        this.#healthBar.current++;
        this.lastRegen = 3000;
        if (this.#healthBar.current == this.#healthBar.max) {
          this.#regenarating = false;
        }
      }

      // regeneration interupted
      if (
        Phaser.Math.Distance.BetweenPointsSquared(this.#target, this) < 10000
      ) {
        if (this.#rage < 4) {
          this.#rage += 2;
        }
        this.#regenarating = false;
        this.lastRegen = 0;
      }

      if (this.#regenarating == false) {
        this.#regenSprite.stop();
        this.#regenSprite.visible = false;
        this.state = EntityState.WALK;
      }
      return;
    }

    if (this.state != EntityState.ATTACK) {
      if (this.#target != undefined) {
        this.scene.physics.moveToObject(
          this,
          this.#target,
          CONFIG.REAPER_SPEED,
        );
      } else {
        this.scene.physics.moveTo(this, 500, 500);
      }
    } else {
      this.body.stop();
    }
    this.#directionalMovementComponent.performUpdate(
      this.body.velocity,
      EntityState.WALK,
      this.state == EntityState.ATTACK,
    );
  }

  private enterRegeneration() {
    if (!hasLava(this.scene)) {
      console.log("Reaper on a scene with no lava");
      return;
    }

    let lavaPoints = this.scene.getLavaPoints(); //assue scene implements HasLava

    if (lavaPoints.length == 0) return;
    let min = lavaPoints[0];
    let minDist = Phaser.Math.Distance.BetweenPointsSquared(
      this.#target,
      lavaPoints[0],
    );

    for (let lava of lavaPoints) {
      let candidate = Phaser.Math.Distance.BetweenPointsSquared(this, lava);
      if (candidate < minDist) {
        min = lava;
        minDist = candidate;
      }
    }

    this.setPosition(min.x, min.y);
    min.destroy();
    this.scene.removeLava(min);
    this.#regenarating = true;
    this.lastRegen = 7000;
    this.#regenSprite.visible = true;
    this.#regenSprite.play(ANIMATION_KEYS.REAPER.REGEN);
    this.#bodySprite.setFrame(0);
    this.#bodySprite.stop();
    this.body.stop();
  }
}
