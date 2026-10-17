import { Game } from "phaser";
import { getGame } from "./main";
import { SCENE_KEYS } from "./Scene_Keys";
import { ASSET_KEYS } from "./game/scenes/asset_mappings/asset_maps";

let game: Game;

console.log("hello");
let startGameButton = document.getElementById("startGameBtn") as HTMLButtonElement;
let startTutorialButton = document.getElementById("startTutBtn") as HTMLButtonElement;
let uiMenu: HTMLDivElement = document.getElementById("UIMainMenu") as HTMLDivElement;
let progressBar = document.getElementById("progressBar") as HTMLProgressElement;
let progressLabelNoboot = document.getElementById("progressLabelNOboot") as HTMLLabelElement;
let progressLabel = document.getElementById("progressLabel") as HTMLLabelElement;
startGameButton.hidden = true;
startTutorialButton.hidden = true;
progressBar.hidden = true;

export function showUImenu() {
  uiMenu.style.display = 'flex';
  if (game) {
    console.log(game.sound.isPlaying(ASSET_KEYS.MENU_MUSIC));
    if (game.sound.isPlaying(ASSET_KEYS.MENU_MUSIC)) return;
    game.sound.stopAll();
    game.sound.play(ASSET_KEYS.MENU_MUSIC);
  }
}

showUImenu();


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


