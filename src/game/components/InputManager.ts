import { Input, Scene, Math as phaserMath, GameObjects } from "phaser";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps";


export class InputManager {

  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  inputVector: Phaser.Math.Vector2;

  scene: Scene;

  joyBase: GameObjects.Image;
  joyThumb: GameObjects.Image;
  activePointer: Input.Pointer | null;

  attackButton: GameObjects.Rectangle;

  joyLook = {
    up: false,
    down: false,
    left: false,
    right: false
  }

  attackOn: boolean;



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
    return this.cursors.right.isDown || this.wasd.D.isDown || this.joyLook.right;
  }

  getInput() {
    let playerx = this.isLeft() ? -1 : this.isRight() ? 1 : 0;
    let playery = this.isUp() ? -1 : this.isDown() ? 1 : 0;
    let attackCommand = this.cursors.space.isDown || this.attackOn;

    this.inputVector.set(playerx, playery);

    this.inputVector.normalize();
    return { movement: this.inputVector, attack: attackCommand }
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

    let deltax = pointer.x - this.joyBase.x;
    let deltay = pointer.y - this.joyBase.y;

    //deadzone check
    if (deltax < 20 && deltax > -20) {
      deltax = 0;
    }

    if (deltay < 20 && deltay > -20) {
      deltay = 0;
    }

    this.joyLook = {
      down: deltay > 0,
      up: deltay < 0,
      right: deltax > 0,
      left: deltax < 0
    };

    this.joyThumb.x = this.joyBase.x + phaserMath.Clamp(deltax, -this.joyBase.width * 0.2 / 2, this.joyBase.width * 0.2 / 2);
    this.joyThumb.y = this.joyBase.y + phaserMath.Clamp(deltay, -this.joyBase.height * 0.2 / 2, this.joyBase.height * 0.2 / 2);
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
      left: false
    };

  }


  constructor(scene: Scene, isDesktop: boolean) {
    if (!scene.input.keyboard) {
      throw new Error('Keyboard plugin is not enabled in this scene.');
    }

    this.scene = scene;

    this.inputVector = new phaserMath.Vector2(0, 0);
    this.cursors = scene.input.keyboard?.createCursorKeys();

    if (!isDesktop) {
      this.joyBase = scene.add.image(0, 0, ASSET_KEYS.JOYSTICKBASE).setScale(0.2).setVisible(false).setDepth(20).setScrollFactor(0);
      this.joyThumb = scene.add.image(0, 0, ASSET_KEYS.JOYSTICKTHUMB).setScale(0.2).setVisible(false).setDepth(20).setScrollFactor(0);


      //this.attackButton = scene.add.rectangle(scene.scale.width - 200, scene.scale.height - 200, 200, 100, 0xff0000, 0.4).setDepth(200).setScrollFactor(0);
      //

      this.attackButton = scene.add.circle(scene.scale.width - 70, scene.scale.height - 70, 50, 0xff0000, 0.5).setDepth(20).setScrollFactor(0);

      scene.add.image(scene.scale.width - 70, scene.scale.height - 70, ASSET_KEYS.ATTACK_SHEET).setDepth(20).setScrollFactor(0).setScale(2).setFrame(2);
      scene.input.on(Input.Events.POINTER_DOWN, this.placeJoystick, this);
      scene.input.on(Input.Events.POINTER_UP, this.removeJoystick, this);
      scene.input.on(Input.Events.POINTER_MOVE, this.dragDetection, this);

      this.attackButton.setInteractive();

      this.attackButton.on(Input.Events.GAMEOBJECT_POINTER_DOWN, (pointer, x, y, event) => { event.stopPropagation(); this.attackOn = true; console.log("rect") });
      this.attackButton.on(Input.Events.GAMEOBJECT_POINTER_UP, (x, y, z, event) => { event.stopPropagation(); this.attackOn = false });
    }



    this.wasd = scene.input.keyboard.addKeys({
      W: Input.Keyboard.KeyCodes.W,
      A: Input.Keyboard.KeyCodes.A,
      S: Input.Keyboard.KeyCodes.S,
      D: Input.Keyboard.KeyCodes.D,
    }) as {
      W: Input.Keyboard.Key;
      A: Input.Keyboard.Key;
      S: Input.Keyboard.Key;
      D: Input.Keyboard.Key;
    };



  }
}
