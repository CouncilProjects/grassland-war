import * as Phaser from "phaser";
import { EntityOrientedActions, Orientation } from "../scenes/asset_mappings/oriantation_ani_map";
import { vecToOrientation } from "../utils/utils";


export enum EntityState {
  IDLE,
  ATTACK,
  WALK
}


export class DirectionalMovement {
  #oriantation: Orientation;
  #controlledSprite: Phaser.GameObjects.Sprite;
  #animationMap: Record<Orientation, EntityOrientedActions>;
  #direction: Phaser.Math.Vector2;
  #parentVelocity: Phaser.Math.Vector2;
  #state: EntityState;

  constructor(sprite: Phaser.GameObjects.Sprite, animap: Record<Orientation, EntityOrientedActions>) {
    this.#controlledSprite = sprite;
    this.#animationMap = animap;
    this.#oriantation = "BOTTOM";
    this.#direction = new Phaser.Math.Vector2(0, 0);
    this.#parentVelocity = new Phaser.Math.Vector2(0, 0);
    this.#state = EntityState.IDLE;
  }




  private handleAnimation() {
    const set = this.#animationMap[this.#oriantation];
    if (this.#state == EntityState.WALK)
      this.#controlledSprite.play(set.walk, true);
    else if (this.#state == EntityState.IDLE)
      this.#controlledSprite.play(set.idle, true);
    else if (this.#state == EntityState.ATTACK) {
      this.#controlledSprite.play(set.attack, true);

    }


    this.#controlledSprite.flipX = set.flipX;
  }

  private findDirection() {
    let vel = this.#parentVelocity;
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

  public performUpdate(vel: Phaser.Math.Vector2, parentState: EntityState, lock?: boolean, print?: boolean) {
    if (lock) return;
    this.#parentVelocity = vel;
    if (print) {
      console.log(vel);
      console.log(parentState);

    }
    this.#state = parentState;
    this.findDirection();
    this.setOriantation();
    this.handleAnimation();
  }

  private setOriantation() {
    this.#oriantation = vecToOrientation(this.#direction, this.#oriantation);
  }

  public get oriantation() {
    return this.#oriantation;
  }

  public get direction() {
    return this.#direction;
  }
}
