'use strict';
// Gate art is image-based; this file also supplies shared gate timing and collision helpers.

const GATE_MAIN_IMAGE = new Image();
const GATE_CLOSED_IMAGE = new Image();
const redrawGate = () => { if (typeof draw === 'function') draw(); };
GATE_MAIN_IMAGE.onload = redrawGate;
GATE_MAIN_IMAGE.onerror = () => console.error('Could not load the main gate image: assets/gate_main.png');
GATE_MAIN_IMAGE.src = 'assets/gate_main.png';
GATE_CLOSED_IMAGE.onload = redrawGate;
GATE_CLOSED_IMAGE.onerror = () => console.error('Could not load the closed gate image: assets/gate_closed.png');
GATE_CLOSED_IMAGE.src = 'assets/gate_closed.png';

function gateImage() {
  const closed = typeof S !== 'undefined' && S && gateClosedAt(S.min);
  return closed && GATE_CLOSED_IMAGE.complete && GATE_CLOSED_IMAGE.naturalWidth
    ? GATE_CLOSED_IMAGE
    : GATE_MAIN_IMAGE;
}

// Draw the supplied front-gate image centred on cx with its base on baseY.
function drawGateFront(g, cx, baseY, width = 400, alpha = 1) {
  const image = gateImage();
  if (!image.complete || !image.naturalWidth) return;
  const height = width * image.naturalHeight / image.naturalWidth;
  g.save();
  g.globalAlpha *= alpha;
  g.drawImage(image, cx - width / 2, baseY - height, width, height);
  g.restore();
}

function drawGateArt(g, gi, alpha = 1) {
  const width = gi.width || 400;
  if (gi.horiz) {
    const cx = gi.freePosition ? gi.x : gi.at;
    const baseY = gi.freePosition ? gi.y : gi.side === 'N' ? 140 : gi.y - 6;
    drawGateFront(g, cx, baseY, width, alpha);
    return;
  }
  const x = gi.freePosition ? gi.x : gi.x + (gi.side === 'W' ? 72 : -72);
  const y = gi.freePosition ? gi.y : gi.at;
  const image = gateImage();
  if (!image.complete || !image.naturalWidth) return;
  const height = width * image.naturalHeight / image.naturalWidth;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(gi.side === 'W' ? -Math.PI / 2 : Math.PI / 2);
  g.drawImage(image, -width / 2, -height / 2, width, height);
  g.restore();
}

// Back gate: two brick pillars with cream caps, a grille slid open against the wall and a small "BACK GATE" sign.
const BACK_GATE_OPEN_IMG = new Image(); BACK_GATE_OPEN_IMG.src = 'assets/back_gate_open.png';
const BACK_GATE_CLOSED_IMG = new Image(); BACK_GATE_CLOSED_IMG.src = 'assets/back_gate_closed.png';
function drawBackGate(g, bi, alpha = 1) {
  const closed = (typeof gateClosedAt === 'function' && typeof S !== 'undefined' && S) ? gateClosedAt(S.min) : false;
  const img = closed ? BACK_GATE_CLOSED_IMG : BACK_GATE_OPEN_IMG;
  if (!img || !img.complete || !img.naturalWidth) return;
  const width = 150;
  const height = width * (img.naturalHeight / img.naturalWidth);
  g.save();
  g.globalAlpha *= alpha;
  if (bi.horiz) {
    const cx = bi.at ?? bi.x;
    const baseY = bi.side === 'N' ? (bi.y + 90) : (bi.y - 6);
    g.drawImage(img, cx - width / 2, baseY - height, width, height);
  } else {
    const x = bi.x + (bi.side === 'W' ? 52 : -52);
    const y = bi.at ?? bi.y;
    g.translate(x, y);
    g.rotate(bi.side === 'W' ? -Math.PI / 2 : Math.PI / 2);
    g.drawImage(img, -width / 2, -height / 2, width, height);
  }
  g.restore();
}

function gateClosedAt(min) {
  return min >= 22 * 60 || min < 5 * 60;
}

function gateClosedBarrierBoxes(gi) {
  if (!gi) return [];
  if (gi.horiz) {
    const x = gi.freePosition ? gi.at - 210 : gi.at - 210;
    return [{ x, y: gi.side === 'N' ? gi.y - 8 : gi.y - 24, w: 420, h: 18 }];
  }
  const y = gi.freePosition ? gi.y - 210 : gi.at - 210;
  return [{ x: gi.side === 'W' ? gi.x - 8 : gi.x - 24, y, w: 18, h: 420 }];
}

function backGateClosedBarrierBoxes(gi) {
  if (!gi) return [];
  const scale = gi.width / 230;
  if (gi.freePosition) {
    if (gi.horiz) return [{ x: gi.x - 85 * scale, y: gi.y - 9, w: 170 * scale, h: 18 }];
    return [{ x: gi.x - 9, y: gi.y - 85 * scale, w: 18, h: 170 * scale }];
  }
  if (gi.horiz) {
    return [{ x: gi.at - 85 * scale, y: gi.side === 'N' ? gi.y - 8 : gi.y - 24, w: 170 * scale, h: 18 }];
  }
  return [{ x: gi.side === 'W' ? gi.x - 8 : gi.x - 24, y: gi.at - 85 * scale, w: 18, h: 170 * scale }];
}
