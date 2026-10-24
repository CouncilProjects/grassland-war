import { Game } from "phaser";
import { MainMenu } from "./MainMenu.ts";
import { SettingsMenu } from "./SettingsMenu";
import { HighScoreScreen } from "./HighScoreScreen.ts";
import { DOMTimerLabel } from './DOMTimerLabel.ts'
import { AchievementsMenu } from "./AchievementsMenu.ts";
export let game: Game;
export let activeMusic;



class UINavigator {
  mainMenu: MainMenu;
  settingsMenu: SettingsMenu;
  highscoreScreen: HighScoreScreen;
  timerLabel: DOMTimerLabel;
  achiveMenu: AchievementsMenu;


  constructor() {
    console.log("construction");
    this.mainMenu = new MainMenu(this.goToSettingsMenu, this.goToAchivmentMenu, (g) => { game = g }, (m) => { activeMusic = m; });

    this.settingsMenu = new SettingsMenu(this.goToMainMenu);
    this.highscoreScreen = new HighScoreScreen(this.goToMainMenu);
    this.timerLabel = new DOMTimerLabel("game-timer");
    this.achiveMenu = new AchievementsMenu(this.goToMainMenu);


    this.goToMainMenu();
  }

  goToMainMenu = () => {
    this.settingsMenu.hide();
    this.timerLabel.hide();
    this.achiveMenu.hide();
    this.mainMenu.showUImenu();
  }

  goToSettingsMenu = () => {
    this.mainMenu.hideUiMenu();
    this.timerLabel.hide();
    this.achiveMenu.hide();
    this.settingsMenu.show();
  }


  goToAchivmentMenu = () => {
    this.mainMenu.hideUiMenu();
    this.settingsMenu.hide();
    this.timerLabel.hide();
    this.achiveMenu.show();
    this.achiveMenu.updateUI();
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
  const bag = Array.from({ length: CHANCE_BAG_SIZE }, (_, i) => i < CHANCE_TRUE_COUNT);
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

export type AchivementKey = "beatEasy" | "beatMedium" | "beatHard" | "killedReaper";




