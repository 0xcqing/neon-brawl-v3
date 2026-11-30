import { CANVAS_W, GROUND_Y, GRAVITY, JUMP_V, MOVE_SPEED, PUNCH_CD, KICK_CD, FIGHTER_W, FIGHTER_H, BLOCK_REDUCE } from './config.js';

export class Fighter {
  constructor(x, isP1) {
    this.x = x;
    this.y = GROUND_Y - FIGHTER_H;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 100;
    this.hp = 100;
    this.isP1 = isP1;
    this.blocking = false;
    this.punchCd = 0;
    this.kickCd = 0;
    this.attacking = false;
    this.attackType = null;
    this.attackTimer = 0;
    this.hitFlash = 0;
    this.roundWins = 0;
    this.facing = isP1 ? 1 : -1;
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y - FIGHTER_H;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.blocking = false;
    this.punchCd = 0;
    this.kickCd = 0;
    this.attacking = false;
    this.attackType = null;
    this.attackTimer = 0;
    this.hitFlash = 0;
  }

  update(dt, dx, dy, punchPressed, kickPressed, opponentX) {
    if (this.punchCd > 0) this.punchCd -= dt * 1000;
    if (this.kickCd > 0) this.kickCd -= dt * 1000;
    if (this.hitFlash > 0) this.hitFlash -= dt * 1000;

    if (this.attacking) {
      this.attackTimer -= dt * 1000;
      if (this.attackTimer <= 0) {
        this.attacking = false;
        this.attackType = null;
      }
    }

    if (opponentX !== undefined) {
      this.facing = opponentX > this.x ? 1 : -1;
    }

    this.blocking = (dy > 0 && this.y >= GROUND_Y - FIGHTER_H);

    if (!this.blocking) {
      this.vx = dx * MOVE_SPEED;
    } else {
      this.vx = 0;
    }

    if (dy < 0 && this.y >= GROUND_Y - FIGHTER_H && !this.blocking) {
      this.vy = JUMP_V;
    }

    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;

    if (this.y >= GROUND_Y - FIGHTER_H) {
      this.y = GROUND_Y - FIGHTER_H;
      this.vy = 0;
    }

    if (this.x < 0) this.x = 0;
    if (this.x > CANVAS_W - FIGHTER_W) this.x = CANVAS_W - FIGHTER_W;

    if (punchPressed && this.punchCd <= 0 && !this.attacking && !this.blocking) {
      this.punch();
    } else if (kickPressed && this.kickCd <= 0 && !this.attacking && !this.blocking) {
      this.kick();
    }
  }

  punch() {
    this.attacking = true;
    this.attackType = 'punch';
    this.attackTimer = 150;
    this.punchCd = PUNCH_CD;
  }

  kick() {
    this.attacking = true;
    this.attackType = 'kick';
    this.attackTimer = 250;
    this.kickCd = KICK_CD;
  }

  takeHit(dmg) {
    let finalDmg = dmg;
    if (this.blocking) {
      finalDmg *= BLOCK_REDUCE;
    }
    this.hp = Math.max(0, this.hp - finalDmg);
    this.hitFlash = 150;
  }
}
