import * as Phaser from "phaser";
import { TypedEventEmitter } from "../../events/typedEmmiter";
import { RegKey, setRegistry } from "../../events/registry";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";

type entityHpComponentConf = {
  max?: number;
  color?: number;
  width?: number;
  registryUpdateFor?: RegKey;
  text?: string;
};

const DEFAULT_HP_CONFIG = {
  max: 10,
  width: 200,
  color: 0x000000,
} as const;

export const HealthEventKeys = {
  DEATH: "death-event",
} as const;

type EntityHealthEvents = {
  [HealthEventKeys.DEATH]: null;
};

type thresholdCallback = {
  target: number;
  isPercent: boolean;
  callback: () => void;
  upWardCallback?: () => void;
  fired: boolean;
};

export class EntityHealth extends TypedEventEmitter<EntityHealthEvents> {
  private graphics: Phaser.GameObjects.Graphics;
  private _max: number;

  private callbacks: thresholdCallback[];

  public get max(): number {
    return this._max;
  }
  public set max(value: number) {
    this._max = value;
    if (this.registryUpdateKey) {
      setRegistry(this.scene, this.registryUpdateKey, {
        hp: this._current,
        max: this._max,
      });
    }

    this.setUp();
  }
  private _current: number;
  public get current(): number {
    return this._current;
  }
  public set current(value: number) {
    let prev = this._current;
    this._current = Math.min(this._max, Math.max(0, value));
    if (this.registryUpdateKey) {
      setRegistry(this.scene, this.registryUpdateKey, {
        hp: this._current,
        max: this._max,
      });
    }
    this.checkCallbacks(prev, this._current);
    if (this._current == 0) {
      this.emit(HealthEventKeys.DEATH, null);
    }
    this.setUp();
  }
  private text: Phaser.GameObjects.BitmapText;
  private width: number;

  private x: number;
  private y: number;

  private scene: Phaser.Scene;

  private registryUpdateKey?: RegKey;

  private activeHealthColor: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    conf: entityHpComponentConf,
  ) {
    super();

    const config = { ...DEFAULT_HP_CONFIG, ...conf };

    this.callbacks = [];

    this._max = config.max;
    this._current = this.max;
    this.width = config.width;

    let barCenter = x + config.width / 2;

    if (config.text) {
      this.text = new Phaser.GameObjects.BitmapText(
        scene,
        Math.round(barCenter),
        Math.round(y - 10),
        ASSET_KEYS.BITMAPFONT,
        config.text,
        8,
      ).setOrigin(0.5, 0);
    }

    this.graphics = new Phaser.GameObjects.Graphics(scene);

    this.activeHealthColor = config.color;

    this.registryUpdateKey = config.registryUpdateFor;

    if (this.registryUpdateKey) {
      setRegistry(scene, this.registryUpdateKey, {
        hp: this._current,
        max: this._max,
      });
    }

    this.x = x;
    this.y = y;

    this.scene = scene;
    this.setUp();
  }

  get name() {
    return this.text;
  }

  get bar() {
    return this.graphics;
  }

  setUp() {
    this.graphics.clear();

    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillRect(this.x, this.y, this.width, 10);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(
      this.x,
      this.y,
      (this.current / this.max) * this.width,
      10,
    );
  }

  public setBarColor(color: number) {
    this.activeHealthColor = color;
  }
  checkCallbacks(previousHP: number, newHp: number) {
    for (let cb of this.callbacks) {
      const actualValue = cb.isPercent ? this._max * cb.target : cb.target;
      if (previousHP > newHp && newHp <= actualValue && cb.fired == false) {
        cb.fired = true;
        cb.callback();
      } else if (previousHP < newHp && newHp > actualValue) {
        if (cb.upWardCallback) {
          cb.upWardCallback();
        }
        cb.fired = false;
      }
    }
  }

  public addCallback(
    target: number,
    isPercent: boolean,
    callback: () => void,
    upwardCallback?: () => void,
  ) {
    const actualValue = isPercent ? this._max * target : target;
    this.callbacks.push({
      target,
      isPercent,
      callback,
      fired: actualValue >= this._current,
      upWardCallback: upwardCallback,
    });
  }
}
