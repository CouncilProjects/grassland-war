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

  constructor(scene: Phaser.Scene, x: number, y: number, lookKey: RegKey, color: number) {
    let MODERN_HUD_TEXT_CONFIG = getTextConf(scene);
    this.scene = scene;

    let entityInfo = getRegistry(scene, lookKey);
    this.graphics = new Phaser.GameObjects.Graphics(scene);

    this.activeHealthColor = color;

    this.x = x;
    this.y = y;

    this.text = new Phaser.GameObjects.Text(scene, x, y, "HP", MODERN_HUD_TEXT_CONFIG);



    if (entityInfo == undefined) {
      scene.registry.events.on('setdata', (parent, key, value) => {
        if (key == lookKey) {
          this.max = value.max;
          this.current = value.hp;
          this.scene.add.existing(this.text);
          this.scene.add.existing(this.graphics);
          this.setUp(this.max - this.current);

        }
      });
    } else {
      this.max = entityInfo.max;
      this.current = entityInfo.hp;
      this.scene.add.existing(this.text);
      this.scene.add.existing(this.graphics);
      this.setUp(this.max - this.current);

    }








    // https://docs.phaser.io/api-documentation/event/data-events#change_data
    scene.registry.events.on(`changedata-${lookKey}`, (parent, value, previousValue) => {

      let difference = this.current - value.hp;
      this.max = value.max;
      this.current = value.hp;
      this.setUp(difference);
    })

  }

  setUp(difference: number) {
    this.graphics.clear();

    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillRect(this.text.x + this.text.width, this.y, this.scene.scale.width / 5, this.text.height);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(this.text.x + this.text.width, this.y, (this.current / this.max) * this.scene.scale.width / 5, this.text.height);

  }
}
