import { Game } from 'phaser';
import StartGame from './game/main';


export let game: Game;

document.addEventListener('DOMContentLoaded', () => {
  console.log("hi");

  game = StartGame('game-container');

});

export const getGame = () => {
  return game;
}
