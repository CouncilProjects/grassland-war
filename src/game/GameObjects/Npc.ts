import * as Phaser from "phaser";
import { NPC_ORIENTED, Orientation } from "../scenes/asset_mappings/oriantation_ani_map";
import { EnviromentAffectable } from "../utils/Interfaces";
import { vecToOrientation } from "../utils/utils";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { CONFIG } from "../config";




export class Npc extends Phaser.GameObjects.Container implements EnviromentAffectable {


  private speed: number;
  private currentFrameSpeed: number;

  private health: number;
  private oriantation: Orientation;

  private attackCD: number;
  private damagePlayer: boolean;

  private direction: Phaser.Math.Vector2;

  private init: boolean;


  #target: Phaser.Types.Math.Vector2Like;

  declare body: Phaser.Physics.Arcade.Body;

  #npcSprite: Phaser.GameObjects.Sprite;
  #explodingSprite: Phaser.GameObjects.Sprite;




  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y);
    this.speed = CONFIG.CHASER_NPC_SPEED;
    this.currentFrameSpeed = this.speed;
    this.health = CONFIG.CHASER_NPC_HEALTH;
    this.oriantation = "BOTTOM";

    this.#npcSprite = scene.add.sprite(0, 0, texture);
    this.#explodingSprite = scene.add.sprite(0, 0, ASSET_KEYS.EXPLOSION);
    this.#explodingSprite.setDepth(CONFIG.DEPTH_ATTACK);
    this.#explodingSprite.visible = false;
    this.#explodingSprite.scale = 1.5;
    this.#npcSprite.play(NPC_ORIENTED["BOTTOM"].walk);
    this.direction = new Phaser.Math.Vector2(0, 0);
    this.depth = CONFIG.DEPTH_NPC;
    this.attackCD = 0;
    this.damagePlayer = false;
    this.init = false;





    //NOTE: scene.add.existing(this); is not needed when working with phaser groups, if used standalone then it needs to be manually called
    scene.physics.add.existing(this);

    this.add([this.#npcSprite, this.#explodingSprite]);
    this.body?.setSize(16, 16);

    //NOTE: the sprite, starts of 0,0 of the container, same for the physics body.
    // because sprites has itself and origin of 0.5 it means that the sprite point 12,12 is on top of 0,0 of the container.
    // so the top left corner of the physics body is at 12,12 of the sprite, in a 24x24 frame, the 16x16 sprite has 4px space from the left and 8px from the top. 
    // So we need to place the body top left, to 4,8 so offsetX =  4-12, offsetY = 8-12
    this.body?.setOffset(-8, -4);

    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    });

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
    this.affectBaseSpeed(0, 3000, (og) => 40);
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

  canDamage() {
    return this.damagePlayer;
  }

  didDamage() {
    this.damagePlayer = false;
  }

  didAttack() {
    const damagephase = (_ani, frame: Phaser.Animations.AnimationFrame) => {
      if (frame.index == 3) {
        this.damagePlayer = true;
      }
    }
    this.attackCD = CONFIG.CHASER_NPC_ATTACK_CD;
    this.#explodingSprite.visible = true;
    this.#explodingSprite.play(ANIMATION_KEYS.NPC.ATTACK);
    this.body?.setOffset(-12, -8);

    this.body?.setSize(24, 24);
    this.#explodingSprite.on(Phaser.Animations.Events.ANIMATION_UPDATE, damagephase)
    this.#explodingSprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.#explodingSprite.visible = false;
      this.body?.setSize(16, 16);
      this.body?.setOffset(-8, -4);
      this.damagePlayer = false;
      this.#explodingSprite.off(Phaser.Animations.Events.ANIMATION_UPDATE, damagephase);
    })
  }

  update(time: number, delta: number): void {
    if (!this.init) return;
    this.attackCD = Math.max(0, this.attackCD - delta);
    this.findDirection();
    this.setOriantation();
    this.handleAnimation();

    if (this.attackCD == 0 && Phaser.Math.Distance.BetweenPoints(this, this.#target) > 16) {
      this.scene.physics.moveToObject(this, this.#target, this.currentFrameSpeed);
    } else {
      this.body?.stop();
    }

    this.currentFrameSpeed = this.speed;
  }




  private handleAnimation() {
    const set = NPC_ORIENTED[this.oriantation];

    this.#npcSprite.play(set.walk, true);
    this.#npcSprite.flipX = set.flipX;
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
    if (specialApplication) {
      this.currentFrameSpeed = specialApplication(this.speed, this.currentFrameSpeed);
    } else {
      this.currentFrameSpeed += speedDelta;
    }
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
