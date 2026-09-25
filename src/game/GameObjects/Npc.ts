import * as Phaser from "phaser";
import { NPC_ORIENTED, Orientation } from "../scenes/asset_mappings/oriantation_ani_map";
import { Entity, EnviromentAffectable } from "./Interfaces";
import { vecToOrientation } from "./utils";




export class Npc extends Phaser.Physics.Arcade.Sprite implements Entity, EnviromentAffectable {

  public hitbox: Phaser.Geom.Rectangle;

  private speed: number;
  private health: number;
  private oriantation: Orientation;
  private debugGraphics: Phaser.GameObjects.Graphics;

  private attackCD: number;

  private direction: Phaser.Math.Vector2;

  public debug: boolean;

  #target: Phaser.Types.Math.Vector2Like;


  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, target: Phaser.Types.Math.Vector2Like) {
    super(scene, x, y, texture);
    this.speed = 30;
    this.health = 1;
    this.oriantation = "BOTTOM";
    this.play(NPC_ORIENTED["BOTTOM"].walk);
    this.#target = target;
    this.direction = new Phaser.Math.Vector2(0, 0);
    this.depth = 1;
    this.attackCD = 0;
    this.debugGraphics = scene.add.graphics({ lineStyle: { alpha: 1, width: 2, color: 0x0000ff } })
    this.updateHitbox();

    this.body?.setSize(16, 16);
    this.body?.setOffset(4, 8);


    console.log("TARGET GOTTEN:" + this.#target.x + " " + this.#target.y);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.scene.physics.moveToObject(this, this.#target, this.speed);

  }

  destroy(fromScene?: boolean): void {
    if (this.debugGraphics) {
      this.debugGraphics.destroy();
    }
    super.destroy();
  }

  set target(tar: Phaser.Types.Math.Vector2Like) {
    this.#target = tar;
  }

  canAttack() {
    return this.attackCD == 0;
  }

  didAttack() {
    this.attackCD = 2000;
  }

  protected preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.attackCD = Math.max(0, this.attackCD - delta);
    this.findDirection();
    this.setOriantation();
    this.handleAnimation();

    if (Phaser.Math.Distance.BetweenPoints(this, this.#target) > 16) {
      this.scene.physics.moveToObject(this, this.#target, this.speed);
    } else {
      this.body?.stop();
    }
  }


  performUpdate(delta: number, input?: Phaser.Math.Vector2, attackCommand?: boolean): void {
    this.findDirection();
    this.attackCD = Math.max(0, this.attackCD - delta);
    this.setOriantation();
    this.handleAnimation();
    this.performMovement(delta);

    if (this.debug) {
      this.debugGraphics.clear();
      this.debugGraphics.strokeRect(this.hitbox.x, this.hitbox.y, this.hitbox.width, this.hitbox.height);
    }
  }

  private handleAnimation() {
    const set = NPC_ORIENTED[this.oriantation];
    console.log(set);

    this.play(set.walk, true);
    this.flipX = set.flipX;
  }

  private findDirection() {
    let vel = this.body?.velocity;
    console.log("VELOCITY2: " + vel?.x + " " + vel?.y);
    let diffx = vel?.x ?? 0;
    let diffy = vel?.y ?? 0;


    //NOTE: this is to remove jitter in subpixel movements, also knows as 'deadzone'
    if (Math.abs(diffx) < 0.9) {
      diffx = 0;
    }

    if (Math.abs(diffy) < 0.9) {
      diffy = 0;
    }

    this.direction.set(diffx > 0 ? 1 : diffx < 0 ? -1 : 0, diffy > 0 ? 1 : diffy < 0 ? -1 : 0).normalize();
  }

  private setOriantation() {
    this.oriantation = vecToOrientation(this.direction, this.oriantation);
  }

  private performMovement(delta: number) {
    this.x = this.x + this.direction.x * this.speed * (delta / 1000);
    this.y = this.y + this.direction.y * this.speed * (delta / 1000);
    this.updateHitbox();
  }

  private updateHitbox() {
    //NOTE: 24x24 frame, with 16x16 icon with 0px spacing from the bottom and ~4 spacing from the top.
    //that gives, 24-16 = 8, 8/2 = 4 so the top-left corner needs to move by 4, and the Y by an addition 4 for the top space.
    let rect = Phaser.Geom.Rectangle.Clone(this.getBounds());
    rect.width = 16;
    rect.height = 16;
    rect.x += 4;
    rect.y += 8;
    this.hitbox = rect;
  }

  applyDamage(damage: number, onDeath: () => void): void {
    this.health -= damage;
    if (this.health <= 0) {
      this.destroy();
      onDeath();
    }
  }


  baseSpeedAffliction: Phaser.Time.TimerEvent;

  affectHealth(healthDelta: number, specialApplication?: (health: number) => number): void {

  }

  affectSpeed(speedDelta: number, specialApplication?: (originSpeed: number, current: number) => number): void {

  }

  teleport(x: number, y: number): void {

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
}
