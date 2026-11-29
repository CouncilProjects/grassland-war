import {
  Input,
  Scene,
  Math as phaserMath,
  GameObjects,
  Scale,
  Game,
  Geom,
} from "phaser";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";
import { UINav } from "../../ui_html/UI-Controller";

export class InputManager {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    J: Phaser.Input.Keyboard.Key;
  };

  inputVector: Phaser.Math.Vector2;

  scene: Scene;

  joyBase: GameObjects.Image;
  joyThumb: GameObjects.Image;
  activePointer: Input.Pointer | null;

  attackButton: GameObjects.Container;

  joyLook = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  attackOn: boolean;

  bufferedAttack: boolean;
  bufferedAttackTimer: number;
  attackBufferTime: number = 250;

  isUp(): boolean {
    return this.cursors.up.isDown || this.wasd.W.isDown || this.joyLook.up;
  }

  isDown(): boolean {
    return this.cursors.down.isDown || this.wasd.S.isDown || this.joyLook.down;
  }
  isLeft(): boolean {
    return this.cursors.left.isDown || this.wasd.A.isDown || this.joyLook.left;
  }

  isRight(): boolean {
    return (
      this.cursors.right.isDown || this.wasd.D.isDown || this.joyLook.right
    );
  }

  getInputMovement() {
    let playerx = this.isLeft() ? -1 : this.isRight() ? 1 : 0;
    let playery = this.isUp() ? -1 : this.isDown() ? 1 : 0;

    this.inputVector.set(playerx, playery);

    this.inputVector.normalize();
    return this.inputVector;
  }

  getInputAttack() {
    let attackCommand =
      this.bufferedAttack ||
      this.cursors.space.isDown ||
      this.wasd.J.isDown ||
      this.attackOn;

    // if bufferedAttack was true it would be consumed first in the chain.

    if (this.bufferedAttack) {
      this.bufferedAttack = false;
      if (this.bufferedAttackTimer) {
        clearTimeout(this.bufferedAttackTimer);
      }
    }

    return attackCommand;
  }

  placeJoystick(pointer: Input.Pointer) {
    if (this.activePointer) return;
    this.activePointer = pointer;
    this.joyBase.setPosition(pointer.x, pointer.y);
    this.joyThumb.setPosition(pointer.x, pointer.y);
    this.joyThumb.setVisible(true);
    this.joyBase.setVisible(true);

    console.log("Touchdown");
  }

  dragDetection(pointer: Input.Pointer) {
    if (!this.activePointer || pointer.id != this.activePointer.id) return;
    let deltax = this.activePointer.x - this.joyBase.x;
    let deltay = this.activePointer.y - this.joyBase.y;

    let deadzone = 15;

    let distance = Math.hypot(deltax, deltay); // sqrt(a^2+b^2)
    let maxRad = this.joyBase.displayWidth / 2;

    // deadzone, no movement
    if (distance <= deadzone) {
      this.joyLook = {
        down: false,
        up: false,
        right: false,
        left: false,
      };
      this.joyThumb.setPosition(this.joyBase.x, this.joyBase.y);
      return;
    }

    // place thumb;

    let angle = Math.atan2(deltay, deltax);
    let maximumDistance = Math.min(distance, maxRad);

    this.joyThumb.x = this.joyBase.x + Math.cos(angle) * maximumDistance;
    this.joyThumb.y = this.joyBase.y + Math.sin(angle) * maximumDistance;

    let degrees = angle * (180 / Math.PI);

    // Now the area will be sliced into 8 sectors.
    // each covering 45 degrees, we will place a 22.5 degree offset so they "share the middle"

    let sector = Math.floor(((degrees + 22.5 + 360) % 360) / 45);

    this.joyLook = {
      right: sector === 0 || sector === 1 || sector === 7,
      down: sector === 1 || sector === 2 || sector === 3,
      left: sector === 3 || sector === 4 || sector === 5,
      up: sector === 5 || sector === 6 || sector === 7,
    };
  }

  removeJoystick(pointer: Input.Pointer) {
    if (!this.activePointer || this.activePointer.id != pointer.id) return;
    this.activePointer = null;
    this.joyBase.setVisible(false);
    this.joyThumb.setVisible(false);
    this.joyLook = {
      down: false,
      up: false,
      right: false,
      left: false,
    };
  }

  constructor(scene: Scene, isDesktop: boolean) {
    if (!scene.input.keyboard) {
      throw new Error("Keyboard plugin is not enabled in this scene.");
    }

    this.scene = scene;

    this.inputVector = new phaserMath.Vector2(0, 0);
    this.cursors = scene.input.keyboard?.createCursorKeys();

    if (!isDesktop) {
      this.joyBase = scene.add
        .image(0, 0, ASSET_KEYS.JOYSTICKBASE)
        .setScale(0.2)
        .setVisible(false)
        .setDepth(20)
        .setScrollFactor(0);
      this.joyThumb = scene.add
        .image(0, 0, ASSET_KEYS.JOYSTICKTHUMB)
        .setScale(0.2)
        .setVisible(false)
        .setDepth(20)
        .setScrollFactor(0);

      //this.attackButton = scene.add.rectangle(scene.scale.width - 200, scene.scale.height - 200, 200, 100, 0xff0000, 0.4).setDepth(200).setScrollFactor(0);

      this.attackButton = scene.add
        .container(scene.scale.width - 25, scene.scale.height - 25)
        .setDepth(20)
        .setScrollFactor(0);

      this.attackButton.add(scene.add.circle(0, 0, 25, 0xff0000, 0.5));
      this.attackButton.add(
        scene.add.image(0, 0, ASSET_KEYS.ATTACK_SHEET).setFrame(2),
      );

      scene.input.on(Input.Events.POINTER_DOWN, this.placeJoystick, this);
      scene.input.on(Input.Events.POINTER_UP, this.removeJoystick, this);
      scene.input.on(Input.Events.POINTER_MOVE, this.dragDetection, this);
      scene.input.on(
        Input.Events.POINTER_DOWN_OUTSIDE,
        this.placeJoystick,
        this,
      );
      scene.input.on(
        Input.Events.POINTER_UP_OUTSIDE,
        this.removeJoystick,
        this,
      );

      this.attackButton.setInteractive(
        new Geom.Circle(0, 0, 25),
        Geom.Circle.Contains,
      ); //a container does not have an area by default.

      this.scene.scale.on(Scale.Events.RESIZE, this.resizeAttackButton, this);
      this.resizeAttackButton();

      // @ts-ignore
      this.attackButton.on(
        Input.Events.GAMEOBJECT_POINTER_DOWN,
        (_pointer, _localx, _loacaly, event) => {
          event.stopPropagation();
          this.attackOn = true;
          this.bufferAttackCommand();
        },
      );
      //@ts-ignore
      this.attackButton.on(
        Input.Events.GAMEOBJECT_POINTER_UP,
        (_pointer, _localx, _loacaly, event) => {
          event.stopPropagation();
          this.attackOn = false;
        },
      );
    }

    this.wasd = scene.input.keyboard.addKeys({
      W: Input.Keyboard.KeyCodes.W,
      A: Input.Keyboard.KeyCodes.A,
      S: Input.Keyboard.KeyCodes.S,
      D: Input.Keyboard.KeyCodes.D,
      J: Input.Keyboard.KeyCodes.J,
    }) as {
      W: Input.Keyboard.Key;
      A: Input.Keyboard.Key;
      S: Input.Keyboard.Key;
      D: Input.Keyboard.Key;
      J: Input.Keyboard.Key;
    };

    scene.input.keyboard.on("keydown-SPACE", () => this.bufferAttackCommand());
    scene.input.keyboard.on("keydown-J", () => this.bufferAttackCommand());
  }

  bufferAttackCommand() {
    this.bufferedAttack = true;
    if (this.bufferedAttackTimer) {
      clearTimeout(this.bufferedAttackTimer);
    }

    this.bufferedAttackTimer = window.setTimeout(() => {
      console.log("buffered attack lost");
      this.bufferedAttack = false;
      clearTimeout(this.bufferedAttackTimer);
    }, this.attackBufferTime);
  }

  resizeAttackButton() {
    const settings = UINav.settingsMenu.currentSettings;
    const x = (settings.attackButtonX / 100) * this.scene.scale.width;
    const y = (settings.attackButtonY / 100) * this.scene.scale.height;
    this.attackButton.setPosition(x, y);

    // Also update the size if needed
    const circle = this.attackButton.getAt(0) as GameObjects.Arc;
    circle.setRadius(settings.attackButtonSize);

    // Update interactive area
    this.attackButton.setInteractive(
      new Geom.Circle(0, 0, settings.attackButtonSize),
      Geom.Circle.Contains,
    );
  }
}
