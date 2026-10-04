
import * as Phaser from 'phaser';


type entityHpBarConfig = {
  max: number, color: number, width: number
}

export class EntityHealthBar {
  private graphics: Phaser.GameObjects.Graphics;
  private max: number;
  private current: number;
  private text: Phaser.GameObjects.Text;
  private width: number;

  private x: number;
  private y: number;

  private activeHealthColor: number

  constructor(scene: Phaser.Scene, x: number, y: number, config: entityHpBarConfig = { max: 10, width: 200, color: 0x000000 }) {


    this.max = config.max;
    this.current = this.max;
    this.width = config.width;

    this.graphics = new Phaser.GameObjects.Graphics(scene);

    this.activeHealthColor = config.color;

    this.x = x;
    this.y = y;
    this.setUp();
  }

  get name() {
    return this.text;
  }

  get bar() {
    return this.graphics;
  }

  public newCurrent(curr: number) {
    this.current = Math.max(0, curr);
    this.setUp();
  }

  public newMax(max: number) {
    this.max = max;
    this.setUp();
  }

  setUp() {
    this.graphics.clear();

    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillRect(this.x, this.y, this.width, 10);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(this.x, this.y, (this.current / this.max) * this.width, 10);

  }
}
