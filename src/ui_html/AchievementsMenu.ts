export class AchievementsMenu {
  achMenu = document.getElementById("AchivementMenu") as HTMLDivElement;
  easyEl = document.getElementById("ach-easy") as HTMLParagraphElement;
  medEl = document.getElementById("ach-medium") as HTMLParagraphElement;
  hardEl = document.getElementById("ach-hard") as HTMLParagraphElement;
  reaperEl = document.getElementById("ach-reaper") as HTMLParagraphElement;
  lightningEl = document.getElementById(
    "ach-lightning",
  ) as HTMLParagraphElement;
  healEl = document.getElementById("ach-heal") as HTMLParagraphElement;
  clutchEl = document.getElementById("ach-clutch") as HTMLParagraphElement;
  aciveBack = document.getElementById("achiveBackBtn") as HTMLButtonElement;
  progressionBtn = document.getElementById("enchantBtn") as HTMLButtonElement;

  constructor(onBack: () => void, onProgress: () => void) {
    this.aciveBack.addEventListener("click", onBack);
    this.progressionBtn.addEventListener("click", onProgress);
  }

  show() {
    this.updateUI();
    this.achMenu.classList.remove("hidden");
  }

  hide() {
    this.achMenu.classList.add("hidden");
  }

  private setCardStatus(el: HTMLElement, completed: boolean, text: string) {
    const card = el.closest(".achievement-card");
    if (!card) return;
    card.classList.remove("green-bg", "red-bg");
    card.classList.add(completed ? "green-bg" : "red-bg");
    el.textContent = text;
  }

  updateUI() {
    // Hide other menus (assuming uiMenu and settingsMenu are in scope)
    let stats = JSON.parse(
      localStorage.getItem("phaser-stats") ||
        '{"bestTime": {"easy": -1, "medium": -1, "hard": -1}}',
    );
    let achivements = JSON.parse(
      localStorage.getItem("phaser-achivments") ||
        '{"beatEasy":false,"beatMedium":false,"beatHard":false,"killedReaper":false,"lightning30":false,"heal30":false,"clutch1Hp":false}',
    );
    let bestTimes = stats.bestTime || {};

    // 1. Check Easy Win
    const easyDone = bestTimes.easy !== undefined && bestTimes.easy !== -1;
    this.setCardStatus(
      this.easyEl,
      easyDone,
      easyDone ? `Win in easy (${bestTimes.easy}s)` : "Win in easy",
    );

    // 2. Check Medium Win
    const medDone = bestTimes.medium !== undefined && bestTimes.medium !== -1;
    this.setCardStatus(
      this.medEl,
      medDone,
      medDone ? `Win in medium (${bestTimes.medium}s)` : "Win in medium",
    );

    // 3. Check Hard Win
    const hardDone = bestTimes.hard !== undefined && bestTimes.hard !== -1;
    this.setCardStatus(
      this.hardEl,
      hardDone,
      hardDone ? `Win in hard (${bestTimes.hard}s)` : "Win in hard",
    );

    // 4. Check Reaper Kill
    this.setCardStatus(
      this.reaperEl,
      achivements.killedReaper,
      achivements.killedReaper
        ? "Kill the reaper (Completed)"
        : "Kill the reaper",
    );

    // 5. Check Lightning 30
    this.setCardStatus(
      this.lightningEl,
      achivements.lightning30,
      achivements.lightning30
        ? "Damage 30 chasers with one lighting strike (Completed)"
        : "Damage 30 chasers with one lighting strike",
    );

    // 6. Check Heal 30
    this.setCardStatus(
      this.healEl,
      achivements.heal30,
      achivements.heal30
        ? "Heal for 30 Hp in a single run (Completed)"
        : "Heal for 30 Hp in a single run",
    );

    // 7. Check Clutch 1 HP
    this.setCardStatus(
      this.clutchEl,
      achivements.clutch1Hp,
      achivements.clutch1Hp
        ? "Defeat the boss with 1 hp remaining (Completed)"
        : "Defeat the boss with 1 hp remaining",
    );
  }
}
