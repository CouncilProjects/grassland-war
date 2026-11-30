import { Input, Loader, Scene } from "phaser";
import { SCENE_KEYS } from "../../Scene_Keys";
import {
  ASSET_KEYS,
  ASSETS,
  AUDIO_ASSETS,
  SPRITESHEETS,
  TILEMAP_ASSET_KEYS,
  TILEMAP_ASSETS,
} from "./asset_mappings/asset_maps";
import { ANIMATION_ASSETS } from "./asset_mappings/animation_map";
import { highscoreScreen } from "../../ui_html/UI-Controller";

export class PreloadScene extends Scene {
  constructor() {
    super(SCENE_KEYS.PRELOAD);
  }

  preload() {
    //this.add.image(this.scale.width / 2, this.scale.height / 2, ASSET_KEYS.GRASS);

    // send loading progress to the DOM ui
    this.load.on(Loader.Events.PROGRESS, (progress) => {
      window.dispatchEvent(
        new CustomEvent("phaserLoadProgress", {
          detail: { progress: progress },
        }),
      );
    });

    this.load.on("complete", () => {
      window.dispatchEvent(
        new CustomEvent("phaserAssetsFullyLoaded", {
          detail: { game: this.game },
        }),
      );
    });

    ASSETS.forEach((asset) => {
      this.load.image(asset.key, asset.path);
    });

    // INFO: source https://youtu.be/lmJdFa3-BIo
    this.load.image(
      TILEMAP_ASSET_KEYS.TILESET,
      TILEMAP_ASSETS[TILEMAP_ASSET_KEYS.TILESET],
    );
    this.load.tilemapTiledJSON(
      TILEMAP_ASSET_KEYS.TILEMAP,
      TILEMAP_ASSETS[TILEMAP_ASSET_KEYS.TILEMAP],
    );

    this.load.bitmapFont(
      ASSET_KEYS.BITMAPFONT,
      "/assets/fonts/poke.png",
      "/assets/fonts/poke.fnt",
    );

    SPRITESHEETS.forEach((spritesheet) => {
      this.load.spritesheet({
        key: spritesheet.key,
        url: spritesheet.path,
        frameConfig: {
          frameWidth: spritesheet.fw,
          frameHeight: spritesheet.fh,
          margin: spritesheet.margin,
          spacing: spritesheet.spacing,
        },
      });
    });

    //INFO: src https://docs.phaser.io/phaser/concepts/audio
    AUDIO_ASSETS.forEach((audioAsset) => {
      this.load.audio(audioAsset.key, audioAsset.path);
    });

    this.load.on(Loader.Events.LOAD_ERROR, (fileObj) => {
      if (
        AUDIO_ASSETS.some(
          (a) => a.path === fileObj.key || fileObj.url?.includes("audio"),
        )
      ) {
        console.warn("Audio file failed to load:", fileObj.url);
        alert(
          "Music/Audio won't play; it's probably not supported yet on this system.",
        );
      }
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
          end: anim.end,
        }),
      });
    });
  }
}
