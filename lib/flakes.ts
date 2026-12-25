// Snowflake shapes. Each is one arm, pointing up from the centre in a box of
// radius 40, repeated six times.
type Arm = (ctx: CanvasRenderingContext2D) => void;

function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}
// a pair of side branches at distance d, pointing outwards
function branches(ctx: CanvasRenderingContext2D, d: number, size: number) {
  line(ctx, 0, -d, size * 0.87, -d - size * 0.5);
  line(ctx, 0, -d, -size * 0.87, -d - size * 0.5);
}
function hexagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
}

const arms: Arm[] = [
  // classic star with two pairs of branches
  (c) => {
    line(c, 0, 0, 0, -38);
    branches(c, 16, 13);
    branches(c, 27, 9);
  },
  // fern: many short branches
  (c) => {
    line(c, 0, 0, 0, -39);
    [9, 16, 23, 30].forEach((d, i) => branches(c, d, 12 - i * 2.4));
  },
  // hexagon plate with short spokes
  (c) => {
    line(c, 0, 0, 0, -36);
    hexagon(c, 0, 0, 17);
    branches(c, 27, 9);
  },
  // diamond tips
  (c) => {
    line(c, 0, 0, 0, -27);
    line(c, 0, -27, 5, -33);
    line(c, 5, -33, 0, -39);
    line(c, 0, -39, -5, -33);
    line(c, -5, -33, 0, -27);
    branches(c, 13, 9);
  },
  // little plates at the ends
  (c) => {
    line(c, 0, 0, 0, -27);
    hexagon(c, 0, -32, 6);
    branches(c, 15, 8);
  },
  // wide forks
  (c) => {
    line(c, 0, 0, 0, -38);
    branches(c, 24, 15);
    line(c, 0, -10, 8.7, -15);
    line(c, 8.7, -15, 0, -20);
    line(c, 0, -10, -8.7, -15);
    line(c, -8.7, -15, 0, -20);
  },
];

export const kinds = arms.length;

// Draws each shape once, with a soft glow, ready to be stamped on the sky.
export function drawFlakes(color: string): HTMLCanvasElement[] {
  return arms.map((arm) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 100;
    const c = canvas.getContext("2d")!;
    c.translate(50, 50);
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = color;
    // the original pale blue has a deeper blue glow
    c.shadowColor = color === "#a9d2ff" ? "#3f8cff" : color;
    c.shadowBlur = 8;
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      arm(c);
      c.rotate(Math.PI / 3);
    }
    c.stroke();
    return canvas;
  });
}
