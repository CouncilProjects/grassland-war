import { activeMusic } from "./UI-Controller";

export type GameSettings = {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  difficulty: string;
  attackButtonSize: number;
  attackButtonX: number;
  attackButtonY: number;
};

export class SettingsMenu {
  private settingsMenu = document.getElementById(
    "ui-settings-menu",
  ) as HTMLDivElement;

  private masterVolInput = document.getElementById(
    "master-vol",
  ) as HTMLInputElement;
  private bgmVolInput = document.getElementById("bgm-vol") as HTMLInputElement;
  private sfxVolInput = document.getElementById("sfx-vol") as HTMLInputElement;
  private openAttackPosBtn = document.getElementById(
    "open-attack-pos-btn",
  ) as HTMLButtonElement;
  private closeAttackPosBtn = document.getElementById(
    "close-attack-pos-btn",
  ) as HTMLButtonElement;
  private attackPosPanel = document.getElementById(
    "ui-attack-pos-panel",
  ) as HTMLDivElement;
  private audioControlsAccordion = document.querySelector(
    ".settings-accordion",
  ) as HTMLDetailsElement;
  private difficultyField = document.getElementById("difficulty")
    ?.parentElement as HTMLDivElement;
  private difficultySelect = document.getElementById(
    "difficulty",
  ) as HTMLSelectElement;

  private atkSizeInput = document.getElementById(
    "atk-size",
  ) as HTMLInputElement;
  private atkXInput = document.getElementById("atk-x") as HTMLInputElement;
  private atkYInput = document.getElementById("atk-y") as HTMLInputElement;

  private atkSizeVal = document.getElementById(
    "atk-size-val",
  ) as HTMLSpanElement;
  private atkXVal = document.getElementById("atk-x-val") as HTMLSpanElement;
  private atkYVal = document.getElementById("atk-y-val") as HTMLSpanElement;

  private atkPreviewContainer = document.getElementById(
    "atk-preview-container",
  ) as HTMLDivElement;
  private atkPreviewCircle = document.getElementById(
    "atk-preview-circle",
  ) as HTMLDivElement;

  private saveBtn = document.querySelector(".save-btn") as HTMLButtonElement;
  private cancelBtn = document.querySelector(
    ".cancel-btn",
  ) as HTMLButtonElement;
  private exitBtn = document.querySelector(".exit-btn") as HTMLButtonElement;

  public currentSettings: GameSettings = {
    difficulty: "easy",
    masterVolume: 1,
    bgmVolume: 1,
    sfxVolume: 1,
    attackButtonSize: 25,
    attackButtonX: 90,
    attackButtonY: 90,
  };
  dirtyCopy: GameSettings;

  constructor(backToMenu: () => void) {
    this.loadSettins();
    this.setInputs(this.currentSettings);

    this.exitBtn.addEventListener("click", () => {
      if (this.audioControlsAccordion)
        this.audioControlsAccordion.hidden = false;
      if (this.difficultyField) this.difficultyField.hidden = false;
      this.openAttackPosBtn.hidden = false;
      this.attackPosPanel.hidden = true;
      backToMenu();
    });

    this.masterVolInput.addEventListener("input", (event: Event) => {
      const target = event.target as HTMLInputElement;
      this.currentSettings.masterVolume = Number(target.value) / 100;

      if (activeMusic) {
        activeMusic.volume =
          this.currentSettings.masterVolume * this.currentSettings.bgmVolume;
      }

      this.check();
    });

    this.bgmVolInput.addEventListener("input", (event: Event) => {
      const target = event.target as HTMLInputElement;
      this.currentSettings.bgmVolume = Number(target.value) / 100;

      if (activeMusic) {
        activeMusic.volume =
          this.currentSettings.masterVolume * this.currentSettings.bgmVolume;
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
      localStorage.setItem(
        "phaser-game-settings",
        JSON.stringify(this.currentSettings),
      );
      this.loadSettins();
      this.saveBtn.hidden = true;
      this.cancelBtn.hidden = true;
    });

    this.cancelBtn.addEventListener("click", () => {
      this.setInputs(this.dirtyCopy);
      this.saveBtn.hidden = true;
      this.cancelBtn.hidden = true;
    });

    this.atkSizeInput.addEventListener("input", (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.currentSettings.attackButtonSize = val;
      this.atkSizeVal.textContent = val.toString();
      this.updateAttackPreview();
      this.check();
    });

    this.atkXInput.addEventListener("input", (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.currentSettings.attackButtonX = val;
      this.atkXVal.textContent = val.toString();
      this.updateAttackPreview();
      this.check();
    });

    this.atkYInput.addEventListener("input", (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.currentSettings.attackButtonY = val;
      this.atkYVal.textContent = val.toString();
      this.updateAttackPreview();
      this.check();
    });

    this.openAttackPosBtn.addEventListener("click", () => {
      if (this.audioControlsAccordion)
        this.audioControlsAccordion.hidden = true;
      if (this.difficultyField) this.difficultyField.hidden = true;
      this.openAttackPosBtn.hidden = true;
      this.attackPosPanel.hidden = false;
      this.updateAttackPreview();
    });

    this.closeAttackPosBtn.addEventListener("click", () => {
      if (this.audioControlsAccordion)
        this.audioControlsAccordion.hidden = false;
      if (this.difficultyField) this.difficultyField.hidden = false;
      this.openAttackPosBtn.hidden = false;
      this.attackPosPanel.hidden = true;
    });
  }

  updateAttackPreview() {
    const size = this.currentSettings.attackButtonSize;
    const px = this.currentSettings.attackButtonX;
    const py = this.currentSettings.attackButtonY;

    // Set aspect ratio based on window
    const ratio = window.innerWidth / window.innerHeight;
    this.atkPreviewContainer.style.setProperty("--screen-ratio", `${ratio}`);

    // Calculate scale based on container size vs real screen width
    const previewSize = this.atkPreviewContainer.offsetWidth;
    const screenWidth = window.innerWidth;
    const scaleFactor = previewSize / screenWidth;
    this.atkPreviewContainer.style.setProperty(
      "--scale-factor",
      scaleFactor.toString(),
    );

    this.atkPreviewCircle.style.width = size * 2 * scaleFactor + "px";
    this.atkPreviewCircle.style.height = size * 2 * scaleFactor + "px";
    this.atkPreviewCircle.style.left = px + "%";
    this.atkPreviewCircle.style.top = py + "%";
  }

  setInputs(currentSettings: GameSettings) {
    this.masterVolInput.value = (
      this.currentSettings.masterVolume * 100
    ).toString();
    this.bgmVolInput.value = (this.currentSettings.bgmVolume * 100).toString();
    this.sfxVolInput.value = (this.currentSettings.sfxVolume * 100).toString();
    this.difficultySelect.value = this.currentSettings.difficulty;

    this.atkSizeInput.value = this.currentSettings.attackButtonSize.toString();
    this.atkXInput.value = this.currentSettings.attackButtonX.toString();
    this.atkYInput.value = this.currentSettings.attackButtonY.toString();

    this.atkSizeVal.textContent =
      this.currentSettings.attackButtonSize.toString();
    this.atkXVal.textContent = this.currentSettings.attackButtonX.toString();
    this.atkYVal.textContent = this.currentSettings.attackButtonY.toString();
    this.updateAttackPreview();
  }

  check() {
    if (
      JSON.stringify(this.dirtyCopy) != JSON.stringify(this.currentSettings)
    ) {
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
      try {
        const parsed = JSON.parse(local);
        this.currentSettings = {
          ...this.currentSettings,
          ...parsed,
        };
      } catch (e) {
        // fallback
      }
    }

    this.dirtyCopy = { ...this.currentSettings };
  }
}
