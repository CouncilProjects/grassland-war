import * as Phaser from "phaser";
import { MODERN_HUD_TEXT_CONFIG, } from "../utils";
import { getRegistry, REGISTRY_KEYS, RegKey } from "../../../events/registry";

export class HealthBar {
  private graphics: Phaser.GameObjects.Graphics;
  private max: number;
  private current: number;
  private text: Phaser.GameObjects.Text;

  private x: number;
  private y: number;

  private activeHealthColor: number

  constructor(scene: Phaser.Scene, x: number, y: number, lookKey: RegKey, color: number) {
    let entityInfo = getRegistry(scene, lookKey);

    this.max = entityInfo.max;
    this.current = entityInfo.hp;

    this.graphics = new Phaser.GameObjects.Graphics(scene);

    this.activeHealthColor = color;

    this.x = x;
    this.y = y;

    this.text = new Phaser.GameObjects.Text(scene, x, y, "HP", MODERN_HUD_TEXT_CONFIG);

    scene.add.existing(this.text);
    scene.add.existing(this.graphics);



    // https://docs.phaser.io/api-documentation/event/data-events#change_data
    scene.registry.events.on(`changedata-${lookKey}`, (parent, value, previousValue) => {
      let difference = this.current - value.hp;
      this.max = value.max;
      this.current = value.hp;
      this.setUp(difference);
    })

    this.setUp(0);
  }

  setUp(difference: number) {
    this.graphics.clear();

    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillRect(this.text.x + this.text.width, this.y, 200, this.text.height);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(this.text.x + this.text.width, this.y, (this.current / this.max) * 200, this.text.height);

  }
}
