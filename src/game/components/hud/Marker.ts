
import * as Phaser from "phaser";

export class Marker extends Phaser.GameObjects.Container {
  private markX: number;
  private markY: number;
  private camX: number;
  private camY: number;

  private padding: number;

  private graphic: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, markx: number, marky: number) {

    super(scene, 0, 0);
    this.markX = markx;
    this.markY = marky;

    this.graphic = new Phaser.GameObjects.Graphics(scene, { fillStyle: { color: 0xff0000, alpha: 1 }, x: 0, y: 0 });
    this.graphic.fillStyle(0xff0000, 1);
    //this.graphic.fillCircle(0, 0, 10);
    this.graphic.fillTriangle(-5, -5, -5, 5, 10, 0);
    this.add([this.graphic]);
    scene.add.existing(this);
    this.depth = 3;
    this.padding = 20;
  }


  update(camx: number, camy: number, cameraW: number, cameraH: number): void {
    this.camX = camx;
    this.camY = camy;

    let differenceX = this.markX - this.camX;
    let differenceY = this.markY - this.camY;

    //console.log(camx, camy);
    // Calculate the angle in radians from the camera/screen to the objective
    // NOTE: we want the rotation to be in regards to camera center not top left, thats why we center it
    let radians = Math.atan2(differenceY - cameraH / 2, differenceX - cameraW / 2);

    // Convert radians to degrees and apply to the container
    this.angle = Phaser.Math.RadToDeg(radians);





    // the objective is visible so hide marker
    if (differenceX > this.padding && differenceX < cameraW - this.padding && differenceY > this.padding && differenceY < cameraH - this.padding) {
      this.visible = false;
      return;
    }

    let projectionX = Phaser.Math.Clamp(differenceX, this.padding, cameraW - 20);
    let projectionY = Phaser.Math.Clamp(differenceY, this.padding, cameraH - 20);

    this.visible = true;

    //console.log(differenceX, projectionX, differenceY, projectionY);


    this.setPosition(projectionX, projectionY);
  }
}
