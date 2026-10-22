import * as Phaser from "phaser";
import { CONFIG } from "../config";
import { orientationToVec } from "../utils/utils";
import { Orientation } from "../scenes/asset_mappings/oriantation_ani_map";

type attackParams = {
  sourceW: number,
  sourceH: number,
  x?: number,
  y?: number,
  rotation?: number,
  offsetX?: number,
  offsetY?: number,
  attackW?: number,
  attackH?: number,
  telegraph?: { color: number, timer?: { delay?: number, timercolor: number } },
  autoApplyAfter?: { delay: number, animation: string, enabeCollisionAtFrame?: number }
}

export class AttackManager {
  #attackSprite: Phaser.Physics.Arcade.Sprite;
  #telegraphing: Phaser.GameObjects.Graphics;
  #instance: number;
  #attackCooldown: number;
  #scene: Phaser.Scene;
  #autoApplyTimer: Phaser.Time.TimerEvent | null = null; // Track pending auto-apply timer

  #timeArc: Phaser.GameObjects.Arc;


  private frameIndex: number;

  constructor(scene: Phaser.Scene, texture: string) {
    // Automatically creates the sprite, adds it to the scene and physics world
    this.#attackSprite = new Phaser.Physics.Arcade.Sprite(scene, 0, 0, texture);

    this.#telegraphing = new Phaser.GameObjects.Graphics(scene, { lineStyle: { alpha: 1, color: 0x000000, width: 2 }, x: 0, y: 0 });
    this.#timeArc = new Phaser.GameObjects.Arc(scene, 0, 0, 10, 0, 360);
    this.#attackSprite.setDepth(CONFIG.DEPTH_ATTACK);
    scene.add.existing(this.#attackSprite);
    scene.add.existing(this.#telegraphing);
    scene.physics.add.existing(this.#attackSprite);
    this.disableBody();
    this.hideSprite();

    this.frameIndex = 0;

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
    let targetAngle = Math.atan2(inp.y, inp.x);

    // Since your art points to the bottom-right (45 degrees / PI / 4 radians),
    // subtract that offset so the sprite aligns properly:
    let artOffset = Math.PI / 4; // 45 degrees in radians


    if (params.rotation) {
      this.#attackSprite.setRotation(params.rotation);
    }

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


    // Handle telegraphing
    if (params.telegraph) {
      console.log(params);
      this.telegraphAttack(params.telegraph.color || 0x000000);
      if (params.telegraph.timer) {
        const autoDelay = params.autoApplyAfter?.delay;
        const teleDelay = params.telegraph?.timer?.delay;

        // 1. If both exist, take the min. Otherwise, fallback to whichever one exists (or undefined if both are missing).
        const effectiveDelay =
          (autoDelay !== undefined && teleDelay !== undefined)
            ? Math.min(autoDelay, teleDelay)
            : (autoDelay ?? teleDelay);

        this.placeTimer(effectiveDelay, params.telegraph.timer.timercolor);
      }
    }

    // Handle auto-activation with tracked timer reference
    if (params.autoApplyAfter != undefined) {
      this.#autoApplyTimer = this.#scene.time.delayedCall(params.autoApplyAfter.delay, () => {
        this.showSprite();
        this.frameIndex = params.autoApplyAfter?.enabeCollisionAtFrame || 1;
        this.clearTelegraph();
        this.#attackSprite.play(params.autoApplyAfter.animation);
        this.#attackSprite.on('animationupdate', this.attackAnimation);
        this.#attackSprite.once('animationcomplete', () => {
          //this.events.emit(PLAYER_EVENTS.DEACTIVATE_DAMAGE, null);
          this.hideSprite();
          this.#attackSprite.off('animationupdate', this.attackAnimation);
        });
      });
    }
  }

  public placeTimer(duration: number, color: number = 0xffffff) {
    // Clear any existing timer arc first
    if (this.#timeArc) {
      this.#timeArc.destroy();
      this.#timeArc = null;
    }

    // Position it in the center of the attack area / sprite
    const centerX = this.#attackSprite.x;
    const centerY = this.#attackSprite.y;

    // Choose a radius relative to the sprite size (e.g., 40% of the smaller side, minimum 15px)
    const radius = Math.max(15, Math.min(this.#attackSprite.displayWidth, this.#attackSprite.displayHeight) * 0.1);

    // Create the arc starting at -90 degrees (top / 12 o'clock) with 0 initial span
    this.#timeArc = this.#scene.add.arc(centerX, centerY, radius, -90, -90, false, color, 0.7);
    this.#timeArc.setDepth(CONFIG.DEPTH_ATTACK + 1); // Render above the telegraph graphics

    // Animate the endAngle to fill the circle completely clockwise (-90 + 360 = 270)
    this.#scene.tweens.add({
      targets: this.#timeArc,
      endAngle: 270,
      duration: duration,
      ease: 'Linear',
      onComplete: () => {
        if (this.#timeArc) {
          this.#timeArc.destroy();
          this.#timeArc = null;
        }
      }
    });
  }

  attackAnimation = (anim: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    console.log(frame.index);
    if (frame.index == this.frameIndex) {
      this.enableBody();
    }
  }

  /** Plays an animation on the attack sprite. */
  public playAnimation(key: string, ignoreIfPlaying: boolean = false): this {
    this.#attackSprite.anims.play(key, ignoreIfPlaying);
    return this;
  }

  /** Stops the current animation at a specific frame index. */
  public stopAtFrame(frame: number): this {

    // 1. Stop active animations so they don't override your frame selection
    if (this.#attackSprite.anims.isPlaying) {
      this.#attackSprite.anims.stop();
    }

    // 2. Ensure the sprite is visible so you can actually see it
    this.showSprite();

    // 3. Now set the static frame safely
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
    this.clearTelegraph();
    this.hideSprite();
    if (this.#timeArc) {
      this.#timeArc.visible = false;

    }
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
