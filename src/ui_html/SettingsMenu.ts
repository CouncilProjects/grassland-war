import { activeMusic } from "./UI-Controller";

export type GameSettings = {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  difficulty: string;
}

export class SettingsMenu {
  private settingsMenu = document.getElementById("ui-settings-menu") as HTMLDivElement;

  private masterVolInput = document.getElementById("master-vol") as HTMLInputElement;
  private bgmVolInput = document.getElementById("bgm-vol") as HTMLInputElement;
  private sfxVolInput = document.getElementById("sfx-vol") as HTMLInputElement;
  private difficultySelect = document.getElementById("difficulty") as HTMLSelectElement;

  private saveBtn = document.querySelector(".save-btn") as HTMLButtonElement;
  private cancelBtn = document.querySelector(".cancel-btn") as HTMLButtonElement;
  private exitBtn = document.querySelector(".exit-btn") as HTMLButtonElement;

  public currentSettings: GameSettings = { difficulty: 'easy', masterVolume: 1, bgmVolume: 1, sfxVolume: 1 };
  dirtyCopy: GameSettings;


  constructor(backToMenu: () => void) {
    this.loadSettins();
    this.setInputs(this.currentSettings);

    this.masterVolInput.addEventListener("input", (event: Event) => {
      const target = event.target as HTMLInputElement;
      this.currentSettings.masterVolume = Number(target.value) / 100;

      if (activeMusic) {
        activeMusic.volume = this.currentSettings.masterVolume * this.currentSettings.bgmVolume;
      }

      this.check();
    });

    this.bgmVolInput.addEventListener("input", (event: Event) => {
      const target = event.target as HTMLInputElement;
      this.currentSettings.bgmVolume = Number(target.value) / 100;

      if (activeMusic) {
        activeMusic.volume = this.currentSettings.masterVolume * this.currentSettings.bgmVolume;
      }

      this.check();
    });

    this.sfxVolInput.addEventListener("input", (event: Event) => {
      const target = event.target as HTMLInputElement;
      this.currentSettings.sfxVolume = Number(target.value) / 100;
      this.check();
      console.log("SFX Volume changed:", this.currentSettings.sfxVolume);
    });

    this.difficultySelect.addEventListener("change", (event: Event) => {
      const target = event.target as HTMLSelectElement;
      this.currentSettings.difficulty = target.value;
      this.check();
      console.log("Difficulty changed:", this.currentSettings.difficulty);
    });

    // Hook up Save and Cancel buttons
    this.saveBtn.addEventListener("click", () => {
      localStorage.setItem("phaser-game-settings", JSON.stringify(this.currentSettings));
      this.loadSettins();
      this.saveBtn.hidden = true;
      this.cancelBtn.hidden = true;
    });

    this.cancelBtn.addEventListener("click", () => {
      this.setInputs(this.dirtyCopy);
      this.saveBtn.hidden = true;
      this.cancelBtn.hidden = true;
    });

    this.exitBtn.addEventListener('click', () => {
      backToMenu();
    });
  }

  setInputs(currentSettings: GameSettings) {
    this.masterVolInput.value = (this.currentSettings.masterVolume * 100).toString();
    this.bgmVolInput.value = (this.currentSettings.bgmVolume * 100).toString();
    this.sfxVolInput.value = (this.currentSettings.sfxVolume * 100).toString();
    this.difficultySelect.value = this.currentSettings.difficulty;
  }

  check() {
    if (JSON.stringify(this.dirtyCopy) != JSON.stringify(this.currentSettings)) {
      this.saveBtn.hidden = false;
      this.cancelBtn.hidden = false;
    }
  }

  show() {
    this.settingsMenu.hidden = false;
  }

  hide() {
    this.settingsMenu.hidden = true;
  }

  loadSettins() {
    let local = localStorage.getItem("phaser-game-settings");
    if (local != null) {
      this.currentSettings = JSON.parse(local) as GameSettings;
    }

    this.dirtyCopy = { ...this.currentSettings };
  }
}

