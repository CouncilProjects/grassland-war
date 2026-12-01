import { Game } from "phaser";
import { MainMenu } from "./MainMenu.ts";
import { SettingsMenu } from "./SettingsMenu";
import { HighScoreScreen } from "./HighScoreScreen.ts";
import { DOMTimerLabel } from "./DOMTimerLabel.ts";
import { AchievementsMenu } from "./AchievementsMenu.ts";
import { EnchantmentMenu } from "./EnchantmentMenu.ts";
import { ASSET_KEYS } from "../game/scenes/asset_mappings/asset_maps.ts";
export let game: Game;
export let activeMusic: any;

class UINavigator {
  mainMenu: MainMenu;
  settingsMenu: SettingsMenu;
  highscoreScreen: HighScoreScreen;
  timerLabel: DOMTimerLabel;
  achiveMenu: AchievementsMenu;
  progressionMenu: EnchantmentMenu;

  constructor() {
    console.log("construction");

    this.mainMenu = new MainMenu(
      this.goToSettingsMenu,
      this.goToAchivmentMenu,
      (g) => {
        game = g;
        this.playMusic();
      },
      (m) => {
        activeMusic = m;
      },
    );

    // Listen for global game ready event to set game reference cleanly without circular imports
    window.addEventListener("phaserAssetsFullyLoaded", ((e: CustomEvent) => {
      if (e.detail && e.detail.game) {
        this.mainMenu.setGame(e.detail.game);
      }
    }) as EventListener);

    this.settingsMenu = new SettingsMenu(this.goToMainMenu);
    this.highscoreScreen = new HighScoreScreen(this.goToMainMenu);
    this.progressionMenu = new EnchantmentMenu(this.goToAchivmentMenu);
    this.timerLabel = new DOMTimerLabel("game-timer");
    this.achiveMenu = new AchievementsMenu(
      this.goToMainMenu,
      this.goToProgressionMenu,
    );

    this.goToMainMenu();
  }

  goToMainMenu = () => {
    this.settingsMenu.hide();
    this.timerLabel.hide();
    this.achiveMenu.hide();
    this.progressionMenu.hide();
    this.mainMenu.showUImenu();
  };

  goToProgressionMenu = () => {
    this.mainMenu.hideUiMenu();
    this.timerLabel.hide();
    this.settingsMenu.hide();
    this.achiveMenu.hide();
    this.progressionMenu.show();
  };

  goToSettingsMenu = () => {
    this.mainMenu.hideUiMenu();
    this.timerLabel.hide();
    this.achiveMenu.hide();
    this.progressionMenu.hide();
    this.settingsMenu.show();
  };

  goToAchivmentMenu = () => {
    this.mainMenu.hideUiMenu();
    this.settingsMenu.hide();
    this.timerLabel.hide();
    this.progressionMenu.hide();
    this.achiveMenu.show();
  };

  informUpdate = () => {
    let update = document.getElementById("update-toast");
    update?.classList.remove("hidden");
  };

  playMusic() {
    if (!game || !game.sound || !game.cache.audio.exists(ASSET_KEYS.MENU_MUSIC))
      return;

    // Check if web audio context needs unlocking/resuming
    const soundManager = game.sound as any;
    if (soundManager.context && soundManager.context.state === "suspended") {
      soundManager.context.resume();
    }

    activeMusic = game.sound.add(ASSET_KEYS.MENU_MUSIC, {
      loop: true,
      volume:
        this.settingsMenu.currentSettings.masterVolume *
        this.settingsMenu.currentSettings.bgmVolume,
    });
    activeMusic.play();
  }
}

export const UINav = new UINavigator();

const CHANCE_BAG_KEY = "phaser-chance-bag";
const CHANCE_BAG_SIZE = 10;
const CHANCE_TRUE_COUNT = 1;

function shuffleBag(bag: boolean[]): boolean[] {
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function makeChanceBag(): boolean[] {
  if (localStorage.getItem("Phaser-firstTime-flag") == null) {
    localStorage.setItem("Phaser-firstTime-flag", String(false));
    return [false, false, true]; // make sure a first time player experiences reaper in the 3rd try.
  }
  const bag = Array.from(
    { length: CHANCE_BAG_SIZE },
    (_, i) => i < CHANCE_TRUE_COUNT,
  );
  return shuffleBag(bag);
}

function loadChanceBag(): boolean[] {
  const stored = localStorage.getItem(CHANCE_BAG_KEY);
  if (stored == null) {
    const bag = makeChanceBag();
    localStorage.setItem(CHANCE_BAG_KEY, JSON.stringify(bag));
    return bag;
  }

  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as boolean[];
    }
  } catch {
    // fall through and remake
  }

  const bag = makeChanceBag();
  localStorage.setItem(CHANCE_BAG_KEY, JSON.stringify(bag));
  return bag;
}

export function getChance(): boolean {
  let bag = loadChanceBag();
  const index = Math.floor(Math.random() * bag.length);
  const result = bag.splice(index, 1)[0];

  //INFO: remake the bag, whenever its empty or the reaper token has been expended previously
  // this, will make sure there is atleast 1 run between reaper appearances.

  if ((result == false && !bag.some((bool) => bool)) || bag.length === 0) {
    bag = makeChanceBag();
  }

  localStorage.setItem(CHANCE_BAG_KEY, JSON.stringify(bag));
  return result;
}

export const ACHIVMENTS_KEY = "phaser-achivments";

export type AchivementKey =
  | "beatEasy"
  | "beatMedium"
  | "beatHard"
  | "killedReaper"
  | "lightning30"
  | "heal30"
  | "clutch1Hp";
