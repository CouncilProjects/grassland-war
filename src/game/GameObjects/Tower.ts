import * as Phaser from "phaser";
import { EntityHealth, HealthEventKeys } from "../components/EntityHealth";
import { CONFIG } from "../config";
import { ANIMATION_KEYS } from "../scenes/asset_mappings/animation_map";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";

export class Tower extends Phaser.GameObjects.Container {
  declare body: Phaser.Physics.Arcade.Body;
  #spawnFunction: () => void;
  #interval: number;
  #towerSprite: Phaser.GameObjects.Sprite;

  #isdead: boolean;

  #healthComponent: EntityHealth;

  lastAttackId: number;

  onDeath: () => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    hp: number,
    spawnMinion: () => void,
  ) {
    super(scene, x, y);
    this.#spawnFunction = spawnMinion;
    this.#interval = 0;
    this.#isdead = false;
    this.depth = CONFIG.DEPTH_TOWER;

    this.scene.add.existing(this);
    this.scene.physics.add.existing(this, true);
    this.body.setSize(40, 100);

    this.#towerSprite = scene.add.sprite(0, 0, ASSET_KEYS.TOWER_SHEET);
    this.#healthComponent = new EntityHealth(
      scene,
      -this.#towerSprite.width / 2,
      -(this.#towerSprite.height / 2) - 24,
      { max: hp, width: this.#towerSprite.width, color: 0xff0000 },
    );
    this.add([this.#towerSprite, this.#healthComponent.bar]);
    this.#towerSprite.play(ANIMATION_KEYS.TOWER.NORMAL);
    this.#towerSprite.setFrame(Phaser.Math.Between(0, 15));

    this.#healthComponent.on(HealthEventKeys.DEATH, () => {
      this.markDeath();
      if (this.onDeath) {
        this.onDeath();
      }
    });

    // INFO: this.bounds.x-this.body.x is the offset for x, same for y
    this.body.setOffset(12, -18);

    this.lastAttackID = 0;

    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    });
  }

  get lastAttackID() {
    return this.lastAttackId;
  }

  set lastAttackID(id: number) {
    this.lastAttackId = id;
  }

  update(time: number, delta: number): void {
    if (this.#isdead) return;

    this.#interval -= delta;
    if (this.#interval <= 0) {
      this.#spawnFunction();
      this.#interval = CONFIG.TOWER_SPAWN_INTERVAL;
    }
  }

  public applyDamage(dam: number, onDeath?: () => void) {
    if (onDeath) {
      this.onDeath = onDeath;
    }
    this.#healthComponent.current -= dam;
  }

  markDeath() {
    this.#isdead = true;
    this.remove(this.#healthComponent.bar);
    this.#towerSprite.once(Phaser.Animations.Events.ANIMATION_REPEAT, () => {
      this.#towerSprite.play(ANIMATION_KEYS.TOWER.DESTROY);
      this.#towerSprite.once(
        Phaser.Animations.Events.ANIMATION_COMPLETE,
        () => {
          this.body.enable = false;
        },
      );
    });
  }

  get deathStatus() {
    return this.#isdead;
  }
}
