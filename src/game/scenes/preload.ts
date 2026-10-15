import { Input, Loader, Scene } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";
import { ASSET_KEYS, ASSETS, AUDIO_ASSETS, SPRITESHEETS, TILEMAP_ASSET_KEYS, TILEMAP_ASSETS } from "./asset_mappings/asset_maps";
import { ANIMATION_ASSETS } from "./asset_mappings/animation_map";



export class PreloadScene extends Scene {
  constructor() {
    super(SCENE_KEYS.PRELOAD);
  }

  preload() {
    this.add.image(this.scale.width / 2, this.scale.height / 2, ASSET_KEYS.GRASS);

    let text1 = this.add.text(this.scale.width / 2, this.scale.height / 2, "Loading...", { color: "#000000", fontSize: 15 }).setOrigin(0.5);

    let text2 = this.add.text(this.scale.width / 2, (this.scale.height / 2) + text1.height, "0/100", { color: '#f0f045', fontSize: 15 }).setOrigin(0.5);

    this.load.on(Loader.Events.PROGRESS, (progress) => {

      text2.setText(`${Math.floor(progress * 100)}% complete`);
      if (progress == 1) {
        console.log("Done");
        text1.setColor("#fff0f0");
        text1.setBackgroundColor("#0f0f0f");
        text1.setFontSize(20);
        text1.setText("press to start");
        this.input.addListener(Input.Events.POINTER_DOWN, () => {
          this.scene.start(SCENE_KEYS.MAIN_SCENE);
        })
      }
    })

    ASSETS.forEach((asset) => {
      this.load.image(asset.key, asset.path);
    });

    // INFO: source https://youtu.be/lmJdFa3-BIo
    this.load.image(TILEMAP_ASSET_KEYS.TILESET, TILEMAP_ASSETS[TILEMAP_ASSET_KEYS.TILESET]);
    this.load.tilemapTiledJSON(TILEMAP_ASSET_KEYS.TILEMAP, TILEMAP_ASSETS[TILEMAP_ASSET_KEYS.TILEMAP]);

    SPRITESHEETS.forEach((spritesheet) => {
      this.load.spritesheet({
        key: spritesheet.key,
        url: spritesheet.path,
        frameConfig: {
          frameWidth: spritesheet.fw,
          frameHeight: spritesheet.fh,
          margin: spritesheet.margin,
          spacing: spritesheet.spacing
        }
      })
    })

    //INFO: src https://docs.phaser.io/phaser/concepts/audio
    AUDIO_ASSETS.forEach((audioAsset) => {
      this.load.audio(audioAsset.key, audioAsset.path);
    });

  }

  create() {
    this.#createAnimations();
    //this.scene.start(SCENE_KEYS.MAIN_SCENE);
  }

  #createAnimations() {
    ANIMATION_ASSETS.forEach((anim) => {
      this.anims.create({
        key: anim.key,
        frameRate: anim.frameRate,
        repeat: anim.repeat,
        frames: this.anims.generateFrameNumbers(anim.source, {
          start: anim.start,
          end: anim.end
        })
      })
    })
  }
}
