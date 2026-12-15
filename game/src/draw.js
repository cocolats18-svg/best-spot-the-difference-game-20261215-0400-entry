// Canvas painters for every prop type. Each draws centred on (0,0) with
// `s` as its rough radius, so scenes.js stays pure placement data.

function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ellipse(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
const INK = 'rgba(24,38,48,.55)';

const PAINTERS = {
  sun(c, s, col) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(c, Math.cos(a) * s * 1.15, Math.sin(a) * s * 1.15, Math.cos(a) * s * 1.5, Math.sin(a) * s * 1.5, col, 5);
    }
    circle(c, 0, 0, s, col); circle(c, -s * .32, -s * .1, 3.4, INK); circle(c, s * .32, -s * .1, 3.4, INK);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, s * .12, s * .42, .25, Math.PI - .25); c.stroke();
  },
  moon(c, s, col) {
    // Crescent as an even-odd path: outer disc minus an offset disc,
    // so the sky behind it stays painted.
    c.fillStyle = col; c.beginPath();
    c.arc(0, 0, s, 0, 7);
    c.arc(s * .48, -s * .3, s * .82, 0, 7);
    c.fill('evenodd');
    circle(c, -s * .42, s * .34, s * .13, 'rgba(180,140,60,.45)');
    circle(c, -s * .18, -s * .52, s * .1, 'rgba(180,140,60,.45)');
  },
  mountain(c, s, col) {
    tri(c, -s, s * .85, s, s * .85, 0, -s, col);
    tri(c, -s * .34, -s * .32, s * .34, -s * .32, 0, -s, '#ffffff');
    tri(c, -s * .16, -s * .32, s * .05, -s * .1, s * .2, -s * .34, '#ffffff');
    line(c, 0, -s * .1, -s * .42, s * .85, 'rgba(30,50,70,.25)', 3);
    line(c, s * .12, s * .05, s * .55, s * .85, 'rgba(30,50,70,.2)', 3);
  },
  snowman(c, s, col) {
    circle(c, 0, s * .55, s * .62, col); circle(c, 0, -s * .28, s * .44, col);
    circle(c, -s * .16, -s * .38, 3, INK); circle(c, s * .16, -s * .38, 3, INK);
    tri(c, 0, -s * .28, s * .52, -s * .18, 0, -s * .12, '#f4845f');
    rect(c, -s * .34, -s * .78, s * .68, s * .14, '#264653');
    rect(c, -s * .24, -s * 1.14, s * .48, s * .38, '#264653');
    rect(c, -s * .4, -s * .02, s * .8, s * .2, '#e63946');
    circle(c, 0, s * .42, 3.4, INK); circle(c, 0, s * .68, 3.4, INK);
    line(c, -s * .5, s * .3, -s * 1.05, -s * .12, '#7a4a2b', 4);
    line(c, s * .5, s * .3, s * 1.05, -s * .05, '#7a4a2b', 4);
  },
  sled(c, s, col) {
    c.strokeStyle = '#7a4a2b'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-s, s * .62); c.lineTo(s * .82, s * .62);
    c.quadraticCurveTo(s * 1.18, s * .6, s * 1.12, s * .18); c.stroke();
    for (const dx of [-0.62, 0, 0.58]) line(c, dx * s, s * .6, dx * s, s * .22, '#7a4a2b', 4.5);
    rect(c, -s * .95, -s * .02, s * 1.95, s * .26, col);
    rect(c, -s * .7, -s * .5, s * .85, s * .48, '#ffd166');
    rect(c, s * .28, -s * .42, s * .6, s * .4, '#277da1');
    line(c, -s * .28, -s * .5, -s * .28, -s * .02, 'rgba(120,40,40,.7)', 3.4);
  },
  cloud(c, s, col) {
    ellipse(c, 0, s * .18, s, s * .42, col); circle(c, -s * .42, 0, s * .45, col);
    circle(c, s * .1, -s * .3, s * .55, col); circle(c, s * .55, -s * .05, s * .4, col);
  },
  bird(c, s, col) {
    c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.arc(-s * .55, 0, s * .6, Math.PI * 1.12, Math.PI * 1.92); c.stroke();
    c.beginPath(); c.arc(s * .55, 0, s * .6, Math.PI * 1.08, Math.PI * 1.88); c.stroke();
  },
  star(c, s, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * .45 : s, a = -Math.PI / 2 + i * Math.PI / 5;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill();
  },
  tree(c, s, col) {
    rect(c, -s * .09, s * .25, s * .18, s * .75, '#7a4a2b');
    circle(c, 0, -s * .35, s * .62, col); circle(c, -s * .48, -s * .05, s * .45, col);
    circle(c, s * .48, -s * .05, s * .45, col); circle(c, 0, -s * .78, s * .42, col);
  },
  house(c, s, col) {
    rect(c, -s * .72, -s * .1, s * 1.44, s * .95, col);
    tri(c, -s * .88, -s * .08, s * .88, -s * .08, 0, -s * .85, '#8a4b3a');
    rect(c, -s * .16, s * .3, s * .32, s * .55, '#5b3a29');
    rect(c, -s * .58, s * .08, s * .3, s * .3, '#fff7d6'); rect(c, s * .3, s * .08, s * .3, s * .3, '#fff7d6');
    line(c, -s * .43, s * .08, -s * .43, s * .38, INK, 2); line(c, s * .45, s * .08, s * .45, s * .38, INK, 2);
  },
  lighthouse(c, s, col) {
    tri(c, -s * .34, s, s * .34, s, s * .2, -s * .55, '#f4f1ea');
    c.save(); c.beginPath(); c.moveTo(-s * .34, s); c.lineTo(s * .34, s); c.lineTo(s * .2, -s * .55); c.lineTo(-s * .2, -s * .55); c.closePath(); c.clip();
    rect(c, -s * .4, s * .42, s * .8, s * .3, col); rect(c, -s * .4, -s * .2, s * .8, s * .3, col); c.restore();
    rect(c, -s * .24, -s * .86, s * .48, s * .34, '#264653'); circle(c, 0, -s * .69, s * .13, '#ffe66d');
    tri(c, -s * .32, -s * .86, s * .32, -s * .86, 0, -s * 1.14, col);
  },
  lamp(c, s, col) {
    line(c, 0, s, 0, -s * .55, col, 5); circle(c, 0, -s * .78, s * .3, '#ffe9a8');
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, -s * .78, s * .32, 0, 7); c.stroke();
    rect(c, -s * .3, s * .94, s * .6, 5, col);
  },
  boat(c, s, col) {
    tri(c, -s, -s * .1, s, -s * .1, s * .62, s * .5, col);
    tri(c, -s, -s * .1, -s * .62, s * .5, s * .62, s * .5, col);
    rect(c, -s * .3, -s * .72, s * .62, s * .62, '#f4f1ea');
    rect(c, -s * .18, -s * .6, s * .2, s * .2, '#264653'); rect(c, s * .1, -s * .6, s * .2, s * .2, '#264653');
    line(c, s * .55, -s * .1, s * .55, -s * .95, '#7a4a2b', 4);
    tri(c, s * .55, -s * .95, s * .55, -s * .55, s * .95, -s * .72, '#ffd166');
  },
  sailboat(c, s, col) {
    line(c, 0, s * .25, 0, -s * 1.05, '#7a4a2b', 4);
    tri(c, s * .06, -s * 1.02, s * .06, s * .18, s * .82, s * .18, col);
    tri(c, -s * .06, -s * .86, -s * .06, s * .18, -s * .66, s * .18, '#ffd9e8');
    tri(c, -s * .85, s * .3, s * .85, s * .3, s * .5, s * .72, '#8a4b3a');
    tri(c, -s * .85, s * .3, -s * .5, s * .72, s * .5, s * .72, '#8a4b3a');
  },
  buoy(c, s, col) {
    tri(c, -s * .7, s * .8, s * .7, s * .8, 0, -s, col);
    rect(c, -s * .42, -s * .08, s * .84, s * .34, '#ffffff');
    circle(c, 0, -s * 1.02, s * .22, '#264653');
  },
  crate(c, s, col) {
    rect(c, -s * .8, -s * .8, s * 1.6, s * 1.6, col);
    c.strokeStyle = 'rgba(70,45,20,.65)'; c.lineWidth = 3;
    c.strokeRect(-s * .8, -s * .8, s * 1.6, s * 1.6);
    line(c, -s * .8, -s * .8, s * .8, s * .8, 'rgba(70,45,20,.45)', 3);
    line(c, s * .8, -s * .8, -s * .8, s * .8, 'rgba(70,45,20,.45)', 3);
  },
  flower(c, s, col) {
    line(c, 0, s * 1.5, 0, s * .3, '#2d6a4f', 3.4);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      circle(c, Math.cos(a) * s * .62, Math.sin(a) * s * .62, s * .52, col);
    }
    circle(c, 0, 0, s * .45, '#fff3b0');
  },
  cat(c, s, col) {
    ellipse(c, 0, s * .42, s * .85, s * .5, col);
    circle(c, -s * .62, -s * .22, s * .52, col);
    tri(c, -s * 1.05, -s * .55, -s * .82, -s * 1.02, -s * .52, -s * .62, col);
    tri(c, -s * .5, -s * .68, -s * .24, -s * 1.02, -s * .16, -s * .5, col);
    c.strokeStyle = col; c.lineWidth = s * .26; c.lineCap = 'round';
    c.beginPath(); c.arc(s * .95, s * .1, s * .55, -0.4, 1.9); c.stroke();
    circle(c, -s * .78, -s * .26, 2.6, INK); circle(c, -s * .44, -s * .26, 2.6, INK);
  },
  dog(c, s, col) {
    ellipse(c, 0, s * .3, s * .95, s * .52, col);
    circle(c, s * .82, -s * .28, s * .5, col);
    ellipse(c, s * .62, -s * .62, s * .2, s * .42, '#5b3a29');
    rect(c, -s * .62, s * .66, s * .2, s * .5, col); rect(c, s * .42, s * .66, s * .2, s * .5, col);
    line(c, -s * .92, s * .05, -s * 1.3, -s * .5, col, s * .24);
    circle(c, s * .95, -s * .34, 3, INK); circle(c, s * 1.28, -s * .16, s * .13, INK);
  },
  flag(c, s, col) {
    line(c, -s * .7, s * 1.1, -s * .7, -s, '#5b3a29', 4);
    c.fillStyle = col; c.beginPath();
    c.moveTo(-s * .7, -s); c.quadraticCurveTo(0, -s * 1.25, s * .95, -s * .82);
    c.quadraticCurveTo(0, -s * .5, -s * .7, -s * .34); c.closePath(); c.fill();
  },
  wave(c, s, col) {
    c.strokeStyle = col; c.lineWidth = 4.5; c.lineCap = 'round';
    for (const dy of [-s * .35, s * .25]) {
      c.beginPath();
      for (let x = -s; x <= s; x += 4) c[x === -s ? 'moveTo' : 'lineTo'](x, dy + Math.sin(x / s * 3.1) * s * .22);
      c.stroke();
    }
  },
  fish(c, s, col) {
    ellipse(c, 0, 0, s, s * .52, col);
    tri(c, s * .82, 0, s * 1.35, -s * .55, s * 1.35, s * .55, col);
    circle(c, -s * .55, -s * .1, 3, INK);
    c.strokeStyle = INK; c.lineWidth = 2.4;
    c.beginPath(); c.arc(-s * .1, 0, s * .42, -1.1, 1.1); c.stroke();
  },
  starfish(c, s, col) { PAINTERS.star(c, s, col); circle(c, 0, 0, 3, '#fff3b0'); },
  fence(c, s, col) {
    for (let i = -2; i <= 2; i++) {
      rect(c, i * s * .42 - s * .14, -s * .72, s * .28, s * 1.44, col);
      tri(c, i * s * .42 - s * .14, -s * .72, i * s * .42 + s * .14, -s * .72, i * s * .42, -s * 1.02, col);
    }
    rect(c, -s * 1.05, -s * .34, s * 2.1, s * .17, col);
    rect(c, -s * 1.05, s * .28, s * 2.1, s * .17, col);
  },
  blanket(c, s, col) {
    c.save(); c.transform(1, 0, -0.28, 0.52, 0, 0);
    rect(c, -s, -s * .8, s * 2, s * 1.6, col);
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = -2; i < 3; i++) { c.fillRect(i * s * .42 - 3, -s * .8, 6, s * 1.6); c.fillRect(-s, i * s * .34 - 3, s * 2, 6); }
    c.restore();
  },
  basket(c, s, col) {
    tri(c, -s, -s * .25, s, -s * .25, s * .68, s * .85, col);
    tri(c, -s, -s * .25, -s * .68, s * .85, s * .68, s * .85, col);
    c.strokeStyle = col; c.lineWidth = 5;
    c.beginPath(); c.arc(0, -s * .25, s * .78, Math.PI, 0); c.stroke();
    rect(c, -s * 1.04, -s * .42, s * 2.08, s * .24, '#8a5a3b');
    circle(c, -s * .4, -s * .5, s * .3, '#e63946'); circle(c, s * .35, -s * .52, s * .3, '#ffd166');
  },
  teapot(c, s, col) {
    ellipse(c, 0, s * .22, s * .92, s * .68, col);
    tri(c, -s * .8, s * .05, -s * 1.42, -s * .5, -s * .72, s * .5, col);
    c.strokeStyle = col; c.lineWidth = s * .24;
    c.beginPath(); c.arc(s * .98, s * .1, s * .46, -1.2, 1.2); c.stroke();
    circle(c, 0, -s * .52, s * .22, '#264653'); rect(c, -s * .55, s * .82, s * 1.1, 4, INK);
  },
  cake(c, s, col) {
    rect(c, -s, -s * .05, s * 2, s * .72, '#f7d9b0');
    rect(c, -s, -s * .42, s * 2, s * .42, col);
    for (let i = -3; i <= 3; i++) circle(c, i * s * .28, -s * .02, s * .17, col);
    circle(c, 0, -s * .66, s * .24, '#e63946');
    line(c, 0, -s * .82, s * .16, -s * 1.05, '#2d6a4f', 3);
  },
  kite(c, s, col) {
    tri(c, 0, -s * 1.15, s * .8, 0, 0, s * 1.15, col);
    tri(c, 0, -s * 1.15, -s * .8, 0, 0, s * 1.15, '#ffd166');
    c.strokeStyle = 'rgba(38,70,83,.7)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, s * 1.15); c.quadraticCurveTo(s * .7, s * 1.9, s * .15, s * 2.7); c.stroke();
    tri(c, s * .3, s * 1.72, s * .72, s * 1.86, s * .34, s * 2.06, '#06d6a0');
  },
  balloon(c, s, col) {
    ellipse(c, 0, -s * .25, s * .82, s, col);
    ellipse(c, -s * .3, -s * .62, s * .22, s * .36, 'rgba(255,255,255,.55)');
    tri(c, -s * .16, s * .72, s * .16, s * .72, 0, s * .98, col);
    c.strokeStyle = 'rgba(38,70,83,.65)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(0, s * .98); c.quadraticCurveTo(s * .4, s * 1.6, 0, s * 2.2); c.stroke();
  },
  mushroom(c, s, col) {
    rect(c, -s * .34, -s * .05, s * .68, s * .95, '#f4ead8');
    c.fillStyle = col; c.beginPath(); c.arc(0, -s * .02, s * .95, Math.PI, 0); c.closePath(); c.fill();
    circle(c, -s * .42, -s * .42, s * .17, '#fff'); circle(c, s * .3, -s * .62, s * .14, '#fff');
    circle(c, s * .55, -s * .22, s * .12, '#fff');
  },
  butterfly(c, s, col) {
    ellipse(c, -s * .62, -s * .35, s * .62, s * .45, col);
    ellipse(c, s * .62, -s * .35, s * .62, s * .45, col);
    ellipse(c, -s * .5, s * .42, s * .48, s * .36, col);
    ellipse(c, s * .5, s * .42, s * .48, s * .36, col);
    ellipse(c, 0, 0, s * .16, s * .78, '#264653');
    line(c, 0, -s * .7, -s * .5, -s * 1.25, '#264653', 2.4);
    line(c, 0, -s * .7, s * .5, -s * 1.25, '#264653', 2.4);
  },
  apple(c, s, col) {
    circle(c, -s * .38, s * .18, s * .68, col); circle(c, s * .38, s * .18, s * .68, col);
    line(c, 0, -s * .35, s * .14, -s * .95, '#7a4a2b', 3.4);
    ellipse(c, s * .5, -s * .72, s * .42, s * .2, '#40916c');
  },
  lantern(c, s, col) {
    line(c, 0, -s * 1.9, 0, -s * .95, 'rgba(240,230,200,.75)', 2.4);
    ellipse(c, 0, 0, s * .82, s, col);
    c.strokeStyle = 'rgba(90,40,20,.4)'; c.lineWidth = 2.2;
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(0, 0, Math.abs(k) * s * 1.5 + 2, s, 0, 0, 7); c.stroke(); }
    rect(c, -s * .34, -s * 1.12, s * .68, s * .2, '#8a5a3b');
    rect(c, -s * .34, s * .94, s * .68, s * .2, '#8a5a3b');
    line(c, 0, s * 1.14, 0, s * 1.62, '#ffd166', 3.4);
  },
  stall(c, s, col) {
    rect(c, -s * .82, -s * .18, s * 1.64, s * 1.05, '#6b4a35');
    rect(c, -s * .82, s * .28, s * 1.64, s * .16, '#8a5a3b');
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#f4f1ea' : col;
      c.beginPath();
      const x = -s + i * s * .34;
      c.moveTo(x, -s * .18); c.lineTo(x + s * .34, -s * .18); c.lineTo(x + s * .24, -s * .92); c.lineTo(x + s * .1, -s * .92);
      c.closePath(); c.fill();
      circle(c, x + s * .17, -s * .16, s * .17, i % 2 ? '#f4f1ea' : col);
    }
    circle(c, -s * .5, s * .08, s * .17, '#ef476f'); circle(c, -s * .16, s * .08, s * .17, '#ffd166');
    circle(c, s * .2, s * .08, s * .17, '#06d6a0'); circle(c, s * .54, s * .08, s * .17, '#f4845f');
    rect(c, -s * .7, s * .55, s * .42, s * .34, '#277da1'); rect(c, s * .28, s * .55, s * .42, s * .34, '#e4572e');
  },
};

export function drawProp(c, prop) {
  const paint = PAINTERS[prop.t];
  if (!paint) return;
  c.save();
  c.translate(prop.x, prop.y);
  if (prop.f) c.scale(-1, 1);
  paint(c, prop.s, prop.c);
  c.restore();
}

// Paint one whole picture (570x500) with its sky, ground and props.
export function drawScene(c, scene, props) {
  const grad = c.createLinearGradient(0, 0, 0, 500);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  c.fillStyle = grad; c.fillRect(0, 0, 570, 500);
  // distant rolling hills, deterministic so both twins match exactly
  c.fillStyle = 'rgba(255,255,255,.20)';
  c.beginPath(); c.moveTo(0, scene.groundY);
  for (let x = 0; x <= 570; x += 30) {
    c.lineTo(x, scene.groundY - 26 - Math.sin(x / 95 + scene.id.length) * 20);
  }
  c.lineTo(570, scene.groundY); c.closePath(); c.fill();
  c.fillStyle = scene.ground; c.fillRect(0, scene.groundY, 570, 500 - scene.groundY);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, scene.groundY, 570, 5);
  // ground texture: seeded speckles / ripples, identical on both copies
  let seed = 1234567 + scene.id.length * 999;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  c.strokeStyle = 'rgba(255,255,255,.30)'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 18 + rand() * 534, y = scene.groundY + 16 + rand() * (468 - scene.groundY);
    const w = 12 + rand() * 22;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke();
  }
  for (const prop of props) drawProp(c, prop);
  // soft vignette to make each picture feel like a printed postcard
  const vig = c.createRadialGradient(285, 240, 240, 285, 250, 470);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,25,35,.18)');
  c.fillStyle = vig; c.fillRect(0, 0, 570, 500);
}
