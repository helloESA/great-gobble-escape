// main.js — the boot: canvas, input, audio, the frame loop, and the
// ?shot= scenes the screenshots are taken from. Nothing here is the game;
// the game is game.js and its modules.

import { VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createGame, update, render } from './game.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const audio = createAudio();
const input = createInput(canvas);
const state = createGame(audio);

const query = new URLSearchParams(location.search);
if (query.get('shot')) setupShot(state, query.get('shot'));

let lastMode = '';
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(state, dt, input);
  render(state, ctx);
  if (state.mode !== lastMode) {
    lastMode = state.mode;
    status.textContent = {
      title: 'The Great Gobble Escape. Press Enter to run.',
      play: 'Running. Jump with Space, duck with the down arrow.',
      paused: 'Paused.',
      caught: 'Caught! Press R to run again.',
      escaped: 'Escaped! Press R to run again.',
    }[state.mode] || '';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
