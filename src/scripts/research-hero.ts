type Point = [number, number];

export function initResearchHero(root: HTMLElement) {
  const figure = root.querySelector<HTMLButtonElement>('.hero-figure')!;
  const canvas = figure.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const choices = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-topic]'));
  const description = root.querySelector<HTMLElement>('#hero-description')!;
  const descriptions = [
    'Representation. A curved landscape connects neighboring observations.',
    'Anticipation. Several possible paths branch from one starting point.',
    'Collaboration. Agents form groups, with some connections crossing between groups.',
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cols = 29,
    rows = 17;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const smooth = (x: number) => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };
  const bell = (x: number, y: number, spread: number) => Math.exp(-(x * x + y * y) / spread);
  // Centers and radii for the four communities.
  const groups = [
    [119, 133, 84, 78],
    [297, 84, 91, 65],
    [337, 211, 93, 68],
    [178, 226, 64, 51],
  ];
  function terrain(u: number, v: number): Point {
    const x = u * 2 - 1,
      y = v * 2 - 1;
    const height =
      117 * bell(x - 0.24, y + 0.15, 0.28) +
      61 * bell(x + 0.62, y - 0.11, 0.19) +
      21 * bell(x - 0.8, y - 0.73, 0.2) -
      19 * bell(x + 0.1, y - 0.68, 0.25);
    return [240 + 143 * x - 78 * y, 168 + 45 * x + 69 * y - height];
  }
  function branch(u: number, v: number): Point {
    const lane = 2 * v - 1;
    const fork = smooth((u - 0.08) / 0.8);
    const wobble = Math.sin(u * 6.1 + lane * 3.8) * 11 * Math.sin(u * Math.PI);
    return [27 + 423 * u, 154 + lane * 116 * fork + wobble - 15 * Math.sin(u * 4.5)];
  }
  function community(index: number): Point {
    const g = index % groups.length,
      step = Math.floor(index / groups.length);
    const [cx, cy, rx, ry] = groups[g];
    const angle = Math.PI * (3 - Math.sqrt(5)) * step + g * 1.62;
    const r =
      Math.sqrt(step / Math.floor((cols * rows) / groups.length)) *
      (0.91 + 0.11 * Math.cos(step * 12.25 + g));
    return [cx + rx * r * Math.cos(angle), cy + ry * r * Math.sin(angle)];
  }
  // Each point has a fixed identity across all three research topics.
  const points = Array.from({ length: cols * rows }, (_, i) => {
    const row = Math.floor(i / cols),
      col = i % cols;
    const u = col / (cols - 1),
      v = row / (rows - 1);
    return { row, col, u, v, near: 0, layouts: [terrain(u, v), branch(u, v), community(i)] };
  });
  const positions = points.map((): Point => [0, 0]);
  const ridgeRow = 9;
  const graphEdges: [number, number][] = [];
  const graphNodes = new Set([0, 1, 2, 3]);
  for (let g = 0; g < 4; g++) {
    const members = [0, 3, 7, 10, 16, 22, 31, 40, 53, 66, 81, 95, 108].map((k) => g + k * 4);
    members.forEach((i, n) => {
      graphNodes.add(i);
      const earlier = members.slice(0, n).sort((a, b) => distance(a, i) - distance(b, i));
      for (const other of earlier.slice(0, n < 6 ? 2 : 1)) graphEdges.push([i, other]);
    });
  }
  function distance(a: number, b: number) {
    const p = points[a].layouts[2],
      q = points[b].layouts[2];
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  }
  const ink = getComputedStyle(figure).color;
  const paper = getComputedStyle(document.documentElement).backgroundColor;
  let active = 0,
    frame = 0,
    started = 0,
    morphing = false;
  let weights = [1, 0, 0],
    initial = weights.slice();
  let pointer = [240, 151, 0],
    target = pointer.slice();
  const duration = 720;
  function stroke(ids: number[], alpha: number, width: number, dash: number[] = []) {
    if (alpha < 0.001) return;
    ctx.beginPath();
    ids.forEach((id, j) => {
      const p = positions[id];
      if (j === 0) ctx.moveTo(...p);
      else ctx.lineTo(...p);
    });
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function circle(id: number, r: number, opacity: number, ring = false) {
    const p = positions[id];
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    if (ring) {
      ctx.fillStyle = paper;
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.lineWidth = 1.35;
      ctx.stroke();
    } else ctx.fill();
  }
  const rowLines = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => r * cols + c),
  );
  const colLines = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => r * cols + c),
  );
  const trace = rowLines[ridgeRow];
  const lanes = [0, 4, 8, 12, 16];
  function paint() {
    ctx.setTransform(canvas.width / 480, 0, 0, canvas.height / 302, 0, 0);
    ctx.clearRect(0, 0, 480, 302);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const [surface, paths, social] = weights;
    const intensity = pointer[2];
    let nearestLane = 4,
      nearestGroup = 0,
      laneDist = Infinity,
      groupDist = Infinity;
    const guide = Math.max(6, Math.min(cols - 1, Math.round(((pointer[0] - 27) / 423) * (cols - 1))));
    points.forEach((point, i) => {
      const [a, b, c] = point.layouts;
      const x = a[0] * surface + b[0] * paths + c[0] * social;
      const y = a[1] * surface + b[1] * paths + c[1] * social;
      const dx = x - pointer[0],
        dy = y - pointer[1];
      const near = bell(dx, dy, 1880) * intensity;
      point.near = near;
      positions[i][0] =
        x + dx * near * 0.18 + intensity * (pointer[0] - 240) * (point.v - 0.5) * 0.055 * surface;
      positions[i][1] = y + dy * near * 0.18 - near * 12 * surface;
      if (point.col === guide && point.row % 4 === 0 && Math.abs(dy) < laneDist) {
        nearestLane = point.row;
        laneDist = Math.abs(dy);
      }
      if (i < 4 && Math.hypot(dx, dy) < groupDist) {
        nearestGroup = i;
        groupDist = Math.hypot(dx, dy);
      }
    });
    if (intensity < 0.2) {
      nearestLane = 4;
      nearestGroup = 0;
    }
    if (surface > 0.001) {
      rowLines.forEach((ids, r) => stroke(ids, surface * surface * (0.2 + r * 0.012), 0.72));
      colLines.forEach((ids) => stroke(ids, surface * surface * 0.16, 0.72));
      stroke(trace, surface * surface * 0.92, 1.6);
    }
    if (paths > 0.001) {
      for (const lane of lanes) {
        const selected = lane === nearestLane;
        stroke(
          rowLines[lane],
          paths * paths * (selected ? 0.94 : 0.45),
          selected ? 1.75 : 1.1,
          selected ? [] : [4, 5],
        );
      }
    }
    if (social > 0.001) {
      graphEdges.forEach(([a, b]) =>
        stroke([a, b], social * social * (a % 4 === nearestGroup ? 0.7 : 0.37), 1),
      );
      for (const pair of [
        [0, 1],
        [0, 3],
        [1, 2],
        [3, 2],
        [0, 2],
      ]) {
        const [a, b] = pair;
        ctx.beginPath();
        ctx.moveTo(...positions[a]);
        const midX = (positions[a][0] + positions[b][0]) / 2,
          midY = (positions[a][1] + positions[b][1]) / 2;
        ctx.quadraticCurveTo(midX + 12, midY - 27, ...positions[b]);
        ctx.globalAlpha = social * social * (pair.includes(nearestGroup) ? 0.88 : 0.27);
        ctx.lineWidth = pair.includes(nearestGroup) ? 1.55 : 1;
        ctx.stroke();
      }
    }
    points.forEach((pt, i) => {
      const onTerrain = pt.row === ridgeRow,
        onBranch = pt.row % 4 === 0 && pt.col % 4 === 0;
      const major = graphNodes.has(i);
      const branchAlpha = pt.row === nearestLane ? 1 : 0.68;
      const strength =
        surface * (onTerrain ? 0.96 : 0.31 + 0.42 * pt.v) +
        paths * (onBranch ? branchAlpha : 0.21 * smooth(pt.u * 3)) +
        social * (major ? 0.92 : 0.29);
      const r =
        surface * (onTerrain ? 1.75 : 1.08) +
        paths * (onBranch ? 2.65 : 0.87) +
        social * (major ? 2.7 : 1.12);
      circle(i, r + pt.near * 1.05, clamp(strength + pt.near * 0.56));
    });
    if (surface > 0.01) {
      for (const i of [2, 10, 17, 25]) circle(trace[i], 3.5, surface, true);
      circle(trace[17], 1.35, surface);
    }
    if (paths > 0.01) {
      circle(0, 5, paths, true);
      circle(nearestLane * cols + cols - 1, 7, paths, true);
      circle(nearestLane * cols + cols - 1, 3, paths);
    }
    if (social > 0.01) {
      for (let g = 0; g < 4; g++) {
        circle(g, 6.5, social, true);
        circle(g, 2.8, social);
      }
    }
    ctx.globalAlpha = 1;
  }

  function run(now: number) {
    frame = 0;
    if (morphing) {
      const progress = reduced.matches ? 1 : smooth((now - started) / duration);
      weights = initial.map((weight, i) => mix(weight, Number(i === active), progress));
      morphing = progress < 1;
    }
    let drifting = false;
    pointer = pointer.map((value, i) => {
      if (Math.abs(target[i] - value) < 0.004) return target[i];
      drifting = true;
      return mix(value, target[i], 0.19);
    });
    paint();
    if (morphing || drifting) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(run);
  }

  function select(index: number) {
    if (active === index) return;
    // Starting at the current blend keeps rapid changes continuous.
    initial = weights.slice();
    active = index;
    started = performance.now();
    morphing = true;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    description.textContent = descriptions[active];
    schedule();
  }

  choices.forEach((button, index) => {
    button.disabled = false;
    button.setAttribute('aria-pressed', String(index === active));
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') select(index);
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) select(index);
    });
    button.addEventListener('click', () => select(index));
  });
  figure.addEventListener('click', () => select((active + 1) % choices.length));
  figure.addEventListener('pointermove', (event) => {
    if (reduced.matches || event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    target = [
      ((event.clientX - rect.left) * 480) / rect.width,
      ((event.clientY - rect.top) * 302) / rect.height,
      1,
    ];
    schedule();
  });
  figure.addEventListener('pointerleave', () => {
    target[2] = 0;
    schedule();
  });
  reduced.addEventListener('change', () => {
    pointer[2] = target[2] = 0;
    schedule();
  });

  function size() {
    const rect = figure.getBoundingClientRect();
    const density = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    canvas.width = Math.max(1, Math.round(rect.width * density));
    canvas.height = Math.max(1, Math.round(rect.height * density));
    paint();
  }

  description.textContent = descriptions[active];
  figure.hidden = false;
  root.classList.add('is-ready');
  new ResizeObserver(size).observe(figure);
  size();
}
