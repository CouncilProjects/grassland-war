import * as Phaser from "phaser";
import { NPC_ORIENTED, Orientation } from "../scenes/asset_mappings/oriantation_ani_map";
import { EnviromentAffectable } from "../utils/Interfaces";
import { vecToOrientation } from "../utils/utils";




export class Npc extends Phaser.Physics.Arcade.Sprite implements EnviromentAffectable {


  private speed: number;
  private health: number;
  private oriantation: Orientation;

  private attackCD: number;

  private direction: Phaser.Math.Vector2;

  private init: boolean;


  #target: Phaser.Types.Math.Vector2Like;

  declare body: Phaser.Physics.Arcade.Body;


  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.speed = 30;
    this.health = 1;
    this.oriantation = "BOTTOM";
    this.play(NPC_ORIENTED["BOTTOM"].walk);
    this.direction = new Phaser.Math.Vector2(0, 0);
    this.depth = 1;
    this.attackCD = 0;
    this.init = false;

    console.log("created new");




    // automatically added to the scene via group scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body?.setSize(16, 16);
    this.body?.setOffset(4, 8);
  }

  public activate(x: number, y: number, target: Phaser.Types.Math.Vector2Like) {
    this.x = x;
    this.y = y;
    this.body.reset(x, y);
    this.active = true;
    this.visible = true;
    this.body.enable = true;
    this.#target = target;
    this.health = 1;
    this.attackCD = 0;
    this.init = true;
  }

  public deactivate() {
    this.body.enable = false;
    this.visible = false;
    this.active = false;
    this.init = false;
  }

  destroy(fromScene?: boolean): void {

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
    if (!this.init) return;
    super.preUpdate(time, delta);
    this.attackCD = Math.max(0, this.attackCD - delta);
    this.findDirection();
    this.setOriantation();
    this.handleAnimation();

    if (this.attackCD == 0 && Phaser.Math.Distance.BetweenPoints(this, this.#target) > 16) {
      this.scene.physics.moveToObject(this, this.#target, this.speed);
    } else {
      this.body?.stop();
    }
  }




  private handleAnimation() {
    const set = NPC_ORIENTED[this.oriantation];

    this.play(set.walk, true);
    this.flipX = set.flipX;
  }

  private findDirection() {
    let vel = this.body?.velocity;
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
