import { SCENE_KEYS } from "../Scene_Keys";
import { game } from "./UI-Controller";










export class HighScoreScreen {
  private screen: HTMLElement;
  private prevTimeSpan: HTMLElement;
  private newTimeSpan: HTMLElement;
  private difficultySpan: HTMLElement;
  private menuBtn: HTMLButtonElement;
  private restartBtn: HTMLButtonElement;

  private onMenuClick: (() => void) | null = null;
  private onRestartClick: (() => void) | null = null;

  constructor(onMenuClick: () => void) {
    // Target elements with type assertions
    this.screen = document.getElementById('HighScore') as HTMLElement;
    this.prevTimeSpan = document.getElementById('prev-time-span') as HTMLElement;
    this.newTimeSpan = document.getElementById('new-time-span') as HTMLElement;
    this.difficultySpan = document.getElementById('difficulty-span') as HTMLElement;
    this.menuBtn = document.getElementById('menu-btn') as HTMLButtonElement;
    this.restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;

    this.initListeners();

    this.onMenuClick = () => {
      this.hide();
      game.scene.getScene(SCENE_KEYS.MAIN_SCENE).scene.stop();
      game.scene.getScene(SCENE_KEYS.HUD).scene.stop();

      onMenuClick();
    };

    this.onRestartClick = () => {
      this.hide();
      game.scene.getScene(SCENE_KEYS.MAIN_SCENE).scene.restart();
    };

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
}

