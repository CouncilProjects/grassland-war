import { Game } from "phaser";
import StartGame from "./game/main";
import { handleUpdate } from "./updater";
import "./ui_html/UI-Controller";

let updateModalShown = false;

document.addEventListener("DOMContentLoaded", () => {
  console.log("domcontentloaded");

  const game = StartGame("game-container");

  handleUpdate((progress) => {
    if (!updateModalShown) {
      updateModalShown = true;
      let elem = document.getElementById("update-toast") as HTMLDivElement;
      if (elem) elem.classList.remove("hidden");
    }
  }).catch((err) => console.error("Update check failed:", err));
});
