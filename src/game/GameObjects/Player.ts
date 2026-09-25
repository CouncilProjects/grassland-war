import * as Phaser from "phaser";
import { REGISTRY_KEYS, setRegistry } from "../../events/registry";
import { Orientation, PLAYER_ORIENTED } from "../scenes/asset_mappings/oriantation_ani_map";
import { Entity, EnviromentAffectable } from "./Interfaces";
import { orientationToVec, vecToOrientation } from "./utils";
import { PlayerEventPayloads, PLAYER_EVENTS } from "../../events/playerEvents";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { GLOBAL_EVENTS, globalEvent } from "../../events/globalEvents";
const startHp = 10;
const startSpeed = 50;

enum PlayerState {
  IDLE,
  ATTACK,
  WALK
}

export const debugKeys = {
  HITBOX: 'HITBOX',
  PREDICTION: 'pred',
  ATTACK: 'att',
} as const;


export type DebugKey = typeof debugKeys[keyof typeof debugKeys];

// 2. Type for the enabled debug flags parameter
export type DebugConfig = Partial<Record<DebugKey, boolean>>;

export class Player extends Phaser.Physics.Arcade.Sprite implements Entity, EnviromentAffectable {
  private health: number;
  private speed: number;
  private currentFrameSpeed: number;
  private oriantation: Orientation;
  debugGraphics: Partial<Record<DebugKey, Phaser.GameObjects.Graphics>>
  public hitbox: Phaser.Geom.Rectangle;

  //NOTE: declare is needed to narrow the type of state;
  declare state: PlayerState;

  private delta: number;

  public events = new TypedEventEmitter<PlayerEventPayloads>();




  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.health = startHp;
    setRegistry(scene, REGISTRY_KEYS.PLAYER_HP, { hp: startHp, max: startHp });
    this.speed = startSpeed;
    this.oriantation = "BOTTOM";
    this.state = PlayerState.IDLE;
    this.play(PLAYER_ORIENTED[this.oriantation].walk);
    this.depth = 1;
    this.debugGraphics = {};
    this.hitbox = new Phaser.Geom.Rectangle(0, 0, 16, 16);
    this.updateHitbox();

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

  performUpdateOld(delta: number, input: Phaser.Math.Vector2, attackCommand: boolean) {
    this.delta = delta;

    if (this.state != PlayerState.ATTACK) {
      this.oriantation = vecToOrientation(input, this.oriantation); //freeze player while attacking

    }

    if (attackCommand && this.state != PlayerState.ATTACK) {
      this.state = PlayerState.ATTACK;
      this.on('animationupdate', this.attackAnimation);
      this.once('animationcomplete', () => {
        this.state = PlayerState.IDLE;
        console.log("I set idle");
        this.off('animationupdate', this.attackAnimation);
      });

    }

    this.setAnimation();

    if (this.state != PlayerState.ATTACK) {
      this.performMovement(input, delta);
    }

    this.debugHitbox();
  }



  private updateHitbox() {
    //NOTE: 24x24 frame, with 16x16 icon with 0px spacing from the bottom and ~4 spacing from the top.
    //that gives, 24-16 = 8, 8/2 = 4 so the top-left corner needs to move by 4, and the Y by an addition 4 for the top space.
    /*if (!this.hitBox) {
      let rect = Phaser.Geom.Rectangle.Clone(this.getBounds());
      rect.width = 16;
      rect.height = 16;
      rect.x += 4;
      rect.y += 8;
      this.hitBox = rect;
    }*/
    //NOTE: getBounds executes x = this.x - this.width * originX same for Y.
    // so a 24x24 sprite with center origin at 0.5 has top-left-x = this.x - 12
    // so (this.x - 12) + 4 => this.x-8 and (this.y-12)+8 => this.y-4 
    this.hitbox.setTo(this.x - 8, this.y - 4, 16, 16);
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

  private performMovement(input: Phaser.Math.Vector2, delta: number) {
    if (this.state == PlayerState.ATTACK) return false;
    const movement = input.x != 0 || input.y != 0;
    if (!movement) {
      this.state = PlayerState.IDLE;
      this.currentFrameSpeed = this.speed;
      return false;
    };
    this.x = this.x + input.x * this.currentFrameSpeed * (delta / 1000);
    this.y = this.y + input.y * this.currentFrameSpeed * (delta / 1000);
    this.updateHitbox();
    this.state = PlayerState.WALK;
    this.currentFrameSpeed = this.speed;
    return true;
  }

  attackAnimation = (anim: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    if (frame.index == 4) {
      this.applyAttack();
    }
  }

  private applyAttack() {
    const deathZone = Phaser.Geom.Rectangle.Clone(this.getBounds());
    this.debugArea(deathZone, debugKeys.ATTACK);

    let inp = orientationToVec(this.oriantation);
    deathZone.x += (inp.x * this.width);
    deathZone.y += (inp.y * this.height);

    this.events.emit(PLAYER_EVENTS.ACTIVATE_DAMAGE, { coords: deathZone, ori: this.oriantation });

  }
  givePrediction() {
    let rect = Phaser.Geom.Rectangle.Clone(this.hitbox);
    let vec = orientationToVec(this.oriantation);
    rect.x += vec.x * this.speed * (this.delta / 1000);
    rect.y += vec.y * this.speed * (this.delta / 1000);

    this.debugArea(rect, debugKeys.PREDICTION);



    return rect;
  }


  destroy(fromScene?: boolean): void {
    Object.keys(this.debugGraphics).forEach((key) => {
      const k = key as DebugKey;
      this.debugGraphics[k]?.destroy();
      delete this.debugGraphics[k];
    });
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
    setRegistry(this.scene, REGISTRY_KEYS.PLAYER_HP, { hp: this.health, max: 10 });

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
    this.updateHitbox();
  }



  initDebugGraphics(scene: Phaser.Scene, config: DebugConfig): void {
    // Clear any existing graphics instances if re-initializing
    Object.keys(this.debugGraphics).forEach((key) => {
      const k = key as DebugKey;
      this.debugGraphics[k]?.destroy();
      delete this.debugGraphics[k];
    });

    // Create a dedicated Graphics object for each active debug key
    (Object.keys(config) as DebugKey[]).forEach((key) => {
      if (config[key]) {
        this.debugGraphics[key] = scene.add.graphics();
      }
    });
  }

  private debugHitbox() {
    const gra = this.debugGraphics[debugKeys.HITBOX];
    if (!gra) return;
    gra.clear();
    gra.strokeRect(this.hitbox.x, this.hitbox.y, this.hitbox.width, this.hitbox.height);
  }

  private debugArea(area: Phaser.Geom.Rectangle, key: DebugKey) {
    const gra = this.debugGraphics[key];
    if (!gra) return;
    console.log(gra);
    gra.clear();
    gra.lineStyle(2, 0xff0000, 1);
    gra.strokeRect(area.x, area.y, area.width, area.height);
  }
}
