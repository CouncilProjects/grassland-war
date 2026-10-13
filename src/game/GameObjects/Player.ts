import * as Phaser from "phaser";
import { GLOBAL_EVENTS, globalEvent } from "../../events/globalEvents";
import { PLAYER_EVENTS, PlayerEventPayloads } from "../../events/playerEvents";
import { REGISTRY_KEYS, setRegistry } from "../../events/registry";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { Orientation, PLAYER_ORIENTED } from "../scenes/asset_mappings/oriantation_ani_map";
import { EnviromentAffectable } from "../utils/Interfaces";
import { orientationToVec, vecToOrientation } from "../utils/utils";
import { CONFIG } from "../config";
const startHp = 10;
const startSpeed = 50;

enum PlayerState {
  IDLE,
  ATTACK,
  WALK
}

export class Player extends Phaser.Physics.Arcade.Sprite implements EnviromentAffectable {
  private health: number;
  private speed: number;
  private currentFrameSpeed: number;
  private oriantation: Orientation;

  //NOTE: declare is needed to narrow the type of state;
  declare state: PlayerState;

  private delta: number;

  public events = new TypedEventEmitter<PlayerEventPayloads>();




  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.health = CONFIG.PLAYER_HEALTH;
    setRegistry(scene, REGISTRY_KEYS.PLAYER_HP, { hp: this.health, max: this.health });
    this.speed = CONFIG.PLAYER_SPEED;
    this.oriantation = "BOTTOM";
    this.state = PlayerState.IDLE;
    this.play(PLAYER_ORIENTED[this.oriantation].walk);
    this.depth = CONFIG.DEPTH_PLAYER;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.currentFrameSpeed = this.speed;

    this.setCollideWorldBounds(true);
    this.body?.setSize(16, 16);

    //NOTE: 2026-09-24 : while set size does by default (unless the 3rd param is false) a centering via x = frameWidth-width/2 
    // using setOffset overrides it, so both x and y have to se set again.
    this.body?.setOffset(4, 8);

  }

  performUpdate(delta: number, input: Phaser.Math.Vector2, attackCommand: boolean) {

    if (this.state != PlayerState.ATTACK) {
      this.oriantation = vecToOrientation(input, this.oriantation);

      if (input.x == 0 && input.y == 0) {
        this.state = PlayerState.IDLE;
      } else {
        this.state = PlayerState.WALK;
      }



      //NOTE: 2026-09-24 : change no1 now delta is handled internally so no need for delta/1000
      this.setVelocity(input.x * this.currentFrameSpeed, input.y * this.currentFrameSpeed);


      // NOTE: 2026-09-25 : in the near future, maybe after the refactoring i want to look into maybe making a modifier/effects system to better handle changes base stats
      this.currentFrameSpeed = this.speed; // reset speed;
    }

    if (this.state != PlayerState.ATTACK && attackCommand) {
      this.body?.stop();
      this.state = PlayerState.ATTACK;
      this.on('animationupdate', this.attackAnimation);
      this.once('animationcomplete', () => {
        this.events.emit(PLAYER_EVENTS.DEACTIVATE_DAMAGE, null);
        this.state = PlayerState.IDLE;
        this.off('animationupdate', this.attackAnimation);
      });
    }

    this.setAnimation();
  }





  private setAnimation() {
    const set = PLAYER_ORIENTED[this.oriantation];
    if (this.state == PlayerState.WALK)
      this.play(set.walk, true);
    else if (this.state == PlayerState.IDLE)
      this.play(set.idle, true);
    else if (this.state == PlayerState.ATTACK) {
      this.play(set.attack, true);

    }
    this.flipX = set.flipX;
  }


  attackAnimation = (anim: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    if (frame.index == 4) {
      this.applyAttack();
    }
  }

  private applyAttack() {
    const deathZone = Phaser.Geom.Rectangle.Clone(this.getBounds());

    let inp = orientationToVec(this.oriantation);
    deathZone.x += (inp.x * this.width);
    deathZone.y += (inp.y * this.height);

    this.events.emit(PLAYER_EVENTS.ACTIVATE_DAMAGE, { coords: deathZone, ori: this.oriantation });

  }



  destroy(fromScene?: boolean): void {
    super.destroy();
  }

  getHp() {
    return this.health;
  }

  applyDamage(damage: number, onDeath: () => void): void {
    this.affectHealth(damage);
    if (this.health <= 0) {
      onDeath();
    }
  }



  // NOTE: NEEDED FOR EnviromentAffectable IMPLEMENTATION
  affectSpeed(speedDelta: number, specialApplication?: (originSpeed: number, current: number) => number): void {
    if (specialApplication) {
      this.currentFrameSpeed = specialApplication(this.speed, this.currentFrameSpeed);
    } else {
      this.currentFrameSpeed += speedDelta;
    }
  }

  affectHealth(healthDelta: number, specialApplication?: (health: number) => number): void {
    if (specialApplication) {
      this.health = specialApplication(this.health);
    } else {
      this.health += healthDelta;
    }
    setRegistry(this.scene, REGISTRY_KEYS.PLAYER_HP, { hp: this.health, max: CONFIG.PLAYER_HEALTH });

    if (this.health <= 0) {
      globalEvent.emit(GLOBAL_EVENTS.PLAYER_DEATH, null);

    }

  }


  affectBaseSpeed(speedDelta: number, time: number, specialApplication: (originalSpeed: number) => number): void {
    let original = this.speed;
    let difference = 0;
    if (specialApplication) {
      difference = specialApplication(this.speed) - original;
      this.speed += difference;
    } else {
      this.speed += speedDelta;
    }
    this.scene.time.delayedCall(
      time, () => { this.speed -= difference });
  }

  teleport(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }
}
