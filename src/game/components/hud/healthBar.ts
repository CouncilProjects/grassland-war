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

  private activeHealthColor: number;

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

    // 1. Center the text vertically so its middle aligns with (x, y)
    this.text.setOrigin(0, 0.5);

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

    scene.registry.events.on(`changedata-${lookKey}`, (parent, value, previousValue) => {
      this.max = value.max;
      this.current = value.hp;
      this.setUp();
    });
  }

  setPosition(x: number, y: number) {
    // 2. Keep internal x and y tracking updated when repositioning
    this.x = x;
    this.y = y;
    this.text.setPosition(x, y);
    this.graphics.setPosition(x, y);
  }

  get messageWidth() {
    return this.text.width;
  }

  setUp() {
    if (this.max == undefined || this.current == undefined) return;
    this.graphics.clear();

    const barHeight = this.text.height;
    const barWidth = Math.min(200, this.scene.scale.width / 5);

    // 3. Center the bar vertically relative to the graphics object (local y = -barHeight / 2)
    const barY = -barHeight / 2;
    const spacing = 6; // Optional: small gap between text and bar

    this.graphics.fillStyle(0xffffff, 0.5);
    this.graphics.fillRect(this.text.width + spacing, barY, barWidth, barHeight);

    this.graphics.fillStyle(this.activeHealthColor, 0.5);
    this.graphics.fillRect(
      this.text.width + spacing,
      barY,
      Math.max(0, (this.current / this.max)) * barWidth,
      barHeight
    );
  }
}
