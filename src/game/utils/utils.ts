import * as Phaser from "phaser";
import { type Orientation } from "../scenes/asset_mappings/oriantation_ani_map.ts";
import { ASSET_KEYS } from "../scenes/asset_mappings/asset_maps.ts";
import {
  AchivementKey,
  ACHIVMENTS_KEY,
  UINav,
} from "../../ui_html/UI-Controller.ts";

export function getTextConf(scene: Phaser.Scene) {
  let isDesk = scene.sys.game.device.os.desktop;

  return {
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
    fontSize: !isDesk ? "12px" : "17px",
    fontStyle: "700", // Bold weight
    color: "#ffffff",
    stroke: "#0f172a", // Dark slate outline for high contrast
    strokeThickness: 5,
    shadow: {
      offsetX: 0,
      offsetY: 3,
      color: "rgba(0, 0, 0, 0.4)",
      blur: 4,
      stroke: false,
      fill: true,
    },
    padding: { x: 0, y: 0 }, // Prevents text/shadow clipping at edges
  } as Phaser.Types.GameObjects.Text.TextStyle;
}

const ORIENTATION_VECTORS: Record<Orientation, Phaser.Math.Vector2> = {
  TOP: new Phaser.Math.Vector2(0, -1),
  BOTTOM: new Phaser.Math.Vector2(0, 1),
  LEFT: new Phaser.Math.Vector2(-1, 0),
  RIGHT: new Phaser.Math.Vector2(1, 0),
  // Diagonal vectors normalized (1 / √2 ≈ 0.7071)
  TOP_LEFT: new Phaser.Math.Vector2(-1, -1).normalize(),
  TOP_RIGHT: new Phaser.Math.Vector2(1, -1).normalize(),
  BOTTOM_LEFT: new Phaser.Math.Vector2(-1, 1).normalize(),
  BOTTOM_RIGHT: new Phaser.Math.Vector2(1, 1).normalize(),
};

/**
 * Returns a normalized directional vector corresponding to an Orientation.
 * @param ori The orientation key.
 * @returns A normalized Phaser.Math.Vector2 instance.
 */
export function orientationToVec(ori: Orientation): Phaser.Math.Vector2 {
  return ORIENTATION_VECTORS[ori];
}

export function vecToOrientation(
  vec: Phaser.Math.Vector2,
  defaultVal: Orientation,
): Orientation {
  const x = vec.x;
  const y = vec.y;

  if (x === 0 && y < 0) return "TOP";
  if (x === 0 && y > 0) return "BOTTOM";
  if (x < 0 && y === 0) return "LEFT";
  if (x > 0 && y === 0) return "RIGHT";

  if (x < 0 && y < 0) return "TOP_LEFT";
  if (x > 0 && y < 0) return "TOP_RIGHT";
  if (x < 0 && y > 0) return "BOTTOM_LEFT";
  if (x > 0 && y > 0) return "BOTTOM_RIGHT";

  return defaultVal; // Default if vec is (0, 0)
}

type config = {
  minx?: number;
  maxx?: number;
  miny?: number;
  maxy?: number;
  strict?: boolean;
  always?: boolean;
};

export function spawnWithoutOverlap(
  spawn: (x: number, y: number) => Phaser.Geom.Rectangle | void,
  exclutionList: Phaser.Geom.Rectangle[],
  size: number,
  times: number = 1,
  conf: config,
): Phaser.Geom.Rectangle[] {
  const spawnedList: Phaser.Geom.Rectangle[] = [];

  for (let i = 0; i < times; i++) {
    let x = 0;
    let y = 0;
    let valid = false;
    let trys = 3;

    // Combine original exclusions with items spawned during this function call
    const currentExclusions = [...exclutionList, ...spawnedList];

    do {
      valid = true; // Reset valid flag for each attempt
      x = Phaser.Math.Between(conf.minx || 0, conf.maxx || 1000);
      y = Phaser.Math.Between(conf.miny || 0, conf.maxy || 1000);

      const rect = new Phaser.Geom.Rectangle(x, y, size, size);

      for (const existing of currentExclusions) {
        if (Phaser.Geom.Rectangle.Overlaps(rect, existing)) {
          console.log("collision");
          trys--;
          valid = false;
          if (trys === 0) {
            console.log("i give up on instance " + (i + 1));
          }
          break;
        }
      }
    } while (!valid && (trys > 0 || conf.always));

    // Only spawn and store if a valid location was found, OR spawn anyway if its not strict
    if (valid || !conf.strict) {
      const newSpawn = spawn(x, y);
      // Fallback to manual rect creation if the callback doesn't return the instance
      spawnedList.push(newSpawn || new Phaser.Geom.Rectangle(x, y, size, size));
    }
  }

  return spawnedList;
}

export function spawnWithParticle(
  scene: Phaser.Scene,
  x: number,
  y: number,
  delay: number,
  spawn: (x: number, y: number) => void,
) {
  let img = scene.add.image(x, y, ASSET_KEYS.RED_PARTICLE);

  scene.time.delayedCall(delay, () => {
    spawn(x, y);
    img.destroy();
  });
}

// finds the item, and replaces it with the last item before using pop
export function removeFast<T>(item: T, array: T[]) {
  let index = array.indexOf(item);
  let lastIndex = array.length - 1;

  if (index === -1) {
    return false;
  }

  if (index != lastIndex) {
    array[index] = array[lastIndex];
  }

  array.pop();
}
export function hasNewHighscore(time: number) {
  let difficulty = UINav.settingsMenu.currentSettings.difficulty;
  let stored = JSON.parse(
    localStorage.getItem("phaser-stats") ||
      '{"bestTime": {"easy": -1, "medium": -1, "hard": -1}}',
  );

  // Fallback in case old data structure exists
  if (typeof stored.bestTime !== "object" || stored.bestTime === null) {
    stored.bestTime = { easy: -1, medium: -1, hard: -1 };
  }

  let currentBest = stored.bestTime[difficulty] ?? -1;

  if (currentBest == -1 || currentBest > time) {
    stored.bestTime[difficulty] = time;
    localStorage.setItem("phaser-stats", JSON.stringify(stored));
    return currentBest;
  }

  return null;
}
export type Achivements = {
  beatEasy: boolean;
  beatMedium: boolean;
  beatHard: boolean;
  killedReaper: boolean;
  lightning30: boolean;
  heal30: boolean;
  clutch1Hp: boolean;
};
function makeAchivements(): Achivements {
  return {
    beatEasy: false,
    beatMedium: false,
    beatHard: false,
    killedReaper: false,
    lightning30: false,
    heal30: false,
    clutch1Hp: false,
  };
}

export function getAchivents(): Achivements {
  const stored = localStorage.getItem(ACHIVMENTS_KEY);
  if (stored == null) {
    const achivments = makeAchivements();
    localStorage.setItem(ACHIVMENTS_KEY, JSON.stringify(achivments));
    return achivments;
  }

  try {
    const parsed = JSON.parse(stored);
    return { ...makeAchivements(), ...parsed };
  } catch {
    const achivments = makeAchivements();
    localStorage.setItem(ACHIVMENTS_KEY, JSON.stringify(achivments));
    return achivments;
  }
}

export function markAchivment(achivement: AchivementKey): void {
  const achivments = getAchivents();
  achivments[achivement] = true;
  localStorage.setItem(ACHIVMENTS_KEY, JSON.stringify(achivments));
}
