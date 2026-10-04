import { Input, Scene, Math } from "phaser";


export class InputManager {

  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  isUp(): boolean {
    return this.cursors.up.isDown || this.wasd.W.isDown;
  }

  isDown(): boolean {
    return this.cursors.down.isDown || this.wasd.S.isDown;
  }
  isLeft(): boolean {
    return this.cursors.left.isDown || this.wasd.A.isDown;
  }

  isRight(): boolean {
    return this.cursors.right.isDown || this.wasd.D.isDown;
  }

  getInput() {
    let playerx = this.isLeft() ? -1 : this.isRight() ? 1 : 0;
    let playery = this.isUp() ? -1 : this.isDown() ? 1 : 0;
    let attackCommand = this.cursors.space.isDown;

    let inputVec = new Math.Vector2(playerx, playery);

    inputVec.normalize();
    return { movement: inputVec, attack: attackCommand }
  }


  constructor(scene: Scene) {
    if (!scene.input.keyboard) {
      throw new Error('Keyboard plugin is not enabled in this scene.');
    }

    this.cursors = scene.input.keyboard?.createCursorKeys();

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
