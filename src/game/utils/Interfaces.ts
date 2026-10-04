import { Orientation } from "../scenes/asset_mappings/oriantation_ani_map";


export interface Hittable {
  hitbox: Phaser.Geom.Rectangle;
  applyDamage(damage: number, onDeath: () => void): void
}

export interface Entity extends Hittable {
  performUpdate(delta: number, input?: Phaser.Math.Vector2, attackCommand?: boolean): void
}

export interface EnviromentAffectable {
  affectSpeed(speedDelta: number, specialApplication?: (originSpeed: number, current: number) => number): void
  affectHealth(healthDelta: number, specialApplication?: (health: number) => number): void,

  affectBaseSpeed(speedDelta: number, time: number, specialApplication: (originalSpeed: number) => number): void,

  teleport(x: number, y: number): void
}
