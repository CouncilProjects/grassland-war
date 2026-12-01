import * as Phaser from "phaser";
import { GLOBAL_EVENTS, globalEvent } from "../../events/globalEvents";
import { PlayerEventPayloads } from "../../events/playerEvents";
import { REGISTRY_KEYS } from "../../events/registry";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { UINav } from "../../ui_html/UI-Controller";
import { AttackManager } from "../components/attack-manager";
import {
  DirectionalMovement,
  EntityState,
} from "../components/directional-animated-movement";
import { EntityHealth, HealthEventKeys } from "../components/EntityHealth";
import { InputManager } from "../components/InputManager";
import { CONFIG } from "../config";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import {
  FIRE_ORIENTED,
  PLAYER_ORIENTED,
} from "../scenes/asset_mappings/oriantation_ani_map";
import { EnviromentAffectable } from "../utils/Interfaces";
import { markAchivment } from "../utils/utils";

export class Player
  extends Phaser.Physics.Arcade.Sprite
  implements EnviromentAffectable
{
  private speed: number;
  private currentFrameSpeed: number;

  //NOTE: declare is needed to narrow the type of state;
  declare state: EntityState;

  declare body: Phaser.Physics.Arcade.Body;

  private delta: number;

  public events = new TypedEventEmitter<PlayerEventPayloads>();

  private directionalMovementComponent: DirectionalMovement;

  private attackManager: AttackManager;

  private onDeathCallback: () => void;

  private healthComponent: EntityHealth;

  private positiveHpAffectCount: number = 0;

  private inputSource: InputManager;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    let enchantments = UINav.progressionMenu.getAllocatedPoints();
    this.speed =
      CONFIG.PLAYER_SPEED + enchantments.speed * CONFIG.ENCHANT_SPEED;
    this.state = EntityState.IDLE;
    this.depth = CONFIG.DEPTH_PLAYER;

    this.directionalMovementComponent = new DirectionalMovement(
      this,
      PLAYER_ORIENTED,
    );
    let descktop = scene.sys.game.device.os.desktop;

    this.inputSource = new InputManager(scene, descktop);

    this.attackManager = new AttackManager(scene, ASSET_KEYS.ATTACK_SHEET);
    this.healthComponent = new EntityHealth(scene, 0, 0, {
      registryUpdateFor: REGISTRY_KEYS.PLAYER_HP,
      max:
        CONFIG.PLAYER_HEALTH + enchantments.endurance * CONFIG.ENCHANT_ENDURE,
    });

    this.healthComponent.on(HealthEventKeys.DEATH, () => {
      if (this.onDeathCallback) {
        this.onDeathCallback();
      }
      globalEvent.emit(GLOBAL_EVENTS.PLAYER_DEATH, null);
    });

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setPushable(false);

    this.currentFrameSpeed = this.speed;

    this.setCollideWorldBounds(true);
    this.body?.setSize(16, 16);

    //NOTE: 2026-09-24 : while set size does by default (unless the 3rd param is false) a centering via x = frameWidth-width/2
    // using setOffset overrides it, so both x and y have to se set again.
    this.body?.setOffset(4, 8);

    this.scene = scene;

    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    });
  }

  public get attackManage() {
    return this.attackManager;
  }

  update(time: number, delta: number) {
    if (this.state != EntityState.ATTACK) {
      let movement = this.inputSource.getInputMovement();

      if (movement.x == 0 && movement.y == 0) {
        this.state = EntityState.IDLE;
      } else {
        this.state = EntityState.WALK;
      }

      //NOTE: 2026-09-24 : change no1 now delta is handled internally so no need for delta/1000
      this.setVelocity(
        movement.x * this.currentFrameSpeed,
        movement.y * this.currentFrameSpeed,
      );

      // NOTE: 2026-09-25 : in the near future, maybe after the refactoring i want to look into maybe making a modifier/effects system to better handle changes base stats
      this.currentFrameSpeed = this.speed; // reset speed;
    }

    if (this.state != EntityState.ATTACK && this.inputSource.getInputAttack()) {
      this.body?.stop();
      this.state = EntityState.ATTACK;
      this.attackManager.positionAttack(
        this.getBounds(),
        this.directionalMovementComponent.oriantation,
        {
          sourceW: this.width,
          sourceH: this.height,
          attackW: 1.25 * this.width,
          attackH: 1.25 * this.height,
        },
      );
      this.on("animationupdate", this.attackAnimation);
      this.once("animationcomplete", () => {
        //this.events.emit(PLAYER_EVENTS.DEACTIVATE_DAMAGE, null);
        this.attackManager.hideSprite();
        this.attackManager.disableBody();
        this.state = EntityState.IDLE;
        this.off("animationupdate", this.attackAnimation);
      });
    }

    this.directionalMovementComponent.performUpdate(
      this.body.velocity,
      this.state,
    );
    if (this.attackManager.attackArea.enable) {
      this.attackManager.disableBody();
    }
  }

  attackAnimation = (
    anim: Phaser.Animations.Animation,
    frame: Phaser.Animations.AnimationFrame,
  ) => {
    if (frame.index == 4) {
      this.applyAttack();
    }
  };

  private applyAttack() {
    //this.events.emit(PLAYER_EVENTS.ACTIVATE_DAMAGE, { coords: deathZone, ori: this.directionalMovementComponent.oriantation });
    try {
      this.scene.sound.play(ASSET_KEYS.PLAYER_ATTACK_SOUND, {
        volume:
          UINav.settingsMenu.currentSettings.masterVolume *
          UINav.settingsMenu.currentSettings.sfxVolume,
      });
    } catch (e) {
      // Sound play failed safely
    }

    this.attackManager.stopAtFrame(
      FIRE_ORIENTED[this.directionalMovementComponent.oriantation].animation,
    );
    this.attackManager.attackSprite.flipX =
      FIRE_ORIENTED[this.directionalMovementComponent.oriantation].flipX;
    this.attackManager.enableBody();
  }

  getDamageValue() {
    return (
      1.0 +
      UINav.progressionMenu.getAllocatedPoints().power * CONFIG.ENCHANT_POWER
    );
  }

  destroy(fromScene?: boolean): void {
    super.destroy();
  }

  getHp() {
    return this.healthComponent.current;
  }

  applyDamage(damage: number, onDeath?: () => void): void {
    this.healthComponent.current -= damage;
    try {
      this.scene.sound.play(ASSET_KEYS.PLAYER_HURT_SOUND, {
        volume:
          UINav.settingsMenu.currentSettings.masterVolume *
          UINav.settingsMenu.currentSettings.sfxVolume,
      });
    } catch (e) {
      // Sound play failed safely
    }
    if (onDeath) {
      this.onDeathCallback = onDeath;
    }
  }

  // NOTE: NEEDED FOR EnviromentAffectable IMPLEMENTATION
  affectSpeed(
    speedDelta: number,
    specialApplication?: (originSpeed: number, current: number) => number,
  ): void {
    if (specialApplication) {
      this.currentFrameSpeed = specialApplication(
        this.speed,
        this.currentFrameSpeed,
      );
    } else {
      this.currentFrameSpeed += speedDelta;
    }
  }

  affectHealth(
    healthDelta: number,
    specialApplication?: (health: number) => number,
  ): void {
    console.log("DEBUG: hp of player affected");
    const currentHp = this.healthComponent.current;
    let newHp: number;
    if (specialApplication) {
      newHp = specialApplication(currentHp);
    } else {
      newHp = currentHp + healthDelta;
    }
    if (newHp > currentHp && currentHp < this.healthComponent.max) {
      const actualGain = Math.min(newHp, this.healthComponent.max) - currentHp;
      this.positiveHpAffectCount += actualGain;
    }

    if (this.positiveHpAffectCount > 30) {
      markAchivment("heal30");
    }
    this.healthComponent.current = newHp;
  }

  affectBaseSpeed(
    speedDelta: number,
    time: number,
    specialApplication: (originalSpeed: number) => number,
  ): void {
    console.debug("SPEED OF PLAYER");
    const originalSpeed = this.speed;
    this.speed = specialApplication(this.speed);
    let difference = this.speed - originalSpeed;
    this.currentFrameSpeed = this.speed;

    if (time > 0) {
      this.scene.time.delayedCall(time, () => {
        this.speed -= difference;
      });
    }
  }

  teleport(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }
}
