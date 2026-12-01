export class EnchantmentMenu {
  menuEl = document.getElementById("ui-enchant-menu") as HTMLDivElement;
  backBtn = document.getElementById("enchantBackBtn") as HTMLButtonElement;
  availablePointsEl = document.getElementById(
    "available-points",
  ) as HTMLSpanElement;

  ptsPowerEl = document.getElementById("pts-power") as HTMLSpanElement;
  ptsSpeedEl = document.getElementById("pts-speed") as HTMLSpanElement;
  ptsEnduranceEl = document.getElementById("pts-endurance") as HTMLSpanElement;
  ptsSupportEl = document.getElementById("pts-support") as HTMLSpanElement;

  points = {
    power: 0,
    speed: 0,
    endurance: 0,
    support: 0,
  };

  totalUnlockedAchievements = 0;

  constructor(onBack: () => void) {
    this.backBtn.addEventListener("click", onBack);
    this.loadProgression();
    this.setupListeners();
  }

  loadProgression() {
    const saved = localStorage.getItem("phaser-progression");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.points.power = parsed.power || 0;
        this.points.speed = parsed.speed || 0;
        this.points.endurance = parsed.endurance || 0;
        this.points.support = parsed.support || 0;
      } catch (e) {
        // Fallback if JSON parse fails
      }
    }
  }

  saveProgression() {
    localStorage.setItem("phaser-progression", JSON.stringify(this.points));
  }

  calculateUnlockedAchievements(): number {
    let count = 0;
    try {
      const stats = JSON.parse(localStorage.getItem("phaser-stats") || "{}");
      const bestTimes = stats.bestTime || {};
      if (bestTimes.easy !== undefined && bestTimes.easy !== -1) count++;
      if (bestTimes.medium !== undefined && bestTimes.medium !== -1) count++;
      if (bestTimes.hard !== undefined && bestTimes.hard !== -1) count++;

      const achievements = JSON.parse(
        localStorage.getItem("phaser-achivments") || "{}",
      );
      if (achievements.killedReaper) count++;
      if (achievements.lightning30) count++;
      if (achievements.heal30) count++;
      if (achievements.clutch1Hp) count++;
    } catch (e) {
      // Ignore parse errors
    }
    return count;
  }

  getTotalAllocated(): number {
    return (
      this.points.power +
      this.points.speed +
      this.points.endurance +
      this.points.support
    );
  }

  getAllocatedPoints() {
    return this.points;
  }

  setupListeners() {
    const subBtns = this.menuEl.querySelectorAll(".sub-pt-btn");
    const addBtns = this.menuEl.querySelectorAll(".add-pt-btn");

    subBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const type = (e.currentTarget as HTMLElement).getAttribute(
          "data-type",
        ) as keyof typeof this.points;
        if (type && this.points[type] > 0) {
          this.points[type]--;
          this.saveProgression();
          this.updateUI();
        }
      });
    });

    addBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const type = (e.currentTarget as HTMLElement).getAttribute(
          "data-type",
        ) as keyof typeof this.points;
        const totalAllocated = this.getTotalAllocated();
        if (type && totalAllocated < this.totalUnlockedAchievements) {
          this.points[type]++;
          this.saveProgression();
          this.updateUI();
        }
      });
    });
  }

  show() {
    this.totalUnlockedAchievements = this.calculateUnlockedAchievements();

    // Safety check: if total allocated exceeds currently unlocked achievements, reset/clamp
    if (this.getTotalAllocated() > this.totalUnlockedAchievements) {
      this.points = { power: 0, speed: 0, endurance: 0, support: 0 };
      this.saveProgression();
    }

    this.updateUI();
    this.menuEl.classList.remove("hidden");
  }

  hide() {
    this.menuEl.classList.add("hidden");
  }

  updateUI() {
    this.totalUnlockedAchievements = this.calculateUnlockedAchievements();
    const totalAllocated = this.getTotalAllocated();
    const availablePoints = Math.max(
      0,
      this.totalUnlockedAchievements - totalAllocated,
    );

    this.availablePointsEl.textContent = availablePoints.toString();

    this.ptsPowerEl.textContent = this.points.power.toString();
    this.ptsSpeedEl.textContent = this.points.speed.toString();
    this.ptsEnduranceEl.textContent = this.points.endurance.toString();
    this.ptsSupportEl.textContent = this.points.support.toString();

    // Disable/Enable minus buttons
    const subBtns = this.menuEl.querySelectorAll(".sub-pt-btn");
    subBtns.forEach((btn) => {
      const type = btn.getAttribute("data-type") as keyof typeof this.points;
      (btn as HTMLButtonElement).disabled = !type || this.points[type] <= 0;
    });

    // Disable/Enable plus buttons
    const addBtns = this.menuEl.querySelectorAll(".add-pt-btn");
    addBtns.forEach((btn) => {
      (btn as HTMLButtonElement).disabled = availablePoints <= 0;
    });
  }
}
