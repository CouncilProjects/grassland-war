import { Geom, Scene, Time } from 'phaser';
import { SCENE_KEYS } from '../../Scene_Keys';
import { MapBuff, randomBuff } from '../GameObjects/MapBuff';
import { makeGravel, makeLava, MapElement } from '../GameObjects/MapElement';
import { Npc } from '../GameObjects/Npc';
import { Player } from '../GameObjects/Player';
import { removeFast, spawnWithoutOverlap, spawnWithParticle } from '../GameObjects/utils';
import { ASSET_KEYS } from './asset_mappings/asset_maps';
import { PLAYER_EVENTS } from '../../events/playerEvents';
import { FIRE_ORIENTED } from './asset_mappings/oriantation_ani_map';
import { InputManager } from '../GameObjects/InputManager';
import { BossGate } from '../GameObjects/BossGate';
import { BOSS_EVENTS } from '../../events/bossEvents';
import { Tower } from '../GameObjects/Tower';
import { getRegistry, REGISTRY_KEYS } from '../../events/registry';






export class Game extends Scene {
  LAVA_COUNT = 3;
  GRAVEL_COUNT = 2;
  BUFF_INTERVAL = 10 * 1000 //10 sec
  NPC_INTERVAL = 3 * 1000;
  NPC_SUMMON_TIME = 1.5 * 1000;

  #enviroment: { lava: MapElement[], gravel: MapElement[] } = { lava: [], gravel: [] };
  #npcs: Npc[] = [];
  #npcSpwanTimer: Time.TimerEvent;
  #buffs: MapBuff[] = [];
  #buffSpawnTimer: Time.TimerEvent;
  #player: Player;
  #playerAttackZone: Phaser.Physics.Arcade.Image;
  #input: InputManager;
  #boss: BossGate;
  #boss_npcSpwanTimer: Time.TimerEvent;
  #isGameOver: boolean;

  #towers: Tower[] = [];



  constructor() {
    super(SCENE_KEYS.MAIN_SCENE);
  }

  create() {
    this.#input = new InputManager(this);
    let screenW = this.scale.width;
    let screenH = this.scale.height;
    this.add.image(screenW / 2, screenH / 2, ASSET_KEYS.GRASS);

    this.#npcs = [];
    this.#enviroment.gravel = [];
    this.#enviroment.lava = [];
    this.#buffs = [];


    //    //

    // INFO: We dont want lave etc on where the boss will be, so we make a "proxy" rectangle

    let bossArea = new Geom.Rectangle(screenW / 2, screenH / 2, 100, 100);

    this.#towers.push(...[
      new Tower(this, 20, 100, 4, () => {
        spawnWithParticle(this, 20, 100, 1000, (x, y) => {
          this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
        })
      }),

      new Tower(this, screenW - 20, screenH - 50, 4, () => {
        spawnWithParticle(this, screenW - 20, screenH - 50, 1000, (x, y) => {
          this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
        })
      }),

      new Tower(this, 20, screenH - 50, 4, () => {
        spawnWithParticle(this, 20, screenH - 50, 1000, (x, y) => {
          this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
        })
      }),

      new Tower(this, screenW - 20, 100, 4, () => {
        spawnWithParticle(this, screenW - 20, 100, 1000, (x, y) => {
          this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
        })
      })
    ])


    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.lava.push(makeLava(this, x, y));
      }, [
      bossArea
    ], 100, this.LAVA_COUNT, { miny: 100, minx: 100, maxx: screenW - 100, maxy: screenH - 100 }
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
      this.GRAVEL_COUNT,
      { miny: 100, minx: 100, maxx: screenW - 100, maxy: screenH - 100 }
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
        maxx: screenW - 24,
        maxy: screenH - 24,
        always: true,
        strict: true
      }
    );






    this.#buffSpawnTimer = this.time.addEvent({
      delay: this.BUFF_INTERVAL,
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
            minx: 24,
            miny: 24,
            maxx: screenW - 24,
            maxy: screenH - 24,
            always: true,
            strict: true
          }
        );
      }
    });

    this.#playerAttackZone = this.physics.add.image(0, 0, ASSET_KEYS.ATTACK_SHEET);
    this.#playerAttackZone.disableBody(true, true);

    // NOTE: setting up collitions and interactions. 

    this.physics.add.collider(this.#enviroment.lava, this.#player);

    this.physics.add.collider(this.#towers, this.#player);

    this.physics.add.overlap(this.#enviroment.gravel, this.#player, (gravel, player) => {
      (gravel as MapElement).applyEffect(this.#player);
    })

    this.physics.add.collider(this.#buffs, this.#player, (buff, player) => {
      (buff as MapBuff).applyEffect(
        (buff as MapBuff).buffType == "FREEZE"
          ? this.#npcs
          : [this.#player]
      )
    });

    this.physics.add.overlap(this.#npcs, this.#player, (obj1, obj2) => {
      let npc = obj1 as Npc;
      if (npc.canAttack()) {
        this.#player.applyDamage(-1, () => { this.handleGameOver() });
        npc.didAttack();
      }
    });

    this.physics.add.overlap(this.#playerAttackZone, this.#npcs, (obj1, obj2) => {
      let npc = obj2 as Npc;
      npc.destroy();
      removeFast(npc, this.#npcs);
    })

    this.physics.add.overlap(this.#playerAttackZone, this.#towers, (obj1, obj2) => {
      let tower = obj2 as Tower;
      tower.applyDamage(1);
      console.log(tower.deathStatus);
      if (tower.deathStatus) {
        let alive = this.#towers.filter((val) => !val.deathStatus).length;
        console.log(alive);
        if (alive <= 0) {
          this.enterBossStage();
        }
      }
    })





    // NOTE: getting events. 


    this.#player.events.on(PLAYER_EVENTS.ACTIVATE_DAMAGE, (args) => {
      this.#playerAttackZone.setFrame(FIRE_ORIENTED[args.ori].animation);
      this.#playerAttackZone.flipX = FIRE_ORIENTED[args.ori].flipX;
      this.#playerAttackZone.enableBody(true, args.coords.centerX, args.coords.centerY, true, true);
    });

    this.#player.events.on(PLAYER_EVENTS.DEACTIVATE_DAMAGE, () => {
      this.#playerAttackZone.disableBody(true, true);
    });


    this.scene.launch(SCENE_KEYS.HUD);
    this.#isGameOver = false;
  }



  update(time: number, delta: number): void {
    if (this.#isGameOver) return;


    let input = this.#input.getInput();
    this.#player.performUpdate(delta, input.movement, input.attack);

    if (this.#playerAttackZone.body?.enable) {
      this.#playerAttackZone.body.enable = false;
    }
  }

  enterBossStage() {
    console.log("called");
    this.#boss = new BossGate(this, this.scale.width / 2, this.scale.height / 2);

    this.#npcSpwanTimer = this.time.addEvent({
      delay: this.NPC_INTERVAL,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            spawnWithParticle(this, x, y, this.NPC_SUMMON_TIME, (x, y) => {
              this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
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
            this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
          })
        },
        [
          //let npcs spawn anywhere 
        ],
        24,
        args.ammount,
        {
          minx: 24,
          miny: 24,
          maxx: this.scale.width - 24,
          maxy: this.scale.height - 24,
          always: true,
          strict: true
        }
      );
    });


    this.#boss.events.on(BOSS_EVENTS.SUMMON_FROM_LOCATION, () => {
      this.#boss_npcSpwanTimer = this.time.addEvent({
        delay: this.NPC_INTERVAL,
        loop: true,
        callback: () => {
          spawnWithParticle(this, this.#boss.x, this.#boss.y, this.NPC_SUMMON_TIME, (x, y) => {
            this.#npcs.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player));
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
      boss.applyDamage(1, () => { this.handleGameOver("You win") });
    })


  }



  handleGameOver(message?: string) {
    this.#isGameOver = true;

    const text = this.add.text(this.scale.width / 2, this.scale.height / 2, message ?? "Game over")
      .setOrigin(0.5)
      .setDepth(5);

    const text2 = this.add.text(this.scale.width / 2, this.scale.height / 2 + text.height, "Press Q to restart")
      .setOrigin(0.5)
      .setDepth(5);

    // Global event listener attached to keyboard manager
    // HACK: this is needed to i can still get the Q key after scene pause.
    const restartListener = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "q") {
        // Clean up window/manager listener before restarting
        window.removeEventListener("keydown", restartListener);

        this.scene.restart();
      }
    };

    window.addEventListener("keydown", restartListener);

    this.scene.pause();
  }
}
