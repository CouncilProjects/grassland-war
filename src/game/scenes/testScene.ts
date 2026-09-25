import { Physics, Scene } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";
import { Player } from "../GameObjects/Player";
import { ASSET_KEYS } from "./asset_mappings/asset_maps";
import { InputManager } from "../GameObjects/InputManager";
import { PLAYER_EVENTS } from "../../events/playerEvents";
import { FIRE_ORIENTED } from "./asset_mappings/oriantation_ani_map";
import { makeGravel, makeLava, MapElement } from "../GameObjects/MapElement";
import { Npc } from "../GameObjects/Npc";
import { makeFreezeBuff, makeHealBuff, makeSpeedBuff, MapBuff } from "../GameObjects/MapBuff";
import { EnviromentAffectable } from "../GameObjects/Interfaces";



export class TestScene extends Scene {
  constructor() {
    super(SCENE_KEYS.TEST);
  }

  #inpManager: InputManager;

  #testSubject: Player;

  #testSubject2: Player;

  #testSubject3: Npc[] = [];

  #attack: Physics.Arcade.Image;

  #lava: MapElement[] = [];

  #gravel: MapElement[] = [];

  buffs: MapBuff[] = [];
  speed: MapBuff;
  freeze: MapBuff;

  create() {
    this.add.image(this.scale.width / 2, this.scale.height / 2, ASSET_KEYS.GRASS);
    this.#inpManager = new InputManager(this);
    this.#testSubject = new Player(this, 200, 200, ASSET_KEYS.PLAYER_IDLE_ANI_SHEET);

    this.#testSubject2 = new Player(this, 300, 200, ASSET_KEYS.PLAYER_IDLE_ANI_SHEET);


    this.#testSubject.initDebugGraphics(this, { att: true })
    this.physics.world.defaults.debugShowBody = true;
    this.physics.world.defaults.bodyDebugColor = 0xff00ff;

    this.#attack = this.physics.add.image(0, 0, ASSET_KEYS.ATTACK_SHEET, 0);
    this.#attack.disableBody(false, true);

    this.physics.add.overlap(this.#attack, this.#testSubject2, (attack, test2) => {
      console.log("hit");
    })

    this.#lava.push(makeLava(this, 30, 400));

    this.#gravel.push(makeGravel(this, 300, 400));

    this.physics.add.collider(this.#testSubject, this.#lava);

    this.physics.add.overlap(this.#testSubject, this.#gravel, (player, gravel) => {
      console.log("GRAVE:OVERRLAP");
      (gravel as MapElement).applyEffect((player as Player));
    })

    this.#testSubject.events.on(PLAYER_EVENTS.ACTIVATE_DAMAGE, (args) => {
      let gra = this.add.graphics({ lineStyle: { color: 0x0f0fff, width: 2, alpha: 1 } });
      gra.strokeRect(args.coords.x, args.coords.y, args.coords.width, args.coords.height);


      this.#attack.setFrame(FIRE_ORIENTED[args.ori].animation);
      this.#attack.flipX = FIRE_ORIENTED[args.ori].flipX;

      // since this is a recycled attack using reset immidiatelly syncs display and physics world.
      this.#attack.enableBody(true, args.coords.centerX, args.coords.centerY, true, true);
    })

    this.#testSubject.events.on(PLAYER_EVENTS.DEACTIVATE_DAMAGE, () => {
      this.#attack.disableBody(true, true);
    })

    this.buffs.push(
      ...[
        makeHealBuff(this, 40, 60),
        makeFreezeBuff(this, 70, 60),
        makeSpeedBuff(this, 90, 60)
      ]
    )

    this.physics.add.overlap(this.#testSubject, this.buffs, (player, buff) => {
      (buff as MapBuff).applyEffect((buff as MapBuff).buffType == "FREEZE" ? this.#testSubject3 : [this.#testSubject]);
    })

    this.#testSubject3.push(new Npc(this, 300, 300, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#testSubject));
    this.time.addEvent({
      delay: 200000,
      loop: true,
      callback: () => {
        this.#testSubject3.push(new Npc(this, 200, 300, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#testSubject))
      }
    })

    this.#testSubject3.push(new Npc(this, 300, 100, ASSET_KEYS.NPC_WALK_ANI_SHEET, this.#testSubject));


    this.physics.add.overlap(this.#testSubject, this.#testSubject3, (pl, np) => {
      if ((np as Npc).canAttack()) {
        (pl as Player).affectHealth(-1);
        (np as Npc).didAttack();
      }
    })

    this.physics.add.overlap(this.#attack, this.#testSubject3, (at, np) => {
      np.destroy();
    })

    this.scene.launch(SCENE_KEYS.HUD);
  }

  update(time: number, delta: number): void {
    let inp = this.#inpManager.getInput();

    if (this.#attack.body?.enable) {
      this.#attack.body.enable = false;
    }


    this.#testSubject.performUpdate(delta, inp.movement, inp.attack);
  }
}
