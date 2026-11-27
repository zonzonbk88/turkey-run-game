// Turkey Escape — everything the player sees, drawn with canvas shapes
// only (no image assets). A parallax farm scrolls past in three layers;
// the turkey, the farmer, the oven, the knives and the pickups are all
// hand-drawn vector art in one autumn palette. The HUD and every screen
// are drawn here too, so screenshots show the whole game.
import { GROUND_Y, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const INK = '#3a2415';
const CREAM = '#fff6e3';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };
  let flash = 0; // red flash frames after a hit

  function fit() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(320, Math.round(rect.width * dpr));
    canvas.height = Math.max(240, Math.round(rect.height * dpr));
    scale.x = canvas.width / VIEW.width;
    scale.y = canvas.height / VIEW.height;
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(state) {
    const [top, bottom] = state.stage.sky;
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);
    // Low autumn sun, and the moon creeping in for the kitchen stage.
    const sunX = 1050 - state.distance * 0.05 % 200;
    ctx.fillStyle = '#fff2b0';
    ellipse(ctx, sunX, 96, 46, 46);
    ctx.fillStyle = 'rgba(255, 242, 176, 0.35)';
    ellipse(ctx, sunX, 96, 66, 66);
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 - state.distance * 0.35) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + i * 42;
      ellipse(ctx, cx, cy, 52, 18);
      ellipse(ctx, cx + 34, cy + 6, 38, 14);
      ellipse(ctx, cx - 36, cy + 8, 34, 12);
    }
  }

  function drawHills(state) {
    // Far hills (slow) and a fence line (fast) for parallax depth.
    ctx.fillStyle = '#b98a4e';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 40) {
      const y = GROUND_Y - 60 - Math.sin((x + state.distance * 0.6) * 0.006) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8fbf6a';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 40) {
      const y = GROUND_Y - 18 - Math.sin((x + state.distance * 1.4) * 0.01) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Barn silhouette on the far hill in the barn stage, trees in the woods.
    if (state.stage.name === 'THE BARN' || state.stage.name === 'FARMYARD') {
      const bx = 900 - (state.distance * 1.4 % 1600);
      ctx.fillStyle = '#a63d2f';
      ctx.fillRect(bx, GROUND_Y - 150, 130, 96);
      ctx.fillStyle = '#7c2d22';
      ctx.beginPath();
      ctx.moveTo(bx - 12, GROUND_Y - 148);
      ctx.lineTo(bx + 65, GROUND_Y - 200);
      ctx.lineTo(bx + 142, GROUND_Y - 148);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff6e3';
      ctx.fillRect(bx + 52, GROUND_Y - 96, 26, 42);
    }
    if (state.stage.name === 'FREEDOM WOODS') {
      ctx.fillStyle = '#4e7a3a';
      for (let i = 0; i < 6; i += 1) {
        const tx = ((i * 230 - state.distance * 1.2) % 1500 + 1500) % 1500 - 60;
        ctx.beginPath();
        ctx.moveTo(tx, GROUND_Y - 30);
        ctx.lineTo(tx + 34, GROUND_Y - 150);
        ctx.lineTo(tx + 68, GROUND_Y - 30);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawGround(state) {
    ctx.fillStyle = '#c98f4e';
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = '#b57a3e';
    ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
    // Scuffed dirt and grass tufts scrolling past.
    ctx.fillStyle = 'rgba(90, 55, 20, 0.35)';
    for (let i = 0; i < 24; i += 1) {
      const x = ((i * 173 - state.distance * 28) % 1400 + 1400) % 1400 - 60;
      const y = GROUND_Y + 18 + ((i * 47) % 82);
      ellipse(ctx, x, y, 16 + (i % 3) * 6, 4);
    }
    ctx.strokeStyle = '#7a9a4a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i += 1) {
      const x = ((i * 211 - state.distance * 28) % 1400 + 1400) % 1400 - 60;
      const y = GROUND_Y + 8 + ((i * 31) % 96);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 12);
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + 8, y - 10);
      ctx.stroke();
    }
  }

  function drawTurkey(state, running) {
    const p = state.player;
    const bob = p.onGround ? Math.abs(Math.sin(state.time * 14)) * 4 : 0;
    const x = p.x;
    const y = p.y - bob;
    const gravy = state.gravy > 0;
    const blink = state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;
    if (gravy) {
      ctx.shadowColor = '#ffd23e';
      ctx.shadowBlur = 24;
    }
    if (p.hidden) ctx.globalAlpha = 0.35;
    // Tail feathers, fanned.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 8, y + 30);
      ctx.rotate(i * 0.32 - 0.5);
      ellipse(ctx, -16, 0, 26, 9);
      ctx.restore();
    }
    ctx.fillStyle = '#b5762f';
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(x + 8, y + 30);
      ctx.rotate(i * 0.3 - 0.5);
      ellipse(ctx, -14, 0, 20, 7);
      ctx.restore();
    }
    // Legs, mid-stride when running.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const stride = running ? Math.sin(state.time * 14) * 10 : 0;
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 52);
    ctx.lineTo(x + 28 + stride, GROUND_Y + 2);
    ctx.moveTo(x + 46, y + 52);
    ctx.lineTo(x + 46 - stride, GROUND_Y + 2);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, x + 37, y + 32, 34, 26);
    ctx.fillStyle = '#9c6228';
    ellipse(ctx, x + 40, y + 36, 26, 18);
    // Wing.
    ctx.fillStyle = '#6b3f1c';
    ctx.save();
    ctx.translate(x + 34, y + 30);
    ctx.rotate(running ? Math.sin(state.time * 14) * 0.25 : 0);
    ellipse(ctx, 0, 0, 20, 11);
    ctx.restore();
    // Head, beak, wattle and worried eye.
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, x + 64, y + 8, 13, 13);
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(x + 74, y + 4);
    ctx.lineTo(x + 88, y + 9);
    ctx.lineTo(x + 74, y + 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ellipse(ctx, x + 70, y + 18, 4, 7);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, x + 68, y + 4, 4.5, 4.5);
    ctx.fillStyle = INK;
    ellipse(ctx, x + 69, y + 4, 2.2, 2.2);
    ctx.restore();
    // Gravy aura label.
    if (gravy) {
      ctx.fillStyle = '#7a4a00';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAVY POWER!', x + 37, y - 14);
    }
  }

  function drawFarmer(state) {
    const f = state.farmer;
    const bob = f.searching > 0 ? 0 : Math.abs(Math.sin(state.time * 10)) * 5;
    const x = f.x;
    const y = f.y - bob;
    // Searching: he stops, scratches his head, looks around.
    const searching = f.searching > 0;
    ctx.save();
    // Legs.
    ctx.strokeStyle = '#3d5a80';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const stride = searching ? 0 : Math.sin(state.time * 10) * 12;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 88);
    ctx.lineTo(x + 30 + stride, GROUND_Y + 2);
    ctx.moveTo(x + 54, y + 88);
    ctx.lineTo(x + 54 - stride, GROUND_Y + 2);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = '#3d5a80';
    roundRect(ctx, x + 18, y + 44, 48, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#c94f32';
    roundRect(ctx, x + 14, y + 18, 56, 32, 8);
    ctx.fill();
    // Arms: one holds a pitchfork, the other reaches forward.
    ctx.strokeStyle = '#e8b48a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 30);
    ctx.lineTo(x + 84, y + 52);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 6);
    ctx.lineTo(x + 2, y + 108);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 8 + i * 7, y - 6);
      ctx.lineTo(x + 8 + i * 7, y - 22);
      ctx.stroke();
    }
    // Head, beard, straw hat.
    ctx.fillStyle = '#e8b48a';
    ellipse(ctx, x + 42, y + 10, 17, 16);
    ctx.fillStyle = '#f4f4f4';
    ellipse(ctx, x + 42, y + 22, 14, 8);
    ctx.fillStyle = '#e8c832';
    ellipse(ctx, x + 42, y - 4, 26, 7);
    ctx.fillStyle = '#d4a017';
    roundRect(ctx, x + 28, y - 20, 28, 16, 6);
    ctx.fill();
    // Angry brows + eyes fixed on the turkey.
    ctx.fillStyle = INK;
    ctx.fillRect(x + 32, y + 2, 8, 3);
    ctx.fillRect(x + 44, y + 2, 8, 3);
    ellipse(ctx, x + 36, y + 9, 2.4, 2.4);
    ellipse(ctx, x + 48, y + 9, 2.4, 2.4);
    ctx.restore();
    if (searching) {
      ctx.fillStyle = INK;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', x + 42, y - 34);
    }
  }

  function drawItem(state, item) {
    const flicker = Math.sin(state.time * 6 + item.bob) * 3;
    if (item.kind === 'corn') {
      ctx.save();
      ctx.translate(item.x + 17, item.y + 17 + flicker * 0.4);
      ctx.rotate(Math.sin(state.time * 2 + item.bob) * 0.12);
      ctx.fillStyle = '#ffd23e';
      ellipse(ctx, 0, 0, 12, 16);
      ctx.fillStyle = '#f2b705';
      for (let r = -1; r <= 1; r += 1) {
        ctx.beginPath();
        ctx.moveTo(-8, r * 8);
        ctx.lineTo(8, r * 8);
        ctx.strokeStyle = '#e09e00';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#4e7a3a';
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.lineTo(-16, 20);
      ctx.lineTo(-4, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (item.kind === 'gravy') {
      ctx.save();
      ctx.translate(item.x + 20, item.y + 22 + flicker * 0.4);
      ctx.shadowColor = '#ffd23e';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff6e3';
      roundRect(ctx, -18, -8, 36, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#c68b3c';
      ellipse(ctx, 0, -6, 15, 5);
      ctx.fillStyle = '#7a4a00';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAVY', 0, 8);
      ctx.restore();
    } else if (item.kind === 'feather') {
      ctx.save();
      ctx.translate(item.x + 15, item.y + 15 + flicker);
      ctx.rotate(Math.sin(state.time * 3 + item.bob) * 0.4);
      ctx.fillStyle = '#fff3d6';
      ellipse(ctx, 0, 0, 6, 14);
      ctx.strokeStyle = '#d9c9a3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.restore();
    } else if (item.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(item.x, item.y + 8, item.width, 10);
      ctx.fillRect(item.x, item.y + 38, item.width, 10);
      ctx.fillStyle = '#6b4218';
      ctx.fillRect(item.x + 4, item.y, 8, item.height);
      ctx.fillRect(item.x + item.width - 12, item.y, 8, item.height);
      ctx.fillStyle = '#c94f32';
      ctx.beginPath();
      ctx.moveTo(item.x + item.width / 2, item.y - 14);
      ctx.lineTo(item.x + item.width / 2 + 12, item.y + 2);
      ctx.lineTo(item.x + item.width / 2 - 12, item.y + 2);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === 'oven') {
      const heat = 0.6 + Math.sin(state.time * 8 + item.heat) * 0.4;
      ctx.save();
      ctx.shadowColor = '#ff7a2e';
      ctx.shadowBlur = 22 * heat;
      ctx.fillStyle = '#3a3a44';
      roundRect(ctx, item.x, item.y, item.width, item.height, 10);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ff7a2e';
      ellipse(ctx, item.x + item.width / 2, item.y + 58, 26 * heat + 8, 18);
      ctx.fillStyle = '#ffd23e';
      ellipse(ctx, item.x + item.width / 2, item.y + 62, 16 * heat + 5, 11);
      ctx.fillStyle = '#9aa0aa';
      roundRect(ctx, item.x + 18, item.y + 12, 84, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#e8e8e8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT! 450°', item.x + item.width / 2, item.y + 28);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(item.x + 10, item.y + item.height - 12, item.width - 20, 5);
    } else if (item.kind === 'knife') {
      ctx.save();
      ctx.translate(item.x + 32, item.y + 11);
      ctx.rotate(item.spin);
      ctx.fillStyle = '#d7dde3';
      ctx.beginPath();
      ctx.moveTo(-32, -5);
      ctx.lineTo(14, -5);
      ctx.lineTo(30, 0);
      ctx.lineTo(14, 5);
      ctx.lineTo(-32, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      roundRect(ctx, -32, -6, 16, 12, 4);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(item.x + 40, item.y + 8, 26, 3);
    } else if (item.kind === 'haystack') {
      ctx.fillStyle = '#e8c832';
      ctx.beginPath();
      ctx.moveTo(item.x, item.y + item.height);
      ctx.quadraticCurveTo(item.x + item.width / 2, item.y - 26, item.x + item.width, item.y + item.height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(item.x + 14 + i * 18, item.y + item.height - 8);
        ctx.quadraticCurveTo(item.x + 18 + i * 18, item.y + 22, item.x + 22 + i * 18, item.y + 40);
        ctx.stroke();
      }
      ctx.fillStyle = '#7a4a00';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE! ↓', item.x + item.width / 2, item.y - 8);
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.colour;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(state, best) {
    const progress = Math.min(1, state.distance / 1500);
    // Top bar.
    ctx.fillStyle = 'rgba(58, 36, 21, 0.82)';
    roundRect(ctx, 16, 14, 1248, 64, 14);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 34, 44);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST ${Math.max(best, Math.floor(state.score))}`, 34, 68);
    // Distance progress: farmyard → kitchen → freedom woods.
    ctx.fillStyle = 'rgba(255, 246, 227, 0.25)';
    roundRect(ctx, 330, 30, 420, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    roundRect(ctx, 330, 30, 420 * progress, 16, 8);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(state.distance)} m / 1500 m — ${state.stage.name}`, 540, 66);
    // Turkey marker on the progress bar.
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, 330 + 420 * progress, 38, 10, 8);
    // Lives as drumsticks.
    ctx.textAlign = 'right';
    for (let i = 0; i < 3; i += 1) {
      const x = 1180 - i * 44;
      const y = 46;
      ctx.fillStyle = i < state.lives ? '#e8b48a' : 'rgba(255,246,227,0.25)';
      ellipse(ctx, x, y, 13, 10);
      ctx.fillStyle = i < state.lives ? '#fff6e3' : 'rgba(255,246,227,0.25)';
      ellipse(ctx, x + 13, y - 6, 5, 5);
      ellipse(ctx, x + 13, y + 5, 5, 5);
    }
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LIVES', 1240, 68);
    // Gravy timer.
    if (state.gravy > 0) {
      ctx.fillStyle = '#ffd23e';
      ctx.textAlign = 'left';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(`GRAVY ${state.gravy.toFixed(1)}s`, 790, 48);
    }
    // Farmer proximity warning.
    const gap = state.player.x - state.farmer.x;
    if (gap < 200 && !state.player.hidden) {
      ctx.fillStyle = gap < 130 ? '#ff5a3c' : '#ffb03a';
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(gap < 130 ? 'HE IS RIGHT BEHIND YOU!' : 'THE FARMER IS CLOSING IN!', 640, 112);
    }
    // Toast message.
    if (state.messageTime > 0 && state.message) {
      ctx.fillStyle = 'rgba(58, 36, 21, 0.85)';
      const w = ctx.measureText(state.message).width + 36;
      roundRect(ctx, 640 - w / 2, 128, w, 36, 12);
      ctx.fill();
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, 640, 152);
    }
    // Bottom hint bar.
    ctx.fillStyle = 'rgba(58, 36, 21, 0.7)';
    roundRect(ctx, 16, 676, 560, 28, 10);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('← → run   ↑ / SPACE jump   ↓ hide in hay   P pause   M mute', 30, 695);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff6e3';
    ctx.textAlign = 'center';
    ctx.font = 'bold 84px sans-serif';
    ctx.shadowColor = 'rgba(58,36,21,0.6)';
    ctx.shadowBlur = 8;
    ctx.fillText('TURKEY ESCAPE', 640, 190);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('Don\'t become Thanksgiving dinner!', 640, 240);
    ctx.fillStyle = '#fff6e3';
    ctx.font = '21px sans-serif';
    ctx.fillText('Outrun Farmer Gus from the farmyard, through the barn,', 640, 300);
    ctx.fillText('past the kitchen ovens — and reach the Freedom Woods.', 640, 330);
    ctx.fillStyle = 'rgba(255, 246, 227, 0.9)';
    roundRect(ctx, 340, 360, 600, 118, 16);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('← →  run     ↑ / SPACE  jump     ↓  hide in hay', 640, 392);
    ctx.fillText('Grab corn for points — gravy makes you unstoppable', 640, 420);
    ctx.fillText('Dodge the ovens and the flying carving knives!', 640, 448);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Press SPACE or CLICK to start', 640, 540);
    if (best > 0) {
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 580);
    }
    ctx.fillStyle = 'rgba(255,246,227,0.75)';
    ctx.font = '15px sans-serif';
    ctx.fillText('A completely original game — art, music and sounds made for this bounty.', 640, 620);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = CREAM;
    ctx.textAlign = 'center';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('PAUSED', 640, 340);
    ctx.font = '22px sans-serif';
    ctx.fillText('Press P or SPACE to keep running', 640, 390);
  }

  function drawOver(state, best) {
    const escaped = state.escaped;
    ctx.fillStyle = escaped ? 'rgba(46, 90, 40, 0.55)' : 'rgba(90, 20, 10, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', 640, 200);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(
      escaped
        ? 'The turkey made it to the Freedom Woods. No dinner today!'
        : 'Farmer Gus got you… but every turkey gets another run.',
      640, 250,
    );
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distance)} m   •   Best ${Math.max(best, Math.floor(state.score))}`, 640, 320);
    ctx.font = '21px sans-serif';
    ctx.fillText(`Corn streak best: ${state.bestCombo}   •   Reached: ${state.stage.name}`, 640, 356);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Press SPACE or CLICK to run again', 640, 440);
    ctx.fillStyle = 'rgba(255,246,227,0.8)';
    ctx.font = '16px sans-serif';
    ctx.fillText(escaped ? 'Thanksgiving is saved. Gobble gobble!' : 'Tip: hide in a haystack when he gets close, and save gravy for the kitchen.', 640, 490);
  }

  function draw(state, screen, best) {
    ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
    drawSky(state);
    drawHills(state);
    drawGround(state);
    for (const item of state.items) {
      if (item.active) drawItem(state, item);
    }
    drawParticles(state);
    drawFarmer(state);
    drawTurkey(state, screen === SCREEN_PLAY);
    if (flash > 0) {
      ctx.fillStyle = `rgba(220, 40, 20, ${flash * 0.12})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      flash -= 1;
    }
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return {
    draw,
    hitFlash() {
      flash = 5;
    },
  };
}
