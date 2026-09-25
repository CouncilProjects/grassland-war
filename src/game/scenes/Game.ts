import { Scene, Input, Math as PhaserMath, Geom, GameObjects } from 'phaser';
import { SCENE_KEYS } from '../../Scene_Keys';
import { ASSET_KEYS } from './asset_mappings/asset_maps';
import { debugKeys, Player } from '../GameObjects/Player';
import { Npc } from '../GameObjects/Npc';
import { makeGravel, makeLava, MapElement } from '../GameObjects/MapElement';
import { spawnWithoutOverlap, spawnWithParticle, MODERN_HUD_TEXT_CONFIG } from '../GameObjects/utils';
import { makeFreezeBuff, makeHealBuff, makeSpeedBuff, MapBuff } from '../GameObjects/MapBuff';
import { FIRE_ORIENTED } from './asset_mappings/oriantation_ani_map';
import { HudData } from './Hud';
import { GLOBAL_EVENTS, globalEvent } from '../../events/globalEvents';
import { PLAYER_EVENTS } from '../../events/playerEvents';
import { BossGate } from '../GameObjects/BossGate';
import { BOSS_EVENTS } from '../../events/bossEvents';
import { InputManager } from '../GameObjects/InputManager';






export class Game extends Scene {

  #player: Player;

  #inputManager: InputManager;

  #boss: BossGate;

  #npcList: Npc[] = [];

  #activeAttackZone: GameObjects.Image;

  #attackZoneLife: number;


  #enviroment: MapElement[] = [];

  #npcSpawnTimer: Phaser.Time.TimerEvent;

  #buffSpawnTimer: Phaser.Time.TimerEvent;

  #buffList: MapBuff[] = [];


  #staticTextKills: Phaser.GameObjects.Text;



  #textScore: Phaser.GameObjects.Text;

  #score: number;


  #isGameOver: boolean;



  constructor() {
    super(SCENE_KEYS.MAIN_SCENE);
  }

  create() {
    this.#inputManager = new InputManager(this);

    this.#score = 0;


    this.add.image(this.scale.width / 2, this.scale.height / 2, ASSET_KEYS.GRASS);

    this.#boss = new BossGate(this, this.scale.width / 2, this.scale.height / 2);

    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.push(makeGravel(this, x, y));
      },
      [
        ...this.#enviroment.map(
          (env) => env.getBounds()
        ),
        this.#boss.hitbox
      ],

      100,
      3,
      { minx: 100, miny: 100, maxx: this.scale.width - 100, maxy: this.scale.height - 100 }
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#enviroment.push(makeLava(this, x, y));
      },
      [
        ...this.#enviroment.map(
          (env) => env.getBounds()
        ),
        this.#boss.hitbox
      ]
      ,
      100,
      6,
      { strict: true, minx: 100, miny: 100, maxx: this.scale.width - 100, maxy: this.scale.height - 100 }
    );

    spawnWithoutOverlap(
      (x, y) => {
        this.#player = new Player(this, x, y, ASSET_KEYS.PLAYER_IDLE_ANI_SHEET);
      },
      [
        ...this.#enviroment.map(
          (env) => env.getBounds()
        ),
        this.#boss.hitbox
      ],
      24,
      1,
      { maxx: this.scale.width - 24, maxy: this.scale.height - 24, always: true }
    );

    this.#player.initDebugGraphics(this, { [debugKeys.HITBOX]: false, [debugKeys.ATTACK]: false })


    this.#npcSpawnTimer = this.time.addEvent({
      delay: 3000,
      loop: true,
      callback: () => {
        spawnWithoutOverlap(
          (x, y) => {
            spawnWithParticle(this, x, y, 2000, (x, y) => {
              this.#npcList.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player.hitbox));
            });
          },
          this.#npcList.map((npc) => npc.hitbox),
          24, 1, { strict: true, minx: 24, miny: 24, maxx: this.scale.width - 24, maxy: this.scale.height - 24 }
        )
      }
    })

    this.#buffSpawnTimer = this.time.addEvent({
      delay: 10000,
      loop: true,
      callback: () => {
        const luck = PhaserMath.Between(0, 2);
        spawnWithoutOverlap(
          (x, y) => {
            this.#buffList.push(
              luck == 0 ?
                makeHealBuff(this, x, y)
                : luck == 1 ?
                  makeSpeedBuff(this, x, y)
                  :
                  makeFreezeBuff(this, x, y)
            );
          },
          [
            ...this.#enviroment.map(
              (env) => env.getBounds()
            ),
            this.#boss.hitbox
          ],
          24, 1, { strict: true, minx: 24, miny: 24, maxx: this.scale.width - 24, maxy: this.scale.height - 24 }
        )

      }
    })

    this.#activeAttackZone = this.add.image(0, 0, ASSET_KEYS.ATTACK_SHEET);
    this.#activeAttackZone.setDepth(5);
    this.#activeAttackZone.visible = false;


    this.#staticTextKills = this.add.text(20, this.scale.height - 50, 'SCORE:', MODERN_HUD_TEXT_CONFIG);
    this.#staticTextKills.setDepth(3);


    this.#textScore = this.add.text(this.#staticTextKills.x + this.#staticTextKills.width, this.scale.height - 50, "0", MODERN_HUD_TEXT_CONFIG);
    this.#textScore.setDepth(3);

    this.#player.events.on(PLAYER_EVENTS.ACTIVATE_DAMAGE, (args) => {
      this.#activeAttackZone.setFrame(FIRE_ORIENTED[args.ori].animation);
      this.#activeAttackZone.flipX = FIRE_ORIENTED[args.ori].flipX;
      this.#activeAttackZone.setPosition(args.coords.x, args.coords.y);
      console.log(this.#activeAttackZone.getBounds());
      console.log(args.coords);
      this.#activeAttackZone.visible = true;
      this.#attackZoneLife = 4;
    })

    this.#boss.events.on(BOSS_EVENTS.SUMMON_MINNION, (args) => {
      spawnWithoutOverlap(
        (x, y) => {
          spawnWithParticle(this, x, y, 200, (x, y) => {
            this.#npcList.push(new Npc(this, x, y, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#player.hitbox));

          })
        },
        [...this.#enviroment.map((env) => env.getBounds())],
        24,
        args.ammount, { strict: true, minx: 24, miny: 24, maxx: this.scale.width - 24, maxy: this.scale.height - 24 }
      )
    })

    this.#boss.events.on(BOSS_EVENTS.TELEPORT_PLAYER, (args) => {
      spawnWithoutOverlap(
        (x, y) => {
          this.#player.teleport(x, y);
        },
        [...this.#enviroment.map((env) => env.getBounds())],
        24,
        1, { maxx: this.scale.width - 30, maxy: this.scale.height - 30, minx: 30, miny: 30, always: true }
      )
    })




    globalEvent.on(GLOBAL_EVENTS.PLAYER_DEATH, () => {
      this.handleGameOver();
    })


    this.#isGameOver = false;

    this.scene.launch(SCENE_KEYS.HUD, { playerEvents: this.#player.events } as HudData);
  }



  update(time: number, delta: number): void {
    if (this.#isGameOver) return;
    let input = this.#inputManager.getInput();

    this.handleEnviromentChecks();

    this.handleBuffChecks();

    this.#player.performUpdate(delta, input.movement, input.attack);

    this.handleAttacks();

    if (this.#activeAttackZone.visible == true) {
      if (this.#attackZoneLife == 0) {
        this.#activeAttackZone.visible = false;
      } else {
        this.#attackZoneLife--;
      }
    }

    this.#npcList.forEach((npc) => {
      npc.target = this.#player.hitbox;
      npc.performUpdate(delta);
    });
  }


  handleGameOver(message?: string) {
    this.#isGameOver = true;
    //this.scene.pause();
    let text = this.add.text(this.scale.width / 2, this.scale.height / 2, message ?? "Game over", MODERN_HUD_TEXT_CONFIG).setOrigin(0.5);
    text.setDepth(10);
    this.#npcSpawnTimer.remove();
    this.#buffSpawnTimer.remove();

    this.input.keyboard?.once('keydown-Q', () => {
      this.#npcList.forEach((npc) => npc.destroy());
      this.#enviroment.forEach((env) => env.destroy());

      this.#npcList = [];
      this.#enviroment = [];
      this.#player.destroy();

      this.scene.restart();
    })
  }

  handleEnviromentChecks() {
    for (let enviroment of this.#enviroment) {
      if (Geom.Rectangle.Overlaps(enviroment.predictive ? this.#player.givePrediction() : this.#player.hitbox, enviroment.getBounds())) {
        enviroment.applyEffect(this.#player);
      }
    }
    if (Geom.Rectangle.Overlaps(this.#player.givePrediction(), this.#boss.hitbox)) {
      this.#player.affectSpeed(0, (og) => 0);
    }
  }

  handleBuffChecks() {
    for (let buff of this.#buffList) {
      if (Geom.Rectangle.Overlaps(this.#player.hitbox, buff.getBounds())) {
        if (buff.buffType == "FREEZE") {
          buff.applyEffect(this.#npcList);
        } else {
          buff.applyEffect([this.#player]);
        }
      }
    }
  }

  handleAttacks() {
    let attackBounds = this.#activeAttackZone.getBounds();

    for (let i = this.#npcList.length - 1; i >= 0; i--) {
      let npc = this.#npcList[i];

      if (this.#attackZoneLife == 4) {
        if (Geom.Rectangle.Overlaps(attackBounds, npc.hitbox)) {
          npc.applyDamage(1, () => {
            this.#score++;
            this.#textScore.setText(this.#score.toString());
            this.#npcList.splice(i, 1)
          });
          continue;
        }
      }

      if (Geom.Rectangle.Overlaps(npc.hitbox, this.#player.hitbox)) {
        if (npc.canAttack()) {
          this.#player.affectHealth(-1);
          npc.didAttack();
        }
      }
    }

    if (this.#attackZoneLife == 4 && Geom.Rectangle.Overlaps(attackBounds, this.#boss.hitbox)) {
      this.#boss.applyDamage(1, () => { this.handleGameOver("You win") });
    }
  }
}
