import { SCENE_KEYS } from "../../Scene_Keys";
import { HealthBar } from "../components/hud/healthBar";
import { Scene, Data, GameObjects, Scale } from 'phaser';
import { getRegistry, REGISTRY_KEYS } from "../../events/registry";
import { Marker } from "../components/hud/Marker";
import { getTextConf } from "../utils/utils";
import { setTheme } from "@tauri-apps/api/app";
import { UINav } from "../../ui_html/UI-Controller";
import { ASSET_KEYS } from "./asset_mappings/asset_maps";




export class HUD extends Scene {
  constructor() {
    super(SCENE_KEYS.HUD);
  }

  private markers: { id: string, mark: Marker }[];

  private healthBarPlayer: HealthBar;
  private healthBarBoss: HealthBar;

  exitButton;


  create() {
    this.healthBarPlayer = new HealthBar(this, 5, 15, REGISTRY_KEYS.PLAYER_HP, 0x20f032);
    let text = new GameObjects.Text(this, 0, 0, "Boss", getTextConf(this)).width;
    this.healthBarBoss = new HealthBar(this, this.scale.width - (this.scale.width / 5) - text - 10, 15, REGISTRY_KEYS.BOSS_HP, 0xf02233, "Boss");

    if (getRegistry(this, REGISTRY_KEYS.SPAWN_REAPER) == true) {
      this.notifyReaperArrival();
    }

    let objectives = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
    this.markers = [];

    if (objectives !== undefined) {
      Object.keys(objectives).forEach((key) => {
        this.markers.push({ id: key, mark: new Marker(this, objectives[key].x, objectives[key].y) });
      })
    }

    this.registry.events.on(`${Data.Events.CHANGE_DATA_KEY}${REGISTRY_KEYS.OBJECIVES}`, () => {
      let obj = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
      if (obj == undefined) return;
      let keys = Object.keys(obj);
      let toRemove = this.markers.map((mark) => mark.id).filter((id) => !keys.includes(id));
      let toAdd = keys.filter((id) => !this.markers.map((mark) => mark.id).includes(id));

      toAdd.forEach((key) => {
        this.markers.push({ id: key, mark: new Marker(this, obj[key].x, obj[key].y) });
      });



      this.markers.forEach((mark, index) => {
        if (toRemove.includes(mark.id)) {
          mark.mark.destroy();
          this.markers.splice(index, 1);
        }
      })

    });

    this.scale.on(Scale.Events.RESIZE, () => {
      //this.healthBarPlayer.setUp();

      this.healthBarBoss.setPosition(this.scale.width - this.scale.width / 5 - this.healthBarBoss.messageWidth - 5, 5);
    })

    this.exitButton = this.add.container(this.cameras.main.width - 20, this.cameras.main.height / 2).setDepth(100);

    let exitBg = this.add.circle(0, 0, 15, 0x334155).setInteractive({ useHandCursor: true });

    // Add the word "EXIT" centered inside the circle
    let exitText = this.add.text(0, 0, 'EXIT', {
      fontFamily: 'Arial',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#f9f9f9',
      align: 'center'
    }).setOrigin(0.5, 0.5); // Center the text's anchor point on (0, 0)

    this.exitButton.add([exitBg, exitText]);


    // Interactivity
    exitBg.on('pointerdown', (pointer, _x, _y, event) => {
      event.stopPropagation();

      this.input.stopPropagation();
      this.exitToMenu();
    });
    exitBg.on('pointerover', () => exitBg.setFillStyle(0x475569));
    exitBg.on('pointerout', () => exitBg.setFillStyle(0x334155));
  }


  public notifyReaperArrival() {
    // Use this.scale to get the exact center of the game canvas screen
    const screenCenterX = this.scale.width / 2;
    const screenCenterY = this.scale.height / 2;

    let tex = this.add.bitmapText(screenCenterX, screenCenterY, ASSET_KEYS.BITMAPFONT, "The reaper is after you", 16)
      .setOrigin(0.5)
      .setDepth(10)
      .setScrollFactor(0); // Crucial for UI: prevents the text from scrolling away with the world

    this.time.delayedCall(3000, () => {
      tex.destroy();
    });
  }




  notifyEnd(message?: string) {

    let desk = this.sys.game.device.os.desktop;
    let conf = getTextConf(this);

    const text = this.add.text(this.cameras.main.worldView.centerX, this.cameras.main.worldView.centerY, message ?? "Game over", conf)
      .setOrigin(0.5)
      .setDepth(5);

    const text2 = this.add.text(this.cameras.main.worldView.centerX, this.cameras.main.worldView.centerY + text.height, desk ? "Press Q to restart" : "Press anywhere on the screen to restart", conf)
      .setOrigin(0.5)
      .setDepth(5);

    if (this.sys.game.device.os.desktop) {
      this.input.keyboard.on('keydown-Q', this.restartGameloop);
    } else {
      this.input.on('pointerdown', this.restartGameloop);

    }
  }

  private restartGameloop = () => {
    this.input.off('pointerdown', this.restartGameloop);
    this.input.keyboard.off('keydown-Q', this.restartGameloop);
    let gameScene = this.scene.get(SCENE_KEYS.MAIN_SCENE);
    gameScene.scene.restart();
  }

  private exitToMenu = () => {
    this.scene.stop(SCENE_KEYS.MAIN_SCENE);
    this.registry.remove(REGISTRY_KEYS.OBJECIVES);
    this.registry.remove(REGISTRY_KEYS.BOSS_HP);
    this.registry.remove(REGISTRY_KEYS.PLAYER_HP);
    this.registry.remove(REGISTRY_KEYS.SPAWN_REAPER);
    //this.scene.start(SCENE_KEYS.PRELOAD);
    this.scene.stop();
    UINav.goToMainMenu();
  }

  update(time: number, delta: number): void {
    let gameScene = this.scene.get(SCENE_KEYS.MAIN_SCENE);
    if (!gameScene || !gameScene.scene.isActive()) {
      return;
    }

    const cam = gameScene.cameras?.main;

    if (!cam) {
      return;
    }
    this.markers.forEach((marker) => {
      marker.mark.update(cam.worldView.x, cam.worldView.y, cam.width, cam.height);

    })
  }

}
