import { Geom, Scene, Time, GameObjects, Scale, Scenes } from 'phaser';
import { SCENE_KEYS } from '../../Scene_Keys';
import { MapBuff, randomBuff } from '../GameObjects/MapBuff';
import { makeGravel, makeLava, MapElement } from '../GameObjects/MapElement';
import { Npc } from '../GameObjects/Npc';
import { Player } from '../GameObjects/Player';
import { getTextConf, spawnWithoutOverlap, spawnWithParticle } from '../utils/utils';
import { ASSET_KEYS, AUDIO_ASSETS, TILEMAP_ASSET_KEYS } from './asset_mappings/asset_maps';
import { PLAYER_EVENTS } from '../../events/playerEvents';
import { FIRE_ORIENTED } from './asset_mappings/oriantation_ani_map';
import { InputManager } from '../components/InputManager';
import { BossGate } from '../GameObjects/BossGate';
import { BOSS_EVENTS } from '../../events/bossEvents';
import { Tower } from '../GameObjects/Tower';
import { getRegistry, REGISTRY_KEYS, REGISTRY_PAYLOAD, setRegistry } from '../../events/registry';
import { Marker } from '../components/hud/Marker';
import { CONFIG } from '../config';
import { HUD } from './Hud';
import { currentSettings, DOMTimerLabel, highscoreScreen } from '../../UI-Controller';





export class Game extends Scene {

  #enviroment: { lava: MapElement[], gravel: MapElement[] } = { lava: [], gravel: [] };

  #npcGroup: GameObjects.Group;

  #npcSpwanTimer: Time.TimerEvent;
  #buffs: MapBuff[] = [];
  #buffSpawnTimer: Time.TimerEvent;
  #player: Player;
  #playerAttackZone: Phaser.Physics.Arcade.Image;
  #input: InputManager;
  #boss: BossGate;
  #boss_npcSpwanTimer: Time.TimerEvent;
  #isGameOver: boolean;

  #time: DOMTimerLabel;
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
  }


  mapWidth: number;
  mapHeight: number;

  hud;




  constructor() {
    super(SCENE_KEYS.MAIN_SCENE);
  }

  tempMarker: Marker;

  create() {
    let descktop = this.sys.game.device.os.desktop;
    this.MODERN_HUD_TEXT_CONFIG = getTextConf(this);
    console.log(descktop);

    this.#time = new DOMTimerLabel("game-timer");
    this.#time.reset();
    this.#time.reveal();
    this.secondPass = 0;

    this.sound.stopAll();


    this.bgMusic = this.sound.add(ASSET_KEYS.BG_MUSIC, { loop: true, volume: currentSettings.masterVolume * currentSettings.bgmVolume });

    this.bossBgMusic = this.sound.add(ASSET_KEYS.BG_BOSS_MUSIC, { loop: true, volume: currentSettings.bgmVolume * currentSettings.masterVolume });

    this.bgMusic.play();

    this.#input = new InputManager(this, descktop);



    //INFO: Using tile map, src: https://youtu.be/lmJdFa3-BIo
    //
    // NOTE: we will need to use "embed tileset" when working with tiled
    let map = this.make.tilemap({ key: TILEMAP_ASSET_KEYS.TILEMAP, height: 16, width: 16 });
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
      defaultKey: ASSET_KEYS.NPC_WALK_ANI_SHEET
    })





    //    //

    // INFO: We dont want lave etc on where the boss will be, so we make a "proxy" rectangle

    let bossArea = new Geom.Rectangle(this.mapWidth / 2, this.mapHeight / 2, 100, 100);


    spawnWithoutOverlap(
      (x, y) => {
        this.#towers.push(new Tower(this, x, y, CONFIG.TOWER_HEALTH, () => {
          spawnWithParticle(this, x, y, 1000, (x, y) => {
            this.makeNpc(x, y);
          })
        }));
      }, [], 100, CONFIG.TOWER_COUNT, { miny: 100, minx: 20, maxx: this.mapWidth - 20, maxy: this.mapHeight - 50 }
    );



    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.lava.push(makeLava(this, x, y));
      },
      [
        ...this.#towers.map((tower) => tower.getBounds()),
        bossArea
      ]
      , 100, CONFIG.LAVA_COUNT, { miny: 100, minx: 100, maxx: this.mapWidth - 100, maxy: this.mapHeight - 100, strict: true }
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.gravel.push(makeGravel(this, x, y));
      },
      [
        ...this.#enviroment.lava.map((lav) => lav.getBounds()),
        bossArea
      ],
      100,
      CONFIG.GRAVEL_COUNT,
      { miny: 100, minx: 100, maxx: this.mapWidth - 100, maxy: this.mapHeight - 100 }
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#player = new Player(this, x, y, ASSET_KEYS.PLAYER_WALK_ANI_SHEET);
      },
      [
        ...this.#enviroment.lava.map((lav) => lav.getBounds()),
        ...this.#enviroment.gravel.map((gra) => gra.getBounds()),
        bossArea
      ],
      24,
      1,
      {
        minx: 24,
        miny: 24,
        maxx: this.mapWidth - 24,
        maxy: this.mapHeight - 24,
        always: true,
        strict: true
      }
    );

    this.physics.world.setBounds(16, 16, this.mapWidth - 32, this.mapHeight - 32);
    this.cameras.main.setBounds(0, 0, this.mapWidth, this.mapHeight);

    this.cameras.main.startFollow(this.#player);



    const cam = this.cameras.main.worldView;



    this.#buffSpawnTimer = this.time.addEvent({
      delay: CONFIG.BUFF_INTERVAL,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            this.#buffs.push(randomBuff(this, x, y));
          },
          [
            ...this.#enviroment.lava.map((lav) => lav.getBounds()),
            bossArea
          ],
          24,
          1,
          {
            minx: cam.left,
            miny: cam.top,
            maxx: cam.right - 24,
            maxy: cam.bottom - 24,
            always: true,
            strict: true
          }
        );
      }
    });

    this.#playerAttackZone = this.physics.add.image(0, 0, ASSET_KEYS.ATTACK_SHEET);
    this.#currentAttackId = 0;
    this.#playerAttackZone.disableBody(true, true);
    this.#playerAttackZone.setDepth(CONFIG.DEPTH_ATTACK);

    // NOTE: setting up collitions and interactions. 

    this.physics.add.collider(this.#enviroment.lava, this.#player);

    this.physics.add.collider(this.#towers, this.#player);

    this.physics.add.overlap(this.#enviroment.lava, this.#npcGroup, (obj1, obj2) => {
      let npc = obj2 as Npc;
      npc.affectSpeed(CONFIG.CHASER_NPC_LAVA_SPEED_BOOST);
    })

    this.physics.add.overlap(this.#enviroment.gravel, this.#player, (gravel, player) => {
      (gravel as MapElement).applyEffect(this.#player);
    })

    this.physics.add.collider(this.#buffs, this.#player, (buff, player) => {
      this.sound.play(ASSET_KEYS.PICKUP_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });

      (buff as MapBuff).applyEffect(
        (buff as MapBuff).buffType == "FREEZE"
          ? this.#npcGroup.getChildren() as Npc[]
          : [this.#player]
      )
    });




    this.physics.add.overlap(this.#npcGroup, this.#player, (obj1, obj2) => {
      let npc = obj1 as Npc;
      if (npc.canAttack()) {

        npc.didAttack();
        this.sound.play(ASSET_KEYS.NPC_ATTACK_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });
      }
      if (npc.canDamage()) {
        this.#player.applyDamage(-1, () => { this.handleGameOver() });
        npc.didDamage();
      }
    });




    this.physics.add.overlap(this.#playerAttackZone, this.#npcGroup, (obj1, obj2) => {
      let npc = obj2 as Npc;
      npc.deactivate();
    })

    this.physics.add.overlap(this.#playerAttackZone, this.#towers, (obj1, obj2) => {
      let tower = obj2 as Tower;
      if (tower.lastAttackID != this.#currentAttackId) {
        tower.applyDamage(1);
        tower.lastAttackID = this.#currentAttackId;
      }
      if (tower.deathStatus == true) {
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
      }

    })

    let objectives: Record<string, { x: number, y: number }> = {};
    this.#towers.forEach((tower, index) => {
      objectives[index.toString()] = { x: tower.x, y: tower.y };
    })
    setRegistry(this, REGISTRY_KEYS.OBJECIVES, objectives);






    // NOTE: getting events. 


    this.#player.events.on(PLAYER_EVENTS.ACTIVATE_DAMAGE, (args) => {
      this.#currentAttackId = Date.now();
      this.sound.play(ASSET_KEYS.PLAYER_ATTACK_SOUND, { volume: currentSettings.masterVolume * currentSettings.sfxVolume });
      this.#playerAttackZone.setFrame(FIRE_ORIENTED[args.ori].animation);
      this.#playerAttackZone.flipX = FIRE_ORIENTED[args.ori].flipX;
      this.#playerAttackZone.enableBody(true, args.coords.centerX, args.coords.centerY, true, true);
    });

    this.#player.events.on(PLAYER_EVENTS.DEACTIVATE_DAMAGE, () => {
      this.#playerAttackZone.disableBody(true, true);
    });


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
    })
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

    let input = this.#input.getInput();
    this.#player.performUpdate(delta, input.movement, input.attack);

    if (this.#playerAttackZone.body?.enable) {
      this.#playerAttackZone.body.enable = false;
    }
  }

  enterBossStage() {
    console.log("ENTERING BOSS STAGE");
    this.bgMusic.pause();
    this.bossBgMusic.play();
    this.#boss = new BossGate(this, this.mapWidth / 2, this.mapHeight / 2);

    let objectives = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
    if (objectives == undefined) {
      objectives = {};
    }

    objectives['boss'] = { x: this.#boss.x, y: this.#boss.y };

    setRegistry(this, REGISTRY_KEYS.OBJECIVES, { "boss": { x: this.#boss.x, y: this.#boss.y } });

    this.#npcSpwanTimer = this.time.addEvent({
      delay: CONFIG.NPC_INTERVAL,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            spawnWithParticle(this, x, y, CONFIG.NPC_SUMMON_TIME, (x, y) => {
              this.makeNpc(x, y);
            })
          },
          [
            //let npcs spawn anywhere 
          ],
          24,
          1,
          {
            minx: 24,
            miny: 24,
            maxx: this.scale.width - 24,
            maxy: this.scale.height - 24,
            always: true,
            strict: true
          }
        );
      }
    });

    this.#boss.events.on(BOSS_EVENTS.SUMMON_MINNION, (args) => {
      spawnWithoutOverlap(
        (x, y) => {
          spawnWithParticle(this, x, y, 200, (x, y) => {
            this.makeNpc(x, y);
          })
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
          strict: true
        }
      );
    });


    this.#boss.events.on(BOSS_EVENTS.SUMMON_FROM_LOCATION, () => {
      this.#boss_npcSpwanTimer = this.time.addEvent({
        delay: CONFIG.NPC_INTERVAL,
        loop: true,
        callback: () => {
          spawnWithParticle(this, this.#boss.x, this.#boss.y, CONFIG.NPC_SUMMON_TIME, (x, y) => {
            this.makeNpc(x, y);
          })
        }
      });

    })

    this.#boss.events.on(BOSS_EVENTS.TELEPORT_PLAYER, () => {
      spawnWithoutOverlap(
        (x, y) => {
          this.#player.setPosition(x, y);
        },
        [
          ...this.#enviroment.lava.map((lav) => lav.getBounds()),
          ...this.#enviroment.gravel.map((gra) => gra.getBounds()),
          this.#boss.getBounds()
        ],
        24,
        1,
        {
          minx: 24,
          miny: 24,
          maxx: this.scale.width - 24,
          maxy: this.scale.height - 24,
          always: true,
          strict: true
        }
      );
    })

    this.physics.add.collider(this.#player, this.#boss);

    this.physics.add.overlap(this.#playerAttackZone, this.#boss, (obj1, obj2) => {
      let boss = obj2 as BossGate;
      if (this.#boss.lastAttackID != this.#currentAttackId) {
        boss.applyDamage(1, () => { this.handleGameOver("You win") });
        boss.lastAttackID = this.#currentAttackId;
      }
    })
  }






  handleGameOver(message?: string) {
    this.#isGameOver = true;

    console.log("Game over");

    let stored = JSON.parse(localStorage.getItem("phaser-stats") || '{"bestTime":-1}');
    let time = this.#time.seconds;


    this.registry.remove(REGISTRY_KEYS.BOSS_HP);
    this.scene.pause();
    this.#time.hide();


    if (message != "Game over") {
      if (stored.bestTime == -1 || stored.bestTime > time) {
        localStorage.setItem("phaser-stats", JSON.stringify({ bestTime: time }));
        highscoreScreen.show(stored.bestTime == -1 ? "none" : stored.bestTime, this.#time.seconds.toString(), currentSettings.difficulty);
        return;
      }
    }

    (this.scene.get(SCENE_KEYS.HUD) as HUD).notifyEnd(message);
  }
}
