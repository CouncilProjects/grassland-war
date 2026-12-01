import * as Phaser from "phaser";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { EnviromentAffectable } from "../utils/Interfaces";
import { globalEvent, GLOBAL_EVENTS } from "../../events/globalEvents";

enum BuffType {
  HEAL,
  FREEZE,
  SPEED,
  LIGHTING,
}

export class MapBuff extends Phaser.Physics.Arcade.Sprite {
  private effect: (a: EnviromentAffectable) => void;

  private uses: number;

  buffType: keyof typeof BuffType;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    uses: number,
    btype: keyof typeof BuffType,
    effect: (a: EnviromentAffectable) => void,
    text: string,
  ) {
    super(scene, x, y, text);
    this.play(text);
    this.effect = effect;
    this.uses = uses;
    this.buffType = btype;
    scene.add.existing(this);
    scene.physics.add.existing(this);
  }

  applyEffect(a: EnviromentAffectable[]) {
    if (this.uses > 0) {
      for (let entity of a) {
        this.effect(entity);
      }
      this.uses--;
    }

    if (this.uses <= 0) {
      this.destroy();
    }
  }
}

export function makeHealBuff(scene: Phaser.Scene, x: number, y: number) {
  return new MapBuff(
    scene,
    x,
    y,
    1,
    "HEAL",
    (a) => {
      a.affectHealth(0, (currHp) => currHp + 2);
    },
    ANIMATION_KEYS.BUFF.HEAL,
  );
}

export function makeSpeedBuff(scene: Phaser.Scene, x: number, y: number) {
  return new MapBuff(
    scene,
    x,
    y,
    1,
    "SPEED",
    (a) => {
      console.log("called");
      a.affectBaseSpeed(0, 5000, (og) => og * 2);
    },
    ANIMATION_KEYS.BUFF.SPEEDUP,
  );
}

export function makeFreezeBuff(scene: Phaser.Scene, x: number, y: number) {
  return new MapBuff(
    scene,
    x,
    y,
    1,
    "FREEZE",
    (a) => {
      a.affectBaseSpeed(0, 5000, (og) => 0);
    },
    ANIMATION_KEYS.BUFF.FREEZE,
  );
}

export function makeLightningBuff(scene: Phaser.Scene, x: number, y: number) {
  return new MapBuff(
    scene,
    x,
    y,
    1,
    "LIGHTING",
    (a) => {
      globalEvent.emit(GLOBAL_EVENTS.LIGHTNING_STRIKE, {
        x: x,
        y: y,
      });
    },
    ANIMATION_KEYS.BUFF.LIGHTING,
  );
}

const allArray = [
  makeHealBuff,
  makeFreezeBuff,
  makeSpeedBuff,
  makeLightningBuff,
];

export function randomBuff(scene: Phaser.Scene, x: number, y: number) {
  let index = Phaser.Math.Between(0, allArray.length - 1);
  return allArray[index](scene, x, y);
}
