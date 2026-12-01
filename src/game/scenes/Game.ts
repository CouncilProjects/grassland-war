import {
  GameObjects,
  Geom,
  Math as PhaserMath,
  Scale,
  Scene,
  Scenes,
  Time,
} from "phaser";
import { GLOBAL_EVENTS, globalEvent } from "../../events/globalEvents";
import { getRegistry, REGISTRY_KEYS, setRegistry } from "../../events/registry";
import { SCENE_KEYS } from "../../Scene_Keys";
import { DOMTimerLabel } from "../../ui_html/DOMTimerLabel";
import { AchivementKey, getChance, UINav } from "../../ui_html/UI-Controller";
import { Marker } from "../components/hud/Marker";
import { InputManager } from "../components/InputManager";
import { CONFIG } from "../config";
import { BossGate } from "../GameObjects/BossGate";
import { MapBuff, randomBuff } from "../GameObjects/MapBuff";
import { makeGravel, makeLava, MapElement } from "../GameObjects/MapElement";
import { Npc } from "../GameObjects/Npc";
import { Player } from "../GameObjects/Player";
import { Reaper } from "../GameObjects/Reaper";
import { Tower } from "../GameObjects/Tower";
import { HasLava } from "../utils/Interfaces";
import {
  getTextConf,
  hasNewHighscore,
  markAchivment,
  removeFast,
  spawnWithoutOverlap,
  spawnWithParticle,
} from "../utils/utils";
import { ASSET_KEYS, TILEMAP_ASSET_KEYS } from "./asset_mappings/asset_maps";
import { HUD } from "./Hud";
import { BOSS_EVENTS } from "../../events/bossEvents";
import { ANIMATION_KEYS } from "./asset_mappings/animation_map";

export class Game extends Scene implements HasLava {
  #enviroment: { lava: MapElement[]; gravel: MapElement[] } = {
    lava: [],
    gravel: [],
  };

  #npcGroup: GameObjects.Group;

  #npcSpwanTimer: Time.TimerEvent;
  #buffs: MapBuff[] = [];
  #buffSpawnTimer: Time.TimerEvent;
  #player: Player;
  //#playerAttackZone: Phaser.Physics.Arcade.Image;
  #input: InputManager;
  #boss: BossGate;
  #boss_npcSpwanTimer: Time.TimerEvent;
  #isGameOver: boolean;

  secondPass: number;

  MODERN_HUD_TEXT_CONFIG;

  bgMusic;
  bossBgMusic;

  exitButton;

  #currentAttackId: number;
  #towers: Tower[] = [];

  makeNpc = (x: number, y: number) => {
    const npc = this.#npcGroup.get(x, y) as Npc;
    npc.activate(x, y, this.#player);
  };

  #time: DOMTimerLabel;
  mapWidth: number;
  mapHeight: number;

  hud;

  reaper: Reaper;

  constructor() {
    super(SCENE_KEYS.MAIN_SCENE);
  }

  tempMarker: Marker;

  create() {
    let descktop = this.sys.game.device.os.desktop;
    this.MODERN_HUD_TEXT_CONFIG = getTextConf(this);

    globalEvent.on(GLOBAL_EVENTS.LIGHTNING_STRIKE, (payload) => {
      let container = this.add.container(payload.x, payload.y);

      try {
        this.sound.play(ASSET_KEYS.LIGHTING_STIKE_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {}

      for (let i = 0; i < 8; i++) {
        let angle = (i * Math.PI) / 4;
        let distance = 64;
        let x = 0;
        let y = 0;
        let lightSprite = this.add.sprite(x, y, ANIMATION_KEYS.LIGTINGBALL);
        lightSprite.setOrigin(0.5, 1);
        lightSprite.rotation = angle + Math.PI / 2;
        lightSprite.play(ANIMATION_KEYS.LIGTINGBALL);
        lightSprite.on("animationcomplete", () => {
          container.destroy();
        });
        container.add(lightSprite);
      }

      this.tweens.add({
        targets: container,
        angle: 360 / 4,
        duration: 1000,
        repeat: -1,
      });

      let npcs = (this.#npcGroup.getChildren() as Npc[]).filter(
        (npc) => npc.active,
      );
      let hitCount = 0;
      for (let npc of npcs) {
        let dx = npc.x - payload.x;
        let dy = npc.y - payload.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 128 * 128) {
          npc.applyDamage(1);
          hitCount++;
        }
      }
      if (hitCount >= 30) {
        markAchivment("lightning30" as AchivementKey);
      }
    });

    this.#time = UINav.timerLabel;
    this.#time.reset();
    this.#time.reveal();
    this.secondPass = 0;
    this.reaper = undefined;
    setRegistry(this, REGISTRY_KEYS.SPAWN_REAPER, false);

    this.sound.stopAll();

    try {
      this.bgMusic = this.sound.add(ASSET_KEYS.BG_MUSIC, {
        loop: true,
        volume:
          UINav.settingsMenu.currentSettings.masterVolume *
          UINav.settingsMenu.currentSettings.bgmVolume,
      });
      this.bgMusic.play();
    } catch (e) {
      console.warn("Background music creation/playback failed:", e);
    }

    try {
      this.bossBgMusic = this.sound.add(ASSET_KEYS.BG_BOSS_MUSIC, {
        loop: true,
        volume:
          UINav.settingsMenu.currentSettings.bgmVolume *
          UINav.settingsMenu.currentSettings.masterVolume,
      });
    } catch (e) {
      console.warn("Boss background music creation failed:", e);
    }

    this.#input = new InputManager(this, descktop);

    //INFO: Using tile map, src: https://youtu.be/lmJdFa3-BIo
    //
    // NOTE: we will need to use "embed tileset" when working with tiled
    let map = this.make.tilemap({
      key: TILEMAP_ASSET_KEYS.TILEMAP,
      height: 16,
      width: 16,
    });
    let tileset = map.addTilesetImage("base", TILEMAP_ASSET_KEYS.TILESET);
    let layerbg = map.createLayer(TILEMAP_ASSET_KEYS.LAYER1, tileset, 0, 0);
    let layerfore = map.createLayer(TILEMAP_ASSET_KEYS.LAYER2, tileset, 0, 0);

    this.mapWidth = map.widthInPixels;
    this.mapHeight = map.heightInPixels;

    this.#enviroment.gravel = [];
    this.#enviroment.lava = [];
    this.#buffs = [];
    this.#towers = [];

    this.#npcGroup = new GameObjects.Group(this, [], {
      classType: Npc,
      defaultFrame: 0,
      maxSize: -1,
      //INFO: if using key phaser automatically populates the group, using defaultKye just means it will use that texture when the time comes.
      defaultKey: ASSET_KEYS.NPC_WALK_ANI_SHEET,
    });

    //    //

    // INFO: We dont want lave etc on where the boss will be, so we make a "proxy" rectangle

    let bossArea = new Geom.Rectangle(
      this.mapWidth / 2,
      this.mapHeight / 2,
      100,
      100,
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#towers.push(
          new Tower(this, x, y, CONFIG.TOWER_HEALTH, () => {
            spawnWithParticle(this, x, y, 1000, (x, y) => {
              this.makeNpc(x, y);
            });
          }),
        );
      },
      [],
      100,
      CONFIG.TOWER_COUNT,
      {
        miny: 100,
        minx: 20,
        maxx: this.mapWidth - 20,
        maxy: this.mapHeight - 50,
      },
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.lava.push(makeLava(this, x, y));
      },
      [...this.#towers.map((tower) => tower.getBounds()), bossArea],
      100,
      CONFIG.LAVA_COUNT + PhaserMath.Between(0, CONFIG.RANDOM_LAVA_LIMIT),
      {
        miny: 100,
        minx: 100,
        maxx: this.mapWidth - 100,
        maxy: this.mapHeight - 100,
        strict: true,
      },
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.gravel.push(makeGravel(this, x, y));
      },
      [...this.#enviroment.lava.map((lav) => lav.getBounds()), bossArea],
      100,
      CONFIG.GRAVEL_COUNT,
      {
        miny: 100,
        minx: 100,
        maxx: this.mapWidth - 100,
        maxy: this.mapHeight - 100,
      },
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#player = new Player(this, x, y, ASSET_KEYS.PLAYER_WALK_ANI_SHEET);
      },
      [
        ...this.#enviroment.lava.map((lav) => lav.getBounds()),
        ...this.#enviroment.gravel.map((gra) => gra.getBounds()),
        bossArea,
      ],
      24,
      1,
      {
        minx: 24,
        miny: 24,
        maxx: this.mapWidth - 24,
        maxy: this.mapHeight - 24,
        always: true,
        strict: true,
      },
    );

    let reaperSpawn = getChance();

    if (reaperSpawn) {
      spawnWithoutOverlap(
        (x, y) => {
          this.reaper = new Reaper(this, x, y);
          this.reaper.target = this.#player;
        },
        [
          ...this.#enviroment.lava.map((lav) => lav.getBounds()),
          ...this.#enviroment.gravel.map((gra) => gra.getBounds()),
          bossArea,
        ],
        24,
        1,
        {
          minx: 24,
          miny: 24,
          maxx: this.mapWidth - 24,
          maxy: this.mapHeight - 24,
          always: true,
          strict: true,
        },
      );

      if (this.reaper == undefined) return;
      setRegistry(this, REGISTRY_KEYS.SPAWN_REAPER, true);

      this.physics.add.collider(this.reaper, this.#player, (ob1, ob2) => {
        (ob1 as Reaper).collidedWithPlayer();
      });

      this.physics.add.overlap(
        this.reaper.attackManager.attackArea,
        this.#player,
        (ob1, ob2) => {
          this.#player.applyDamage(CONFIG.REAPER_DAMAGE, () => {
            this.handleGameOver();
          });
        },
      );

      this.physics.add.overlap(
        this.#player.attackManage.attackArea,
        this.reaper,
        (ob1, ob2) => {
          let rep = ob2 as Reaper;
          if (rep.lastAttackID != this.#player.attackManage.damageInstance) {
            rep.lastAttackID = this.#player.attackManage.damageInstance;
            rep.applyDamage(this.#player.getDamageValue(), () => {
              this.reaper.destroy();
              markAchivment("killedReaper");
            });
          }
        },
      );

      //NOTE: reaper attacks hit chasers as well.
      this.physics.add.overlap(
        this.#npcGroup,
        this.reaper.attackManager.attackArea,
        (obj1, obj2) => {
          (obj1 as Npc).applyDamage(CONFIG.REAPER_DAMAGE);
        },
      );
    }

    this.physics.world.setBounds(
      16,
      16,
      this.mapWidth - 32,
      this.mapHeight - 32,
    );
    this.cameras.main.setBounds(0, 0, this.mapWidth, this.mapHeight);

    this.cameras.main.startFollow(this.#player, true, 0.08, 0.08);

    const cam = this.cameras.main.worldView;

    this.#buffSpawnTimer = this.time.addEvent({
      delay:
        CONFIG.BUFF_INTERVAL -
        UINav.progressionMenu.getAllocatedPoints().support *
          CONFIG.ENCHANT_SUPPORT,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            this.#buffs.push(randomBuff(this, x, y));
          },
          [...this.#enviroment.lava.map((lav) => lav.getBounds()), bossArea],
          24,
          1,
          {
            minx: cam.left,
            miny: cam.top,
            maxx: cam.right - 24,
            maxy: cam.bottom - 24,
            always: true,
            strict: true,
          },
        );
      },
    });

    // NOTE: setting up collitions and interactions.

    this.physics.add.collider(this.#enviroment.lava, this.#player);

    this.physics.add.collider(this.#towers, this.#player);

    if (UINav.settingsMenu.currentSettings.difficulty == "hard") {
      this.physics.add.overlap(
        this.#enviroment.lava,
        this.#npcGroup,
        (obj1, obj2) => {
          let npc = obj2 as Npc;
          npc.affectSpeed(CONFIG.CHASER_NPC_LAVA_SPEED_BOOST);
        },
      );
    }

    this.physics.add.overlap(
      this.#enviroment.gravel,
      this.#player,
      (gravel, player) => {
        (gravel as MapElement).applyEffect(this.#player);
      },
    );

    this.physics.add.collider(this.#buffs, this.#player, (buff, player) => {
      try {
        this.sound.play(ASSET_KEYS.PICKUP_SOUND, {
          volume:
            UINav.settingsMenu.currentSettings.masterVolume *
            UINav.settingsMenu.currentSettings.sfxVolume,
        });
      } catch (e) {
        console.warn("Audio playback failed:", e);
      }
      let mapBuff = buff as MapBuff;

      mapBuff.applyEffect(
        mapBuff.buffType == "FREEZE"
          ? (this.#npcGroup.getChildren() as Npc[]).filter((npc) => npc.active)
          : [this.#player],
      );
    });

    this.physics.add.overlap(this.#npcGroup, this.#player, (obj1, obj2) => {
      let npc = obj1 as Npc;
      if (npc.canAttack()) {
        npc.didAttack();
        try {
          this.sound.play(ASSET_KEYS.NPC_ATTACK_SOUND, {
            volume:
              UINav.settingsMenu.currentSettings.masterVolume *
              UINav.settingsMenu.currentSettings.sfxVolume,
          });
        } catch (e) {
          console.warn("Audio playback failed:", e);
        }
      }
      if (npc.canDamage()) {
        this.#player.applyDamage(CONFIG.CHASER_DAMAGE, () => {
          this.handleGameOver();
        });
        npc.didDamage();
      }
    });

    this.physics.add.overlap(
      this.#player.attackManage.attackArea,
      this.#npcGroup,
      (obj1, obj2) => {
        let npc = obj2 as Npc;
        npc.applyDamage(this.#player.getDamageValue());
      },
    );

    this.physics.add.overlap(
      this.#player.attackManage.attackArea,
      this.#towers,
      (obj1, obj2) => {
        let tower = obj2 as Tower;
        if (tower.deathStatus) return; //if its already dead pay it no mind
        if (tower.lastAttackID == this.#player.attackManage.damageInstance)
          return; //if it has already been damaged pay it no mind

        tower.applyDamage(this.#player.getDamageValue(), () => {
          let alive = this.#towers.filter((val) => !val.deathStatus).length;
          let index = this.#towers.indexOf(tower);
          let obj = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
          if (obj != undefined) {
            delete obj[index.toString()];
            setRegistry(this, REGISTRY_KEYS.OBJECIVES, obj);
          }
          if (alive <= 0) {
            this.enterBossStage();
          }
        });
        tower.lastAttackID = this.#player.attackManage.damageInstance;
      },
    );

    let objectives: Record<string, { x: number; y: number }> = {};
    this.#towers.forEach((tower, index) => {
      objectives[index.toString()] = { x: tower.x, y: tower.y };
    });
    setRegistry(this, REGISTRY_KEYS.OBJECIVES, objectives);

    this.scene.launch(SCENE_KEYS.HUD);

    this.scene.bringToTop(SCENE_KEYS.HUD);
    this.#isGameOver = false;

    //WARN: This works on the global scale manager, thus needs manual cleanup
    //this.scale.on(Scale.Events.RESIZE, this.resizeCamera, this);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      //NOTE: clean the boss registry so that boss bar does not appear upon reentry from menu
      this.registry.remove(REGISTRY_KEYS.BOSS_HP);
      this.scale.off(Scale.Events.RESIZE, this.resizeCamera);
      this.#time.hide();
    });
  }

  #resizeTimer?: Phaser.Time.TimerEvent;

  // Inside your create/init:

  // The updated resize method
  resizeCamera(gameSize: Phaser.Structs.Size): void {
    // Clear any existing timer so rapid changes don't stack up
    if (this.#resizeTimer) {
      this.#resizeTimer.remove();
    }

    // Delay the resize action by 100ms to let the mobile browser finish rotating
    this.#resizeTimer = this.time.delayedCall(100, () => {
      if (!this.cameras || !this.cameras.main) return;
      console.log("GAME SIZE IT SAYS: ", gameSize.width, gameSize.height);

      // Use the latest gameSize provided by the event after the delay
      this.cameras.main.setSize(gameSize.width, gameSize.height);

      // If you have background images, UI elements, or virtual joysticks,
      // update their positions here as well!
    });
  }

  update(time: number, delta: number): void {
    if (this.#isGameOver) return;

    this.secondPass += delta;
    if (this.secondPass >= 1000) {
      this.secondPass = 0;
      this.#time.increment();
    }
  }

  enterBossStage() {
    console.log("ENTERING BOSS STAGE");
    try {
      if (this.bgMusic) this.bgMusic.pause();
    } catch (e) {
      console.warn("Failed to pause bgMusic:", e);
    }

    try {
      if (this.bossBgMusic) this.bossBgMusic.play();
    } catch (e) {
      console.warn("Failed to play bossBgMusic:", e);
    }
    this.#boss = new BossGate(this, this.mapWidth / 2, this.mapHeight / 2);

    setRegistry(this, REGISTRY_KEYS.OBJECIVES, {
      boss: { x: this.#boss.x, y: this.#boss.y },
    });

    this.#npcSpwanTimer = this.time.addEvent({
      delay: CONFIG.NPC_INTERVAL,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            spawnWithParticle(this, x, y, CONFIG.NPC_SUMMON_TIME, (x, y) => {
              this.makeNpc(x, y);
            });
          },
          [
            //let npcs spawn anywhere
          ],
          24,
          1,
          {
            minx: 24,
            miny: 24,
            maxx: this.mapWidth - 24,
            maxy: this.mapHeight - 24,
            always: true,
            strict: true,
          },
        );
      },
    });

    this.#boss.events.on(BOSS_EVENTS.SUMMON_MINNION, (args) => {
      spawnWithoutOverlap(
        (x, y) => {
          spawnWithParticle(this, x, y, 200, (x, y) => {
            this.makeNpc(x, y);
          });
        },
        [
          //let npcs spawn anywhere
        ],
        24,
        args.ammount,
        {
          minx: this.cameras.main.worldView.x + 24,
          miny: this.cameras.main.worldView.y + 24,
          maxx: this.cameras.main.worldView.x + this.cameras.main.width - 24,
          maxy: this.cameras.main.worldView.y + this.cameras.main.height - 24,
          always: true,
          strict: true,
        },
      );
    });

    this.#boss.events.on(BOSS_EVENTS.SUMMON_FROM_LOCATION, () => {
      this.#boss_npcSpwanTimer = this.time.addEvent({
        delay: CONFIG.NPC_INTERVAL,
        loop: true,
        callback: () => {
          spawnWithParticle(
            this,
            this.#boss.x,
            this.#boss.y,
            CONFIG.NPC_SUMMON_TIME,
            (x, y) => {
              this.makeNpc(x, y);
            },
          );
        },
      });
    });

    this.#boss.events.on(BOSS_EVENTS.TELEPORT_PLAYER, () => {
      spawnWithoutOverlap(
        (x, y) => {
          this.#player.setPosition(x, y);
        },
        [
          ...this.#enviroment.lava.map((lav) => lav.getBounds()),
          ...this.#enviroment.gravel.map((gra) => gra.getBounds()),
          this.#boss.getBounds(),
        ],
        24,
        1,
        {
          minx: 24,
          miny: 24,
          maxx: this.mapWidth - 24,
          maxy: this.mapHeight - 24,
          always: true,
          strict: true,
        },
      );
    });

    this.physics.add.collider(this.#player, this.#boss);

    this.physics.add.overlap(
      this.#player.attackManage.attackArea,
      this.#boss,
      (obj1, obj2) => {
        let boss = obj2 as BossGate;
        if (
          this.#boss.lastAttackID != this.#player.attackManage.damageInstance
        ) {
          boss.applyDamage(this.#player.getDamageValue(), () => {
            this.handleGameOver("You win");
          });
          boss.lastAttackID = this.#player.attackManage.damageInstance;
        }
      },
    );
  }

  getLavaPoints() {
    return this.#enviroment.lava;
  }

  removeLava(lava: MapElement) {
    removeFast(lava, this.#enviroment.lava);
  }

  handleGameOver(message?: string) {
    this.#isGameOver = true;

    console.log("Game over");

    this.registry.remove(REGISTRY_KEYS.BOSS_HP);
    this.scene.pause();
    this.#time.hide();

    if (message?.includes("You win")) {
      markAchivment(
        UINav.settingsMenu.currentSettings.difficulty as AchivementKey,
      );
      if (this.#player.getHp() === 1) {
        markAchivment("clutch1Hp");
      }
      let prev = hasNewHighscore(this.#time.seconds);

      if (prev != null) {
        UINav.highscoreScreen.show(
          prev == -1 ? "none" : UINav.timerLabel.formatDisplay(prev),
          UINav.timerLabel.formatDisplay(this.#time.seconds),
          UINav.settingsMenu.currentSettings.difficulty,
        );
        return;
      }
    }

    (this.scene.get(SCENE_KEYS.HUD) as HUD).notifyEnd(message);
  }
}
