import * as Phaser from "phaser";
import { CONFIG } from "../config";
import { orientationToVec } from "../utils/utils";
import { Orientation } from "../scenes/asset_mappings/oriantation_ani_map";

type attackParams = {
  sourceW: number,
  sourceH: number,
  x?: number,
  y?: number,
  offsetX?: number,
  offsetY?: number,
  attackW?: number,
  attackH?: number,
  telegraph?: boolean,
  telegraphColor?: number,
  autoApplyAfter?: number
}

export class AttackManager {
  #attackSprite: Phaser.Physics.Arcade.Sprite;
  #telegraphing: Phaser.GameObjects.Graphics;
  #instance: number;
  #attackCooldown: number;
  #scene: Phaser.Scene;
  #autoApplyTimer: Phaser.Time.TimerEvent | null = null; // Track pending auto-apply timer

  constructor(scene: Phaser.Scene, texture: string) {
    // Automatically creates the sprite, adds it to the scene and physics world
    this.#attackSprite = new Phaser.Physics.Arcade.Sprite(scene, 0, 0, texture);

    this.#telegraphing = new Phaser.GameObjects.Graphics(scene, { lineStyle: { alpha: 1, color: 0x000000, width: 2 }, x: 0, y: 0 });
    this.#attackSprite.setDepth(CONFIG.DEPTH_ATTACK);
    scene.add.existing(this.#attackSprite);
    scene.add.existing(this.#telegraphing);
    scene.physics.add.existing(this.#attackSprite);
    this.#attackSprite.disableBody(true, true);

    this.#attackCooldown = 0;
    this.#scene = scene;
  }

  public timePassed(delta: number) {
    this.#attackCooldown = Math.max(0, this.#attackCooldown - delta);
  }

  get attackAvailable() {
    return this.#attackCooldown == 0;
  }

  // --- Getters and Setters ---

  public get attackSprite(): Phaser.Physics.Arcade.Sprite {
    return this.#attackSprite;
  }

  public set attackSprite(sprite: Phaser.Physics.Arcade.Sprite) {
    this.#attackSprite = sprite;
  }

  /** Returns the arcade body attached to the sprite */
  public get attackArea(): Phaser.Physics.Arcade.Body {
    return this.#attackSprite.body as Phaser.Physics.Arcade.Body;
  }

  public telegraphAttack(color: number) {
    this.#telegraphing.clear();
    this.#telegraphing.fillStyle(color, 1.0);
    // Telegraph dimensions and position precisely match the sprite/attack area bounds
    this.#telegraphing.fillRect(
      this.#attackSprite.x - (this.#attackSprite.displayWidth * this.#attackSprite.originX),
      this.#attackSprite.y - (this.#attackSprite.displayHeight * this.#attackSprite.originY),
      this.#attackSprite.displayWidth,
      this.#attackSprite.displayHeight
    );
  }

  public clearTelegraph() {
    this.#telegraphing.clear();
  }

  // --- Utility Methods --- 

  public positionAttack(bounds: Phaser.Geom.Rectangle, orientation: Orientation, params: attackParams) {
    // Clear any previous lingering auto-apply timer before starting a new attack positioning
    if (this.#autoApplyTimer) {
      this.#autoApplyTimer.remove(false);
      this.#autoApplyTimer = null;
    }

    const deathZone = Phaser.Geom.Rectangle.Clone(bounds);

    let inp = orientationToVec(orientation);
    deathZone.x += (inp.x * params.sourceW);
    deathZone.y += (inp.y * params.sourceH);

    // Calculate base position (supports explicit x/y overrides or defaults to bounds center)
    let targetX = (params.x !== undefined) ? params.x : deathZone.centerX;
    let targetY = (params.y !== undefined) ? params.y : deathZone.centerY;

    // Apply offsets
    targetX += (params.offsetX || 0);
    targetY += (params.offsetY || 0);

    this.#attackSprite.x = targetX;
    this.#attackSprite.y = targetY;

    // Set dimensions
    const finalWidth = params.attackW || this.#attackSprite.width;
    const finalHeight = params.attackH || this.#attackSprite.height;

    this.#attackSprite.setDisplaySize(finalWidth, finalHeight);
    //this.#attackSprite.body?.setSize(finalWidth, finalHeight);

    console.log(finalWidth, finalHeight);

    // Handle telegraphing
    if (params.telegraph) {
      this.telegraphAttack(params.telegraphColor || 0x000000);
    }

    // Handle auto-activation with tracked timer reference
    if (params.autoApplyAfter) {
      this.#autoApplyTimer = this.#scene.time.delayedCall(params.autoApplyAfter, () => {
        this.showSprite();
        this.enableBody();
        this.#autoApplyTimer = null;
      });
    }
  }

  /** Plays an animation on the attack sprite. */
  public playAnimation(key: string, ignoreIfPlaying: boolean = false): this {
    this.#attackSprite.anims.play(key, ignoreIfPlaying);
    return this;
  }

  /** Stops the current animation at a specific frame index. */
  public stopAtFrame(frame: number): this {
    this.#attackSprite.anims.stop();
    this.#attackSprite.setFrame(frame);
    return this;
  }

  /** Disables the physics body, clears telegraphs, and cancels pending timers. */
  public disableBody(placeCD?: number): this {
    this.attackArea.setEnable(false);
    this.clearTelegraph();

    if (this.#autoApplyTimer) {
      this.#autoApplyTimer.remove(false);
      this.#autoApplyTimer = null;
    }

    if (placeCD) {
      this.#attackCooldown = placeCD;
    }
    return this;
  }

  /** Fully cancels an active or telegraphing attack (ideal for stuns/deaths). */
  public cancelAttack(placeCD?: number): this {
    this.hideSprite();
    this.disableBody(placeCD);
    return this;
  }

  /** Enables the physics body and updates the damage instance timestamp. */
  public enableBody(): this {
    this.attackArea.setEnable(true);
    this.#instance = Date.now();
    return this;
  }

  /** Hides the sprite. */
  public hideSprite(): this {
    this.#attackSprite.setVisible(false);
    return this;
  }

  /** Shows the sprite. */
  public showSprite(): this {
    this.#telegraphing.clear();
    this.#attackSprite.setVisible(true);
    return this;
  }

  public get damageInstance(): number {
    return this.#instance;
  }
}
