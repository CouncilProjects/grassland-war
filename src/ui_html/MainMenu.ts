import { Game } from "phaser";
import { ASSET_KEYS } from "../game/scenes/asset_mappings/asset_maps";
import { SCENE_KEYS } from "../Scene_Keys";
import { UINav } from "./UI-Controller";

export class MainMenu {
  uiMenu: HTMLDivElement = document.getElementById(
    "UIMainMenu",
  ) as HTMLDivElement;
  startGameButton = document.getElementById(
    "startGameBtn",
  ) as HTMLButtonElement;
  startTutorialButton = document.getElementById(
    "startTutBtn",
  ) as HTMLButtonElement;
  progressBar = document.getElementById("progressBar") as HTMLProgressElement;
  progressLabelNoboot = document.getElementById(
    "progressLabelNOboot",
  ) as HTMLLabelElement;
  progressLabel = document.getElementById("progressLabel") as HTMLLabelElement;
  settingsButton = document.getElementById("settingsBtn") as HTMLButtonElement;
  achivemntsButton = document.getElementById("achiveBtn") as HTMLButtonElement;
  game: Game;
  activeMusic: any;
  gameSet: (g: Game) => void;
  setActiveMusic: (m: any) => void;

  constructor(
    showSettings: () => void,
    showAchivment: () => void,
    gameIsSet: (g: Game) => void,
    activeMusicSetter: (m: any) => void,
  ) {
    this.startGameButton.disabled = true;
    this.startTutorialButton.disabled = true;
    this.settingsButton.disabled = true;
    this.achivemntsButton.disabled = true;
    this.progressBar.hidden = true;

    window.addEventListener("phaserLoadProgress", ((e: CustomEvent) => {
      console.log(e.detail.progress);
      this.progressLabelNoboot.hidden = true;
      this.progressLabel.hidden = false;
      this.progressBar.hidden = false;
      this.progressBar.value = Math.floor(e.detail.progress * 100);
      this.progressBar.textContent = `${Math.floor(e.detail.progress * 100)}%`;
    }) as EventListener);

    window.addEventListener("phaserAssetsFullyLoaded", (() => {
      this.loadComplete();
    }) as EventListener);

    this.settingsButton.addEventListener("click", showSettings);

    this.achivemntsButton.addEventListener("click", showAchivment);

    this.gameSet = gameIsSet;
    this.setActiveMusic = activeMusicSetter;
  }

  loadComplete() {
    this.startGameButton.disabled = false;
    this.startTutorialButton.disabled = false;
    this.settingsButton.disabled = false;
    this.achivemntsButton.disabled = false;
    this.progressBar.hidden = true;
    this.progressLabel.hidden = true;

    this.startGameButton?.addEventListener("click", () => {
      this.game.scene.start(SCENE_KEYS.MAIN_SCENE);
      this.hideUiMenu();
    });

    this.startTutorialButton?.addEventListener("click", () => {
      this.game.scene.start(SCENE_KEYS.TUTORIAL);
      this.hideUiMenu();
    });
  }

  setGame(g: Game) {
    this.game = g;
    this.gameSet(g);
  }

  hideUiMenu() {
    this.uiMenu.style.display = "none";
  }

  showUImenu() {
    this.uiMenu.style.display = "flex";

    if (
      this.game &&
      this.game.sound &&
      this.game.cache.audio.exists(ASSET_KEYS.MENU_MUSIC)
    ) {
      if (this.game.sound.isPlaying(ASSET_KEYS.MENU_MUSIC)) return;

      this.game.sound.stopAll();

      // Play and capture the returned sound instance reference
      this.activeMusic = this.game.sound.add(ASSET_KEYS.MENU_MUSIC, {
        loop: true,
        volume:
          UINav.settingsMenu.currentSettings.masterVolume *
          UINav.settingsMenu.currentSettings.bgmVolume,
      });
      this.activeMusic.play();
      this.setActiveMusic(this.activeMusic);
    }
  }
}
