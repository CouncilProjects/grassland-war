import * as Phaser from "phaser";
import { getRegistry, RegKey } from "../../../events/registry";
import { getTextConf } from "../../utils/utils.ts";






export class HealthBar {
  private graphics: Phaser.GameObjects.Graphics;
  private max: number;
  private current: number;
  private text: Phaser.GameObjects.Text;

  private x: number;
  private y: number;
  private scene: Phaser.Scene;

  private activeHealthColor: number

  constructor(scene: Phaser.Scene, x: number, y: number, lookKey: RegKey, color: number, message?: string) {
    let MODERN_HUD_TEXT_CONFIG = getTextConf(scene);
    this.scene = scene;

    let entityInfo = getRegistry(scene, lookKey);
    this.graphics = new Phaser.GameObjects.Graphics(scene);
    this.graphics.x = x;
    this.graphics.y = y;

    this.activeHealthColor = color;

    this.x = x;
    this.y = y;

    this.text = new Phaser.GameObjects.Text(scene, x, y, message || "HP", MODERN_HUD_TEXT_CONFIG);



    if (entityInfo == undefined) {
      scene.registry.events.on('setdata', (parent, key, value) => {
        if (key == lookKey) {
          this.max = value.max;
          this.current = value.hp;
          this.scene.add.existing(this.text);
          this.scene.add.existing(this.graphics);
          this.setUp();

        }
      });
    } else {
      this.max = entityInfo.max;
      this.current = entityInfo.hp;
      this.scene.add.existing(this.text);
      this.scene.add.existing(this.graphics);
      this.setUp();

    }

    // https://docs.phaser.io/api-documentation/event/data-events#change_data
    scene.registry.events.on(`changedata-${lookKey}`, (parent, value, previousValue) => {

      this.max = value.max;
      this.current = value.hp;
      this.setUp();
    })


  }

  setPosition(x: number, y: number) {

    console.log(this.x, this.y, x, y);
    console.log(this.graphics.x, this.graphics.y);
    this.text.setPosition(x, y);
    this.graphics.setPosition(x, y);
  }

  get messageWidth() {
    return this.text.width;
  }

  setUp() {
    if (this.max == undefined || this.current == undefined) return;
    this.graphics.clear();



    this.graphics.fillStyle(0xffffff, 0.5);
    this.graphics.fillRect(this.text.width, this.y, Math.min(200, this.scene.scale.width / 5), this.text.height);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(this.text.width, this.y, Math.max(0, (this.current / this.max)) * Math.min(200, this.scene.scale.width / 5), this.text.height);

  }
}
