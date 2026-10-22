import { UINav } from "./UI-Controller";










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
    this.timerElement.textContent = `Time: ${this.formatDisplay()} [${UINav.settingsMenu.currentSettings.difficulty}]`;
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

