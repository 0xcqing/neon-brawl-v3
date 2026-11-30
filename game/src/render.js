import { CANVAS_W, CANVAS_H, GROUND_Y, FIGHTER_W, FIGHTER_H, PUNCH_RANGE, KICK_RANGE } from './config.js';

export class Renderer {
  constructor() {
    this.p1HealthEl = document.getElementById('p1-health');
    this.p2HealthEl = document.getElementById('p2-health');
    this.timerEl = document.getElementById('timer');
    this.roundTextEl = document.getElementById('round-text');
    this.overlayEl = document.getElementById('overlay');
    this.overlayTitleEl = document.getElementById('overlay-title');
    this.overlaySubEl = document.getElementById('overlay-sub');
  }

  drawBackground(ctx, round, timer) {
    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.strokeStyle = '#1f1f3a';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    for (let y = 0; y < GROUND_Y; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  drawFighter(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);

    let baseColor = f.isP1 ? '#0088ff' : '#ff0055';
    if (f.hitFlash > 0) {
      baseColor = '#ffffff';
    }

    ctx.fillStyle = baseColor;
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = f.hitFlash > 0 ? 20 : 10;
    
    let h = FIGHTER_H;
    let yOffset = 0;
    if (f.blocking) {
      h = FIGHTER_H * 0.7;
      yOffset = FIGHTER_H * 0.3;
    }

    ctx.fillRect(0, yOffset, FIGHTER_W, h);

    ctx.fillStyle = '#ffccaa';
    const faceX = f.facing > 0 ? FIGHTER_W - 15 : 15;
    ctx.beginPath();
    ctx.arc(faceX, yOffset + 20, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(10, yOffset + h);
    ctx.lineTo(5, yOffset + h + 15);
    ctx.moveTo(FIGHTER_W - 10, yOffset + h);
    ctx.lineTo(FIGHTER_W - 5, yOffset + h + 15);
    ctx.stroke();

    if (f.attacking) {
      ctx.beginPath();
      ctx.moveTo(FIGHTER_W / 2, yOffset + 30);
      let punchReach = f.attackType === 'kick' ? KICK_RANGE : PUNCH_RANGE;
      let targetArmX = f.facing > 0 ? FIGHTER_W + punchReach : -punchReach;
      ctx.lineTo(targetArmX, yOffset + 30);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(f.facing > 0 ? FIGHTER_W : 0, yOffset + 30);
      ctx.lineTo(f.facing > 0 ? FIGHTER_W + 15 : -15, yOffset + 45);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawAttack(ctx, f) {
    if (!f.attacking) return;
    ctx.save();
    ctx.strokeStyle = f.attackType === 'kick' ? '#ffff00' : '#00ffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10;

    const range = f.attackType === 'kick' ? KICK_RANGE : PUNCH_RANGE;
    const startX = f.facing > 0 ? f.x + FIGHTER_W : f.x;
    const endX = startX + f.facing * range;
    const y = f.y + 35;

    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    ctx.restore();
  }

  drawHUD(ctx, p1, p2, timer, round, state) {
    if (this.p1HealthEl) {
      this.p1HealthEl.style.width = `${Math.max(0, (p1.hp / p1.maxHp) * 100)}%`;
      this.p1HealthEl.style.background = '#00ff66';
    }
    if (this.p2HealthEl) {
      this.p2HealthEl.style.width = `${Math.max(0, (p2.hp / p2.maxHp) * 100)}%`;
      this.p2HealthEl.style.background = '#00ff66';
    }
    if (this.timerEl) {
      this.timerEl.textContent = Math.ceil(timer);
    }
    if (this.roundTextEl) {
      this.roundTextEl.textContent = `Round ${round} | P1: ${p1.roundWins} - P2: ${p2.roundWins}`;
    }

    if (this.overlayEl) {
      if (state.phase === 'ko' || state.phase === 'roundover' || state.phase === 'gameover') {
        this.overlayEl.classList.add('active');
        if (state.phase === 'ko') {
          this.overlayTitleEl.textContent = 'KO!';
          this.overlaySubEl.textContent = state.koWinner ? `${state.koWinner} wins the round! Press Enter` : 'Round Draw! Press Enter';
        } else if (state.phase === 'gameover') {
          this.overlayTitleEl.textContent = 'GAME OVER';
          this.overlaySubEl.textContent = `${state.gameWinner} wins the match! Press Enter to restart`;
        } else {
          this.overlayTitleEl.textContent = `ROUND ${round} OVER`;
          this.overlaySubEl.textContent = 'Press Enter for next round';
        }
      } else {
        this.overlayEl.classList.remove('active');
      }
    }
  }
}
