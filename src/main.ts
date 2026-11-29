import { Game } from "phaser";
import StartGame from "./game/main";

export let game: Game;
let updateModalShown = false;

document.addEventListener("DOMContentLoaded", () => {
  console.log("hi");

  game = StartGame("game-container");

  let elem = document.getElementById("update-toast") as HTMLDivElement;
  elem.classList.remove("hidden");

  /*
  import("./updater").then((module) => {
    module.handleUpdate((progress) => {
      if (!updateModalShown) {
        updateModalShown = true;
        let elem = document.getElementById("update-toast") as HTMLDivElement;
        elem.classList.remove("hidden");
      }
    });
  });
  */
});

export const getGame = () => {
  return game;
};
