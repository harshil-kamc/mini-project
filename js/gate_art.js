'use strict';
// ─────────────────────────────────────────────────────────────
//  The main front gate uses its supplied image. Side and back gates remain
//  image-based too (back gate uses open/closed PNGs). Shared by game/editor.
// ─────────────────────────────────────────────────────────────
const GATE_PAL = {
  ink: '#1b1b1b', dark: '#4f5560', darkHi: '#666c78', darkLo: '#3c4049', cap: '#ece8e0', capLo: '#c9c4ba',
  beam: '#3a3e47', beamHi: '#555a65', text: '#f4f1de', grille: '#dfe1e5', bar: '#7d828b', stone: '#a29d93',
  sign: '#262938', hedge: ['#2f7a3a', '#3f8f3a', '#52a35a'], tree: ['#2d6a4f', '#40916c', '#386641'],
};

const GATE_MAIN_IMAGE = new Image();
GATE_MAIN_IMAGE.onload = () => { if (typeof draw === 'function') draw(); };
GATE_MAIN_IMAGE.onerror = () => console.error('Could not load the main gate image: assets/gate_main.png');
GATE_MAIN_IMAGE.src = 'assets/gate_main.png';

// Draw the supplied front-gate image centred on cx with its base on baseY.
function drawGateFront(g, cx, baseY, width = 400, alpha = 1) {
  if (!GATE_MAIN_IMAGE.complete || !GATE_MAIN_IMAGE.naturalWidth) return;
  const height = width * GATE_MAIN_IMAGE.naturalHeight / GATE_MAIN_IMAGE.naturalWidth;
  g.save();
  g.globalAlpha *= alpha;
  g.drawImage(GATE_MAIN_IMAGE, cx - width / 2, baseY - height, width, height);
  g.restore();
}

// Side view for a gate on the east or west wall: pillars as tall blocks, the beam seen from above.
function drawGateSide(g, gi, alpha = 1) {
  const P = GATE_PAL, east = gi.side === 'E', [p1, p2] = gi.pillars, HGT = 110;
  g.save(); g.globalAlpha *= alpha; g.lineJoin = 'round'; g.strokeStyle = P.ink; g.lineWidth = 2.5;
  const block = (b, hgt, front, top) => {
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(b.x + 8, b.y + b.h - 6, b.w, 12);
    g.fillStyle = front; g.fillRect(b.x, b.y + b.h - hgt, b.w, hgt); g.strokeRect(b.x, b.y + b.h - hgt, b.w, hgt);
    g.fillStyle = top; g.fillRect(b.x, b.y - hgt, b.w, b.h); g.strokeRect(b.x, b.y - hgt, b.w, b.h);
  };
  // grille gates along the wall line
  const gx = p1.x + p1.w / 2 - 4;
  g.fillStyle = P.grille; g.fillRect(gx, p1.y + p1.h, 8, p2.y - p1.y - p1.h); g.strokeRect(gx, p1.y + p1.h, 8, p2.y - p1.y - p1.h);
  g.strokeStyle = P.bar; g.lineWidth = 1.2;
  for (let y = p1.y + p1.h + 6; y < p2.y; y += 6) { g.beginPath(); g.moveTo(gx, y); g.lineTo(gx + 8, y); g.stroke(); }
  g.strokeStyle = P.ink; g.lineWidth = 2.5;
  // the sign block in the middle, a hedge beside it
  const my = (p1.y + p2.y + p2.h) / 2;
  const sb = { x: east ? gx - 34 : gx + 12, y: my - 40, w: 22, h: 80 };
  for (let i = 0; i < 6; i++) { g.fillStyle = P.hedge[i % 3]; g.beginPath(); g.arc(east ? sb.x - 8 : sb.x + sb.w + 8, sb.y + 8 + i * 13, 8, 0, 7); g.fill(); g.stroke(); }
  block(sb, 34, P.stone, P.sign);
  block(p1, HGT, P.dark, P.cap); block(p2, HGT, P.dark, P.cap);
  // the beam across the pillar tops, with the college name along it
  const bx = p1.x + 6, bw = p1.w - 12, by = p1.y - HGT - 6, bh = p2.y + p2.h - p1.y + 12;
  g.fillStyle = P.beam; g.fillRect(bx, by, bw, bh); g.strokeRect(bx, by, bw, bh);
  g.save(); g.translate(bx + bw / 2, by + bh / 2); g.rotate(east ? Math.PI / 2 : -Math.PI / 2);
  g.fillStyle = P.text; g.font = 'bold 18px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('M.V.S.R. ENGINEERING COLLEGE', 0, 1);
  g.restore();
  g.restore();
}

// Back gate: two brick pillars with cream caps, a grille slid open against the wall and a small "BACK GATE" sign.
const BACK_GATE_OPEN_IMG = new Image(); BACK_GATE_OPEN_IMG.src = 'assets/back_gate_open.png';
const BACK_GATE_CLOSED_IMG = new Image(); BACK_GATE_CLOSED_IMG.src = 'assets/back_gate_closed.png';
function drawBackGate(g, bi, alpha = 1) {
  const closed = (typeof gateClosedAt === 'function' && typeof S !== 'undefined' && S) ? gateClosedAt(S.min) : false;
  const img = closed ? BACK_GATE_CLOSED_IMG : BACK_GATE_OPEN_IMG;
  if (img && img.complete && img.naturalWidth) {
    const [p1,p2] = bi.pillars || [];
    const w = Math.max(180, ((p2?.x||0) - (p1?.x||0) + (p2?.w||18)) * 1.8);
    const h = w * (img.naturalHeight / img.naturalWidth);
    const cx = bi.x ?? ((p1?.x||0) + ((p2?.x||0)-(p1?.x||0))/2);
    const baseY = (bi.y ?? (p1?.y||0)) + 18;
    g.save(); g.globalAlpha *= alpha;
    g.drawImage(img, cx - w/2, baseY - h, w, h);
    g.restore();
    return;
  }
  // fallback minimal marker (no procedural gate drawing)
  g.save(); g.globalAlpha *= alpha; g.fillStyle='#7a6a58';
  const [p1,p2]=bi.pillars||[]; if(p1&&p2){ g.fillRect(p1.x,p1.y,Math.max(10,p2.x-p1.x+p2.w),10); }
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
  if (gi.horiz) {
    return [{ x: gi.at - 85, y: gi.side === 'N' ? gi.y - 8 : gi.y - 24, w: 170, h: 18 }];
  }
  return [{ x: gi.side === 'W' ? gi.x - 8 : gi.x - 24, y: gi.at - 85, w: 18, h: 170 }];
}
