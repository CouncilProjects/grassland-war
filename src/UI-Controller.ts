import { Game } from "phaser";
import { getGame } from "./main";
import { SCENE_KEYS } from "./Scene_Keys";
import { ASSET_KEYS } from "./game/scenes/asset_mappings/asset_maps";

let game: Game;
let activeMusic;

console.log("hello");
let startGameButton = document.getElementById("startGameBtn") as HTMLButtonElement;
let startTutorialButton = document.getElementById("startTutBtn") as HTMLButtonElement;
let uiMenu: HTMLDivElement = document.getElementById("UIMainMenu") as HTMLDivElement;
let progressBar = document.getElementById("progressBar") as HTMLProgressElement;
let progressLabelNoboot = document.getElementById("progressLabelNOboot") as HTMLLabelElement;
let progressLabel = document.getElementById("progressLabel") as HTMLLabelElement;
let settingsButton = document.getElementById("settingsBtn") as HTMLButtonElement;
let settingsMenu = document.getElementById("ui-settings-menu") as HTMLDivElement;



startGameButton.hidden = true;
startTutorialButton.hidden = true;
progressBar.hidden = true;

export function showUImenu() {
  settingsMenu.hidden = true;

  uiMenu.style.display = 'flex';

  if (game && game.sound && game.cache.audio.exists(ASSET_KEYS.MENU_MUSIC)) {
    if (game.sound.isPlaying(ASSET_KEYS.MENU_MUSIC)) return;

    game.sound.stopAll();

    // Play and capture the returned sound instance reference
    activeMusic = game.sound.add(ASSET_KEYS.MENU_MUSIC, {
      loop: true,
      volume: currentSettings.masterVolume * currentSettings.bgmVolume
    });
    activeMusic.play();
  }
}

showUImenu();

function showSettingsMenu() {
  uiMenu.style.display = 'none';
  settingsMenu.hidden = false;
}

settingsButton.addEventListener('click', showSettingsMenu);

let soundDecoded = false;

window.addEventListener('phaserLoadProgress', ((e: CustomEvent) => {
  console.log(e.detail.progress);
  progressLabelNoboot.hidden = true;
  progressLabel.hidden = false;
  progressBar.hidden = false;
  progressBar.value = Math.floor(e.detail.progress * 100);
  progressBar.textContent = `${Math.floor(e.detail.progress * 100)}%`
  //progressLabel.textContent = `Loading ${Math.floor(e.detail.progress) * 100}% complete`;
}) as EventListener);

window.addEventListener('phaserAssetsFullyLoaded', ((e: CustomEvent) => {
  loadComplete();
  //progressLabel.textContent = `Loading ${Math.floor(e.detail.progress) * 100}% complete`;
}) as EventListener);


function loadComplete() {
  startGameButton.hidden = false;
  startTutorialButton.hidden = false;
  progressBar.hidden = true;
  progressLabel.textContent = "Asset load complete"
  game = getGame();

  startGameButton?.addEventListener("click", () => {
    game.scene.start(SCENE_KEYS.MAIN_SCENE);
    console.log(uiMenu);
    uiMenu.style.display = 'none';
  });

  startTutorialButton?.addEventListener("click", () => {
    game.scene.start(SCENE_KEYS.TUTORIAL);
    uiMenu.style.display = 'none';
  });
}




const masterVolInput = document.getElementById("master-vol") as HTMLInputElement;
const bgmVolInput = document.getElementById("bgm-vol") as HTMLInputElement;
const sfxVolInput = document.getElementById("sfx-vol") as HTMLInputElement;
//const difficultySelect = document.getElementById("difficulty") as HTMLSelectElement;

const saveBtn = document.querySelector(".save-btn") as HTMLButtonElement;
const cancelBtn = document.querySelector(".cancel-btn") as HTMLButtonElement;
const exitBtn = document.querySelector(".exit-btn") as HTMLButtonElement;


type GameSettings = {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  difficulty: string;
}

export let currentSettings: GameSettings = { difficulty: 'easy', masterVolume: 1, bgmVolume: 1, sfxVolume: 1 };
let dirtyCopy: GameSettings;
function loadSettins() {
  let local = localStorage.getItem("phaser-game-settings")
  if (local != null) {
    currentSettings = JSON.parse(local) as GameSettings;
  }

  dirtyCopy = { ...currentSettings };
}




function check() {
  console.log("called");
  if (JSON.stringify(dirtyCopy) != JSON.stringify(currentSettings)) {
    saveBtn.hidden = false;
    cancelBtn.hidden = false;
  }
}

loadSettins();

function setInputs(currentSettings: GameSettings) {
  masterVolInput.value = (currentSettings.masterVolume * 100).toString();
  bgmVolInput.value = (currentSettings.bgmVolume * 100).toString();
  sfxVolInput.value = (currentSettings.sfxVolume * 100).toString();
  //difficultySelect.value = currentSettings.difficulty;
}

masterVolInput.addEventListener("input", (event: Event) => {
  const target = event.target as HTMLInputElement;
  currentSettings.masterVolume = Number(target.value) / 100;

  if (activeMusic) {
    activeMusic.volume = currentSettings.masterVolume * currentSettings.bgmVolume;
  }

  check();
});

bgmVolInput.addEventListener("input", (event: Event) => {
  const target = event.target as HTMLInputElement;
  currentSettings.bgmVolume = Number(target.value) / 100;

  if (activeMusic) {
    activeMusic.volume = currentSettings.masterVolume * currentSettings.bgmVolume;
  }

  check();
});

sfxVolInput.addEventListener("input", (event: Event) => {
  const target = event.target as HTMLInputElement;
  currentSettings.sfxVolume = Number(target.value) / 100;
  check();
  console.log("SFX Volume changed:", currentSettings.sfxVolume);
});

/*
difficultySelect.addEventListener("change", (event: Event) => {
  const target = event.target as HTMLSelectElement;
  currentSettings.difficulty = target.value;
  check();
  console.log("Difficulty changed:", currentSettings.difficulty);
});
*/

// 4. Hook up Save and Cancel buttons
saveBtn.addEventListener("click", () => {
  // Save to localStorage or send to backend
  localStorage.setItem("gameSettings", JSON.stringify(currentSettings));
  loadSettins();
  saveBtn.hidden = true;
  cancelBtn.hidden = true;

  // TODO: Hide settings menu / resume game
});

cancelBtn.addEventListener("click", () => {
  setInputs(dirtyCopy);
  saveBtn.hidden = true;
  cancelBtn.hidden = true;

  // TODO: Hide settings menu / resume game
});

exitBtn.addEventListener('click', () => {
  showUImenu();
})

export class DOMTimerLabel {
  timerElement;
  seconds;
  constructor(elementId: string) {
    this.timerElement = document.getElementById(elementId) as HTMLDivElement;
    this.seconds = 0;
  }

  // Reveal the timer element
  reveal() {
    this.timerElement.classList.remove('hidden');
  }

  // Hide the timer element
  hide() {
    console.log("hiding");
    this.timerElement.classList.add('hidden');
  }

  // Adds +1 to seconds and updates the display (called by Phaser)
  increment() {
    this.seconds++;
    this.updateDisplay();
  }

  // Reset the timer back to 0
  reset() {
    this.seconds = 0;
    this.updateDisplay();
  }

  // Converts total seconds into H:MM:SS and updates the DOM text
  updateDisplay() {
    this.timerElement.textContent = `Time: ${this.formatDisplay()}`;
  }

  formatDisplay(custom?: number) {
    const hrs = Math.floor(this.seconds / 3600);
    const mins = Math.floor((this.seconds % 3600) / 60);
    const secs = this.seconds % 60;

    // Zero-pad minutes and seconds so they always show 2 digits (e.g., 05 instead of 5)
    const formattedMins = String(mins).padStart(2, '0');
    const formattedSecs = String(secs).padStart(2, '0');

    return `${hrs}:${formattedMins}:${formattedSecs}`;
  }
}

export class HighScoreScreen {
  private screen: HTMLElement;
  private prevTimeSpan: HTMLElement;
  private newTimeSpan: HTMLElement;
  private difficultySpan: HTMLElement;
  private menuBtn: HTMLButtonElement;
  private restartBtn: HTMLButtonElement;

  private onMenuClick: (() => void) | null = null;
  private onRestartClick: (() => void) | null = null;

  constructor() {
    // Target elements with type assertions
    this.screen = document.getElementById('HighScore') as HTMLElement;
    this.prevTimeSpan = document.getElementById('prev-time-span') as HTMLElement;
    this.newTimeSpan = document.getElementById('new-time-span') as HTMLElement;
    this.difficultySpan = document.getElementById('difficulty-span') as HTMLElement;
    this.menuBtn = document.getElementById('menu-btn') as HTMLButtonElement;
    this.restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;

    this.initListeners();
  }

  // Reveal the screen and populate dynamic values
  public show(prevTime: string, newTime: string, difficulty: string): void {
    this.prevTimeSpan.textContent = prevTime;
    this.newTimeSpan.textContent = newTime;
    this.difficultySpan.textContent = difficulty;

    this.screen.classList.remove('hidden');
  }

  // Hide the highscore screen
  public hide(): void {
    this.screen.classList.add('hidden');
  }

  // Hook up button click event listeners
  private initListeners(): void {
    this.menuBtn.addEventListener('click', () => {
      if (this.onMenuClick) {
        this.onMenuClick();
      }
    });

    this.restartBtn.addEventListener('click', () => {
      if (this.onRestartClick) {
        this.onRestartClick();
      }
    });
  }

  // Assign action callbacks from your UI Controller / Game Scene
  public setCallbacks(menuCallback: () => void, restartCallback: () => void): void {
    this.onMenuClick = menuCallback;
    this.onRestartClick = restartCallback;
  }
}

export let highscoreScreen = new HighScoreScreen();
highscoreScreen.hide();
highscoreScreen.setCallbacks(() => {
  highscoreScreen.hide();
  game.scene.getScene(SCENE_KEYS.MAIN_SCENE).scene.stop();
  game.scene.getScene(SCENE_KEYS.HUD).scene.stop();
  showUImenu();
},
  () => {
    highscoreScreen.hide();
    game.scene.getScene(SCENE_KEYS.MAIN_SCENE).scene.restart();
  }
)
