
export class AchievementsMenu {
  achMenu = document.getElementById("AchivementMenu") as HTMLDivElement;
  easyEl = document.getElementById("ach-easy") as HTMLParagraphElement;
  medEl = document.getElementById("ach-medium") as HTMLParagraphElement;
  hardEl = document.getElementById("ach-hard") as HTMLParagraphElement;
  reaperEl = document.getElementById("ach-reaper") as HTMLParagraphElement;
  aciveBack = document.getElementById("achiveBackBtn") as HTMLButtonElement;
  progressionBtn = document.getElementById("enchantBtn") as HTMLButtonElement;

  constructor(onBack: () => void, onProgress: () => void) {
    this.aciveBack.addEventListener('click', onBack);
    this.progressionBtn.addEventListener('click', onProgress);
  }

  show() {
    this.updateUI();
    this.achMenu.classList.remove('hidden');
  }

  hide() {
    this.achMenu.classList.add('hidden');
  }

  updateUI() {
    // Hide other menus (assuming uiMenu and settingsMenu are in scope)
    let stats = JSON.parse(localStorage.getItem("phaser-stats") || '{"bestTime": {"easy": -1, "medium": -1, "hard": -1}}');
    let achivements = JSON.parse(localStorage.getItem("phaser-achivments") || '{"beatEasy":false,"beatMedium":false,"beatHard":false,"killedReaper":false}');
    let bestTimes = stats.bestTime || {};

    // 1. Check Easy Win
    if (bestTimes.easy !== undefined && bestTimes.easy !== -1) {
      this.easyEl.classList.add("green-bg");
      this.easyEl.textContent = `Win in easy (${bestTimes.easy}s)`;
    } else {
      this.easyEl.classList.add("red-bg");
    }

    // 2. Check Medium Win
    if (bestTimes.medium !== undefined && bestTimes.medium !== -1) {
      this.medEl.classList.add("green-bg");
      this.medEl.textContent = `Win in medium (${bestTimes.medium}s)`;
    } else {
      this.medEl.classList.add("red-bg");
    }

    // 3. Check Hard Win
    if (bestTimes.hard !== undefined && bestTimes.hard !== -1) {
      this.hardEl.classList.add("green-bg");
      this.hardEl.textContent = `Win in hard (${bestTimes.hard}s)`;
    } else {
      this.hardEl.classList.add("red-bg");
    }

    // 4. Check Reaper Kill
    if (achivements.killedReaper) {
      this.reaperEl.classList.add("green-bg");
      this.reaperEl.textContent = "Kill the reaper (Completed)";
    } else {
      this.reaperEl.classList.add("red-bg");
    }
  }
}


