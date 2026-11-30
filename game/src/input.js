export class InputManager {
  constructor() {
    this.keys = new Map();
    this.enterPressed = false;
    this.enterJustPressed = false;

    window.addEventListener('keydown', (e) => {
      if (!this.keys.get(e.code)) {
        if (e.code === 'Enter' || e.code === 'NumpadEnter') {
          this.enterJustPressed = true;
        }
      }
      this.keys.set(e.code, true);
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });
  }

  isDown(code) {
    return !!this.keys.get(code);
  }

  update() {
    this.enterJustPressed = false;
  }

  get dx1() {
    let d = 0;
    if (this.isDown('KeyA')) d -= 1;
    if (this.isDown('KeyD')) d += 1;
    return d;
  }

  get dy1() {
    let d = 0;
    if (this.isDown('KeyW')) d -= 1; // jump / up
    if (this.isDown('KeyS')) d += 1; // crouch / block
    return d;
  }

  get dx2() {
    let d = 0;
    if (this.isDown('ArrowLeft')) d -= 1;
    if (this.isDown('ArrowRight')) d += 1;
    return d;
  }

  get dy2() {
    let d = 0;
    if (this.isDown('ArrowUp')) d -= 1;
    if (this.isDown('ArrowDown')) d += 1;
    return d;
  }

  get p1Punch() {
    return this.isDown('KeyF');
  }

  get p1Kick() {
    return this.isDown('KeyG');
  }

  get p2Punch() {
    return this.isDown('KeyL');
  }

  get p2Kick() {
    return this.isDown('KeyK');
  }

  get enter() {
    return this.enterJustPressed || this.isDown('Enter') || this.isDown('NumpadEnter');
  }
}
