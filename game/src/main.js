import { ROUND_TIME, MAX_ROUNDS, PUNCH_RANGE, KICK_RANGE, PUNCH_DMG, KICK_DMG, FIGHTER_W } from './config.js';
import { InputManager } from './input.js';
import { Fighter } from './fighter.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const input = new InputManager();
const renderer = new Renderer();

const p1 = new Fighter(200, true);
const p2 = new Fighter(720, false);

const state = {
  p1,
  p2,
  round: 1,
  timer: ROUND_TIME,
  phase: 'fight',
  koWinner: null,
  gameWinner: null
};

let lastTime = performance.now();

function startNewRound() {
  state.p1.reset(200);
  state.p2.reset(720);
  state.timer = ROUND_TIME;
  state.phase = 'fight';
  state.koWinner = null;
}

function resetMatch() {
  state.p1.roundWins = 0;
  state.p2.roundWins = 0;
  state.round = 1;
  state.gameWinner = null;
  startNewRound();
}

function update(dt) {
  input.update();

  if (state.phase === 'fight') {
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      if (p1.hp > p2.hp) {
        p1.roundWins++;
        state.koWinner = 'Player 1';
      } else if (p2.hp > p1.hp) {
        p2.roundWins++;
        state.koWinner = 'Player 2';
      } else {
        state.koWinner = null;
      }
      checkRoundOrMatchEnd();
      return;
    }

    p1.update(dt, input.dx1, input.dy1, input.p1Punch, input.p1Kick, p2.x);
    p2.update(dt, input.dx2, input.dy2, input.p2Punch, input.p2Kick, p1.x);

    if (p1.attacking && !p1.hasHit) {
      const range = p1.attackType === 'kick' ? KICK_RANGE : PUNCH_RANGE;
      const dmg = p1.attackType === 'kick' ? KICK_DMG : PUNCH_DMG;
      const distance = Math.abs((p1.x + (p1.facing > 0 ? FIGHTER_W : 0)) - (p2.x + FIGHTER_W / 2));
      if (distance <= range) {
        p2.takeHit(dmg);
        p1.hasHit = true;
      }
    }
    if (!p1.attacking) {
      p1.hasHit = false;
    }

    if (p2.attacking && !p2.hasHit) {
      const range = p2.attackType === 'kick' ? KICK_RANGE : PUNCH_RANGE;
      const dmg = p2.attackType === 'kick' ? KICK_DMG : PUNCH_DMG;
      const distance = Math.abs((p2.x + (p2.facing > 0 ? FIGHTER_W : 0)) - (p1.x + FIGHTER_W / 2));
      if (distance <= range) {
        p1.takeHit(dmg);
        p2.hasHit = true;
      }
    }
    if (!p2.attacking) {
      p2.hasHit = false;
    }

    if (p1.hp <= 0 || p2.hp <= 0) {
      state.phase = 'ko';
      if (p1.hp <= 0 && p2.hp <= 0) {
        state.koWinner = null;
      } else if (p1.hp <= 0) {
        p2.roundWins++;
        state.koWinner = 'Player 2';
      } else {
        p1.roundWins++;
        state.koWinner = 'Player 1';
      }
      checkRoundOrMatchEnd();
    }
  } else if (state.phase === 'ko' || state.phase === 'roundover') {
    if (input.enter) {
      if (state.phase === 'gameover') {
        resetMatch();
      } else {
        startNewRound();
      }
    }
  } else if (state.phase === 'gameover') {
    if (input.enter) {
      resetMatch();
    }
  }
}

function checkRoundOrMatchEnd() {
  if (p1.roundWins >= Math.ceil(MAX_ROUNDS / 2) || p2.roundWins >= Math.ceil(MAX_ROUNDS / 2) || state.round >= MAX_ROUNDS) {
    if (p1.roundWins > p2.roundWins) {
      state.gameWinner = 'Player 1';
    } else if (p2.roundWins > p1.roundWins) {
      state.gameWinner = 'Player 2';
    } else {
      state.gameWinner = 'Nobody (Draw)';
    }
    state.phase = 'gameover';
  } else {
    state.phase = 'ko';
    state.round++;
  }
}

function render() {
  renderer.drawBackground(ctx, state.round, state.timer);
  renderer.drawFighter(ctx, p1);
  renderer.drawFighter(ctx, p2);
  renderer.drawAttack(ctx, p1);
  renderer.drawAttack(ctx, p2);
  renderer.drawHUD(ctx, p1, p2, state.timer, state.round, state);
}

function gameLoop(time) {
  const dt = (time - lastTime) / 1000;
  lastTime = time;

  update(Math.min(dt, 0.1));
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
