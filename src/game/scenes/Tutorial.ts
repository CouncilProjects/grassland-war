import { Scene, GameObjects, Math as PhaserMath } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";
import { ASSET_KEYS, TILEMAP_ASSET_KEYS } from "./asset_mappings/asset_maps";
import { getTextConf } from "../utils/utils";
import { Player } from "../GameObjects/Player";
import { InputManager } from "../components/InputManager";
import { makeGravel, makeLava, MapElement } from "../GameObjects/MapElement";
import { Npc } from "../GameObjects/Npc";
import {
  makeFreezeBuff,
  makeHealBuff,
  makeLightningBuff,
  makeSpeedBuff,
} from "../GameObjects/MapBuff";
import { showUImenu, UINav } from "../../ui_html/UI-Controller";
import { Tower } from "../GameObjects/Tower";
import { BossGate } from "../GameObjects/BossGate";
import { REGISTRY_KEYS } from "../../events/registry";

export class TutorialScene extends Scene {
  constructor() {
    super({ key: SCENE_KEYS.TUTORIAL });
  }

  stage: number;

  player: Player;

  currentStage: number;
  maxStages: number;
  stageObjectsGroup: GameObjects.Group;
  tutorialText: GameObjects.Text;
  tutorialEnemy: Npc;

  testPlayer: Player;

  create() {
    let map = this.make.tilemap({
      key: TILEMAP_ASSET_KEYS.TILEMAP,
      height: 16,
      width: 16,
    });
    let tileset = map.addTilesetImage("base", TILEMAP_ASSET_KEYS.TILESET);
    let layerbg = map.createLayer(TILEMAP_ASSET_KEYS.LAYER1, tileset, 0, 0);
    let layerfore = map.createLayer(TILEMAP_ASSET_KEYS.LAYER2, tileset, 0, 0);

    if (!this.sound.isPlaying(ASSET_KEYS.MENU_MUSIC)) {
      this.sound.stopAll();
      try {
        this.sound.play(ASSET_KEYS.MENU_MUSIC, { loop: true, volume: 0.5 });
      } catch (e) {
        console.warn("Menu music playback failed:", e);
      }
    }

    const config = getTextConf(this);
    config.wordWrap = { width: this.cameras.main.width - 100 };
    //this.add.text(this.cameras.main.centerX, this.cameras.main.height * 0.1, "Hello", config).setOrigin(0.5, 0);
    this.tutorialText = this.add
      .text(
        this.cameras.main.centerX,
        this.cameras.main.height * 0.05,
        "",
        config,
      )
      .setDepth(3)
      .setOrigin(0.5, 0);

    // Stage Management
    this.currentStage = 1;
    this.maxStages = 8;

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    // Device detection for input configuration
    const isDesk = this.sys.game.device.os.desktop;

    // Initialize Player and Input Manager using existing classes
    this.player = new Player(
      this,
      width / 2,
      height / 2 + 60,
      ASSET_KEYS.PLAYER_IDLE_ANI_SHEET,
    );

    // Groups for stage-specific entities (hazards, enemies, buffs)
    this.stageObjectsGroup = this.add.group();

    // Create interactive navigation buttons (left/right circles with triangles)
    this.createNavigationButtons();

    // Load initial stage
    this.loadStage(this.currentStage);
  }

  createNavigationButtons() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    // Left Navigation Button (Back)
    this.leftButton = this.add.container(50, height / 2).setDepth(100);
    let leftBg = this.add
      .circle(0, 0, 24, 0x334155)
      .setInteractive({ useHandCursor: true });
    let leftTriangle = this.add.triangle(0, 6, -9, 0, 9, 10, 9, -10, 0xf9f9f9);
    this.leftButton.add([leftBg, leftTriangle]);

    leftBg.on("pointerdown", () => this.changeStage(-1));
    leftBg.on("pointerover", () => leftBg.setFillStyle(0x475569));
    leftBg.on("pointerout", () => leftBg.setFillStyle(0x334155));

    // Right Navigation Button (Forward)
    this.rightButton = this.add.container(width - 50, height / 2).setDepth(100);
    let rightBg = this.add
      .circle(0, 0, 24, 0x334155)
      .setInteractive({ useHandCursor: true });
    let rightTriangle = this.add.triangle(
      18,
      6,
      9,
      0,
      -9,
      10,
      -9,
      -10,
      0xf9f9f9,
    );

    this.rightButton.add([rightBg, rightTriangle]);

    rightBg.on("pointerdown", () => this.changeStage(1));
    rightBg.on("pointerover", () => rightBg.setFillStyle(0x475569));
    rightBg.on("pointerout", () => rightBg.setFillStyle(0x334155));

    // Bottom Left Exit Button
    this.exitButton = this.add.container(50, height - 50).setDepth(100);

    let exitBg = this.add
      .circle(0, 0, 24, 0x334155)
      .setInteractive({ useHandCursor: true });

    // Add the word "EXIT" centered inside the circle
    let exitText = this.add
      .text(0, 0, "EXIT", {
        fontFamily: "Arial",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f9f9f9",
        align: "center",
      })
      .setOrigin(0.5, 0.5); // Center the text's anchor point on (0, 0)

    this.exitButton.add([exitBg, exitText]);

    // Interactivity
    exitBg.on("pointerdown", () => {
      // Handle your exit logic here, e.g., this.scene.start('MainMenu');
      this.scene.stop();
      UINav.goToMainMenu();
    });
    exitBg.on("pointerover", () => exitBg.setFillStyle(0x475569));
    exitBg.on("pointerout", () => exitBg.setFillStyle(0x334155));
  }

  changeStage(direction) {
    this.currentStage += direction;
    if (this.currentStage > this.maxStages) this.currentStage = 1;
    if (this.currentStage < 1) this.currentStage = this.maxStages;
    this.loadStage(this.currentStage);
  }

  loadStage(stageNum) {
    // Clear previous stage objects & text
    this.stageObjectsGroup.clear(true, true);

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Reset player position for each stage
    this.player.setPosition(width / 2, height / 2 + 80);

    const isMobile =
      this.sys.game.device.os.android ||
      this.sys.game.device.os.iOS ||
      this.sys.game.device.os.iPad ||
      this.sys.game.device.os.iPhone;

    switch (stageNum) {
      case 1:
        this.player.visible = true;
        // Stage 1: Movement & Attack instructions
        const instructionText = isMobile
          ? "Move by pressing & dragging your finger.\nAttack by pressing the red button in the corner."
          : "Move with the arrow or WASD keys.\nAttack with Space or J.";
        console.log("Hello");
        this.tutorialText.setText(instructionText);
        break;

      case 2:
        this.player.visible = true;
        // Stage 2: Hazards (Lava & Gravel) + 1 instance of each
        const text2 =
          "Lava: Impassable and grants enemies a speed boost if touched.\nGravel: Slows down your movement speed.";
        this.tutorialText?.setText(text2);

        this.player.setPosition(width / 2, height / 2);
        let lava = makeLava(this, width / 2 - 100, height / 2 - 20);
        let gravel = makeGravel(this, width / 2 + 100, height / 2 - 20);
        this.stageObjectsGroup.addMultiple([lava, gravel]);

        this.physics.add.collider(this.player, lava);
        this.physics.add.overlap(
          this.player,
          gravel,
          (player: Player, gravel: MapElement) => {
            gravel.applyEffect(player);
          },
        );
        break;

      case 3:
        // Stage 3: Enemy behavior (moving back and forth, attack/cooldown)
        const text3 =
          "Enemies move slower than you, but release fire when close.\nLocked in place for 2 seconds after igniting!\n In medium difficulty they get speed boost from lava\n In hard mode spcial units that are tougher and faster might spawn";
        this.tutorialText?.setText(text3);

        // Assuming Enemy constructor takes (scene, x, y, texture)
        this.tutorialEnemy = this.add.existing(
          new Npc(
            this,
            width / 2,
            height / 2 - 20,
            ASSET_KEYS.NPC_WALK_ANI_SHEET,
          ),
        );

        this.tutorialEnemy.activate(
          30,
          height / 1.5,
          new PhaserMath.Vector2(width / 2 + 200, height / 1.5),
        );
        this.stageObjectsGroup.add(this.tutorialEnemy);
        break;

      case 4:
        // Stage 4: Buff items description
        const text4 =
          "Buff Items:\n• Heal: Restores 2 HP\n• Speed: Grants a 2x speed boost\n• Freeze: Freezes enemies in place for 5 seconds\n• Lighting: Damages enemy chasers in the area";
        this.tutorialText?.setText(text4);

        let healBuff = makeHealBuff(this, width / 2 - 120, height / 2 + 50);
        let speedBuff = makeSpeedBuff(this, width / 2, height / 2 + 50);
        let freezeBuff = makeFreezeBuff(this, width / 2 + 120, height / 2 + 50);
        let ligitngBuff = makeLightningBuff(
          this,
          width / 2 + 240,
          height / 2 + 50,
        );
        this.stageObjectsGroup.addMultiple([
          healBuff,
          speedBuff,
          freezeBuff,
          ligitngBuff,
        ]);
        break;
      case 5:
        const text5 =
          "This is a spawning tower, defeating them will spawn the boss. Dont worry red markers will be show you where to go";
        this.tutorialText?.setText(text5);

        let tower = new Tower(this, width / 2, height / 2, 4, () => {});
        this.stageObjectsGroup.addMultiple([tower]);
        break;
      case 6:
        const text6 =
          "This is the boss, it cant move but will shout right before it uses a move, higher difficulties give it more HP";
        this.tutorialText?.setText(text6);

        let boss = new BossGate(this, width / 2, height / 2);
        this.registry.remove(REGISTRY_KEYS.BOSS_HP);
        this.stageObjectsGroup.addMultiple([boss]);
        break;
      case 7:
        const text7 =
          "The Reaper is a special enemy with 10% spawn chance.\nDefeat it quickly as its attacks get faster every time it launches an attack.\nAt low HP, it teleports to the nearest lava, destroying it and starting its regeneration.\nGet close to stop its regeneration.";
        this.tutorialText?.setText(text7);
        break;
      case 8:
        const text8 = isMobile
          ? "Lastly, completing achievements will earn you points to get enchantments for better times.\nGo to settings to reposition the mobile attack button, adjust volume, or change difficulty."
          : "Lastly, completing achievements will earn you points you can use to get enchantments helping you achieve better times.\nIn settings you can also control volume and difficulty.";
        this.tutorialText?.setText(text8);
        break;
    }
  }

  timeKeep = 0;

  update(time, delta) {
    this.timeKeep += delta;
    // Handle core player movement and attack from InputManager

    if (this.currentStage == 3) {
      if (this.tutorialEnemy.canAttack() && this.timeKeep > 5000.0) {
        this.timeKeep = 0;
        this.tutorialEnemy.didAttack();
      }
      if (this.tutorialEnemy.x >= this.cameras.main.width / 2 + 150) {
        this.tutorialEnemy.setPosition(30, this.cameras.main.height / 1.5);
      }
    }
  }
}
