import { everyFrame, onPhone } from "./pace";

// Interactive constellation from the original page, sized to whatever box it
// is given (the whole screen behind a page).
export function makeNeuralCT(canvas, hero, pageId) {
  if (!canvas || !hero) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  function sn(x, y, t) {
    return (
      (Math.sin(x * 0.8 + t * 0.4) * Math.cos(y * 0.6 + t * 0.3) +
        Math.sin(x * 0.3 - y * 0.5 + t * 0.25) * 0.5 +
        Math.cos(x * 1.1 + y * 0.4 + t * 0.18) * 0.3) /
      1.8
    );
  }
  const _c = {};
  function hr(hex, a) {
    const k = hex + a;
    if (_c[k]) return _c[k];
    hex = hex.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16),
      g = parseInt(hex.slice(2, 4), 16),
      b = parseInt(hex.slice(4, 6), 16);
    return (_c[k] = `rgba(${r},${g},${b},${a.toFixed(3)})`);
  }
  function pal() {
    var dk = document.documentElement.getAttribute("data-theme") !== "light";
    return dk
      ? {
          nSm: "#9cbcff",
          nMd: "#6c9cff",
          nHub: "#2f6bff",
          line: [120, 170, 255],
          lOp: 0.17,
          gCol: [80, 140, 255],
          gOp: 0.07,
          aOp: 0.08,
          pulse: [150, 195, 255],
        }
      : {
          nSm: "#6c9cff",
          nMd: "#2f6bff",
          nHub: "#0f52ba",
          line: [47, 107, 255],
          lOp: 0.24,
          gCol: [47, 107, 255],
          gOp: 0.1,
          aOp: 0.08,
          pulse: [15, 82, 186],
        };
  }
  let W = 0,
    H = 0,
    T = 0,
    nodes = [],
    raf = null,
    pulse = null;
  const mouse = { x: -9999, y: -9999 };
  const LAYERS = [
    { count: 38, rMin: 1.1, rMax: 2.0, sM: 0.28, oM: 0.55, hub: 0 },
    { count: 28, rMin: 2.0, rMax: 3.5, sM: 0.55, oM: 0.8, hub: 0 },
    { count: 8, rMin: 4.5, rMax: 7.0, sM: 0.75, oM: 1.0, hub: 1.0 },
  ];
  class Node {
    constructor(li, seeds) {
      this.layer = li;
      const L = LAYERS[li];
      const seed = seeds[Math.floor(Math.random() * seeds.length)];
      const sp = 180 + Math.random() * 220;
      const ang = Math.random() * Math.PI * 2;
      this.x = Math.max(
        0,
        Math.min(W, seed.x + Math.cos(ang) * sp * Math.random()),
      );
      this.y = Math.max(
        0,
        Math.min(H, seed.y + Math.sin(ang) * sp * Math.random()),
      );
      this.ox = this.x;
      this.oy = this.y;
      this.r = L.rMin + Math.random() * (L.rMax - L.rMin);
      this.isHub = L.hub > 0 && Math.random() < L.hub;
      if (this.isHub) this.r = 5 + Math.random() * 2.5;
      if (onPhone()) this.r *= 0.6;
      this.nx = Math.random() * 100;
      this.ny = Math.random() * 100;
      this.ns = (0.12 + Math.random() * 0.18) * L.sM;
      this.dR = (22 + Math.random() * 35) * 1.25;
      this.dx = 0;
      this.dy = 0;
      this.peers = [];
      this.maxC = this.isHub ? 7 : li === 0 ? 2 : 4;
      this.oM = L.oM;
      this.phase = Math.random() * Math.PI * 2;
    }
    pos() {
      return { x: this.ox + this.dx, y: this.oy + this.dy };
    }
    update(t) {
      const nx = sn(this.nx, this.ny, t * this.ns);
      const ny = sn(this.ny + 77, this.nx + 33, t * this.ns * 0.9);
      this.ox = this.x + nx * this.dR;
      this.oy = this.y + ny * this.dR;
      const { x: px, y: py } = this.pos();
      const dd = Math.sqrt((px - mouse.x) ** 2 + (py - mouse.y) ** 2);
      const rR = this.isHub ? 130 : 90;
      const rS = this.isHub ? 22 : 14;
      if (dd < rR && dd > 0.5) {
        const f = ((rR - dd) / rR) ** 1.4 * rS;
        this.dx += ((px - mouse.x) / dd) * f * 0.07;
        this.dy += ((py - mouse.y) / dd) * f * 0.07;
      } else {
        this.dx *= 0.982;
        this.dy *= 0.982;
      }
      this.phase += 0.012;
    }
  }
  function spawnPulse() {
    const hubs = nodes.filter((n) => n.isHub && n.peers.length > 0);
    if (!hubs.length) return;
    const src = hubs[Math.floor(Math.random() * hubs.length)];
    if (!src.peers.length) return;
    pulse = {
      src,
      dst: src.peers[Math.floor(Math.random() * src.peers.length)],
      t: 0,
      dur: 60,
    };
  }
  function buildGraph() {
    nodes.forEach((n) => {
      n.peers = [];
    });
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const pa = a.pos();
      const mD = a.layer === 0 ? 120 : a.layer === 1 ? 150 : 190;
      const cands = [];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        if (Math.abs(a.layer - b.layer) > 1) continue;
        const pb = b.pos();
        const d = Math.sqrt((pa.x - pb.x) ** 2 + (pa.y - pb.y) ** 2);
        if (d < mD) cands.push({ node: b, d });
      }
      cands.sort((x, y) => x.d - y.d);
      const take = Math.min(cands.length, a.maxC - a.peers.length);
      for (let k = 0; k < take; k++) {
        const b = cands[k].node;
        if (b.peers.length >= b.maxC) continue;
        a.peers.push(b);
        b.peers.push(a);
      }
    }
  }
  function resize() {
    W = canvas.width = hero.offsetWidth || window.innerWidth;
    H = canvas.height = hero.offsetHeight || 300;
  }
  function init() {
    resize();
    nodes = [];
    // a whole screen needs more stars than the top band did
    const many = Math.min(3, Math.max(1, (W * H) / 500000));
    const seeds = Array.from({ length: Math.round(6 * many * 2) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
    }));
    LAYERS.forEach((L, li) => {
      for (let i = 0; i < L.count * many; i++) nodes.push(new Node(li, seeds));
    });
    buildGraph();
    setTimeout(spawnPulse, 2800);
  }
  function drawEdges(P) {
    ctx.lineCap = "round";
    for (let layer = 0; layer <= 2; layer++) {
      nodes
        .filter((n) => n.layer === layer)
        .forEach((a) => {
          const pa = a.pos();
          a.peers.forEach((b) => {
            if (b.layer < layer) return;
            const pb = b.pos();
            const d = Math.sqrt((pa.x - pb.x) ** 2 + (pa.y - pb.y) ** 2);
            const mD = layer === 0 ? 120 : layer === 1 ? 150 : 190;
            const dF = 1 - d / mD;
            const lO = layer === 0 ? 0.55 : layer === 1 ? 0.8 : 1.0;
            const op = P.lOp * dF * lO;
            if (op < 0.004) return;
            const mx = (pa.x + pb.x) / 2,
              my = (pa.y + pb.y) / 2;
            const md = Math.sqrt((mx - mouse.x) ** 2 + (my - mouse.y) ** 2);
            const boost = md < 100 ? 1 + (1 - md / 100) * 1.4 : 1;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.strokeStyle = `rgba(${P.line[0]},${P.line[1]},${P.line[2]},${Math.min(op * boost, 0.38).toFixed(3)})`;
            ctx.lineWidth =
              (layer === 0 ? 0.5 : layer === 1 ? 0.7 : 0.9) * boost;
            ctx.stroke();
          });
        });
    }
  }
  function drawNodes(P) {
    nodes.forEach((n) => {
      const { x, y } = n.pos();
      const br = 0.8 + 0.2 * Math.sin(n.phase);
      const r = n.r * br;
      const lO = n.layer === 0 ? 0.45 : n.layer === 1 ? 0.7 : 1.0;
      const op = n.oM * lO;
      const gR = Math.min(r * 3.5, n.isHub ? 12 : 8);
      const gO = P.gOp * (n.isHub ? 1.6 : 1.0) * lO;
      if (gO > 0.005) {
        const grd = ctx.createRadialGradient(x, y, 0, x, y, gR);
        grd.addColorStop(
          0,
          `rgba(${P.gCol[0]},${P.gCol[1]},${P.gCol[2]},${gO.toFixed(3)})`,
        );
        grd.addColorStop(
          0.5,
          `rgba(${P.gCol[0]},${P.gCol[1]},${P.gCol[2]},${(gO * 0.3).toFixed(3)})`,
        );
        grd.addColorStop(1, `rgba(${P.gCol[0]},${P.gCol[1]},${P.gCol[2]},0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(x, y, gR, 0, Math.PI * 2);
        ctx.fill();
      }
      const col = n.isHub ? P.nHub : n.layer === 0 ? P.nSm : P.nMd;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = hr(col, op);
      ctx.fill();
      if (n.isHub) {
        ctx.beginPath();
        ctx.arc(x, y, r + 1.5, 0, Math.PI * 2);
        ctx.strokeStyle = hr(P.nHub, op * 0.25);
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    });
  }
  function drawPulse(P) {
    if (!pulse) return;
    pulse.t++;
    if (pulse.t >= pulse.dur) {
      pulse = null;
      setTimeout(spawnPulse, 3500 + Math.random() * 4000);
      return;
    }
    const prog = pulse.t / pulse.dur;
    const ease =
      prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
    const pa = pulse.src.pos();
    const pb = pulse.dst.pos();
    const px = pa.x + (pb.x - pa.x) * ease;
    const py = pa.y + (pb.y - pa.y) * ease;
    const t0 = Math.max(0, ease - 0.18);
    const tx0 = pa.x + (pb.x - pa.x) * t0;
    const ty0 = pa.y + (pb.y - pa.y) * t0;
    const opacity = Math.sin(prog * Math.PI) * 0.75;
    const grad = ctx.createLinearGradient(tx0, ty0, px, py);
    grad.addColorStop(0, `rgba(${P.pulse[0]},${P.pulse[1]},${P.pulse[2]},0)`);
    grad.addColorStop(
      0.6,
      `rgba(${P.pulse[0]},${P.pulse[1]},${P.pulse[2]},${(opacity * 0.5).toFixed(3)})`,
    );
    grad.addColorStop(
      1,
      `rgba(${P.pulse[0]},${P.pulse[1]},${P.pulse[2]},${opacity.toFixed(3)})`,
    );
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.lineTo(px, py);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.stroke();
    const hGrd = ctx.createRadialGradient(px, py, 0, px, py, 5);
    hGrd.addColorStop(
      0,
      `rgba(${P.pulse[0]},${P.pulse[1]},${P.pulse[2]},${opacity.toFixed(3)})`,
    );
    hGrd.addColorStop(1, `rgba(${P.pulse[0]},${P.pulse[1]},${P.pulse[2]},0)`);
    ctx.fillStyle = hGrd;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawAura(P) {
    if (mouse.x < -100) return;
    const grd = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      120,
    );
    grd.addColorStop(
      0,
      `rgba(${P.gCol[0]},${P.gCol[1]},${P.gCol[2]},${P.aOp.toFixed(3)})`,
    );
    grd.addColorStop(1, `rgba(${P.gCol[0]},${P.gCol[1]},${P.gCol[2]},0)`);
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  var fr = 0;
  function loop() {
    draw(1);
    raf = everyFrame(draw);
  }
  // raf stops the drawing
  function stop() {
    if (raf) raf();
    raf = null;
  }
  function draw(steps) {
    if (++fr % (240 / steps) === 0) buildGraph();
    T += window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 0.09 * steps;
    const P = pal();
    ctx.clearRect(0, 0, W, H);
    drawAura(P);
    for (let i = 0; i < steps; i++) nodes.forEach((n) => n.update(T));
    drawEdges(P);
    drawNodes(P);
    drawPulse(P);
  }
  function startIfHome() {
    const hp = document.getElementById(pageId);
    if (hp && hp.classList.contains("active")) {
      if (!raf) {
        init();
        loop();
      }
    } else {
      stop();
    }
  }
  // the canvas sits behind the page, so the pointer is followed on the window
  const listening = new AbortController();
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, {
      passive: true,
      signal: listening.signal,
    });
  const follow = (at) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = at.clientX - r.left;
    mouse.y = at.clientY - r.top;
  };
  listen(window, "mousemove", follow);
  listen(window, "touchmove", (e) => follow(e.touches[0]));
  listen(document.documentElement, "mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });
  let rt;
  listen(window, "resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // a phone's address bar changes the height a little while scrolling:
      // keep the same stars then
      const same =
        hero.offsetWidth === W && Math.abs(hero.offsetHeight - H) < 150;
      if (raf && !same) {
        stop();
        init();
        loop();
      }
    }, 220);
  });
  const start = setTimeout(startIfHome, 100);
  return () => {
    clearTimeout(start);
    clearTimeout(rt);
    listening.abort();
    stop();
  };
}
