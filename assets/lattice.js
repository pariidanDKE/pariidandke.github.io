/* ============================================================
   Lattice — the site's drawings, all in one vocabulary:
   grey nodes joined by coloured edges.

   1. .lattice            the painted neural network on the homepage
   2. [data-glyph="…"]    a small emblem per project / paper
   3. figure.diagram      the explanatory diagrams, which build themselves in

   Plain SVG, no dependencies. Without JavaScript the hosts stay
   empty and collapse (see style.css).
   ============================================================ */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ----------------------------------------------------------
     Emblems. Coordinates are on a 4 × 3 grid; each edge is
     [from, to, kind] where kind a / b / c picks the colour and
     g draws a dashed "ghost" edge. Optional: hollow (ring nodes),
     big (larger nodes), fence ([x, y, w, h] dashed enclosures). To add one, add an entry and
     put <span class="glyph" data-glyph="name"></span> in the page.
     ---------------------------------------------------------- */
  const GLYPHS = {
    // depth: a room seen in one-point perspective
    'gemma-guide': {
      n: [[0, 0], [4, 0], [4, 3], [0, 3], [1.4, 1.05], [2.6, 1.05], [2.6, 1.95], [1.4, 1.95]],
      e: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a'], [3, 0, 'a'],
          [4, 5, 'b'], [5, 6, 'b'], [6, 7, 'b'], [7, 4, 'b'],
          [0, 4, 'c'], [1, 5, 'c'], [2, 6, 'c'], [3, 7, 'c']],
    },
    // a low-rank adapter: wide, narrow, wide
    'rollm': {
      n: [[0, 0], [0, 1], [0, 2], [0, 3], [2, 1], [2, 2], [4, 0], [4, 1], [4, 2], [4, 3]],
      e: [[0, 4, 'a'], [1, 4, 'a'], [2, 4, 'a'], [3, 4, 'a'], [0, 5, 'a'], [1, 5, 'a'], [2, 5, 'a'], [3, 5, 'a'],
          [4, 6, 'b'], [4, 7, 'b'], [4, 8, 'b'], [4, 9, 'b'], [5, 6, 'b'], [5, 7, 'b'], [5, 8, 'b'], [5, 9, 'b'],
          [4, 5, 'c']],
    },
    // an orchestrator and its subagents; the unsafe ones work behind a fence
    'hermes-curator': {
      n: [[0.3, 1.5], [2.3, 0.1], [2.3, 1.55], [2.3, 2.75], [3.8, 0.1], [3.8, 1.55], [3.8, 2.75]],
      e: [[0, 1, 'a'], [0, 2, 'a'], [0, 3, 'a'], [1, 4, 'b'], [2, 5, 'b'], [3, 6, 'b']],
      fence: [[1.75, 0.95, 2.6, 2.4]],
    },
    // a music library as a graph: beamed notes drawn as nodes and edges
    'tunemap': {
      n: [[0.9, 0.55], [0.9, 1.25], [0.9, 2.75], [3.3, 0.1], [3.3, 0.8], [3.3, 2.3]],
      e: [[0, 1, 'a'], [1, 2, 'a'], [3, 4, 'a'], [4, 5, 'a'], [0, 3, 'b'], [1, 4, 'c']],
      big: [2, 5],
    },
    // the knight's horned mask
    'hollow-knight-rl': {
      n: [[0.45, 0], [3.55, 0], [0.9, 1.3], [3.1, 1.3], [1.4, 2.9], [2.6, 2.9], [1.5, 1.95], [2.5, 1.95], [1.55, 1.0], [2.45, 1.0]],
      e: [[0, 2, 'a'], [0, 8, 'a'], [1, 3, 'a'], [1, 9, 'a'], [2, 8, 'c'], [8, 9, 'c'], [9, 3, 'c'], [2, 4, 'b'], [3, 5, 'b'], [4, 5, 'b']],
      big: [6, 7],
    },
    // a chat: messages left and right, with the one being looked for picked out
    'chattrace': {
      n: [[0, 0], [2.5, 0], [1.5, 1], [4, 1], [0, 2], [1.9, 2], [2.2, 3], [4, 3]],
      e: [[0, 1, 'a'], [2, 3, 'b'], [4, 5, 'c'], [6, 7, 'b']],
    },
    // many conversations distilled into one index
    'convo-digest': {
      n: [[0, 0], [0, 0.75], [0, 1.5], [0, 2.25], [0, 3], [2, 0.9], [2, 2.1], [4, 1.5]],
      e: [[0, 5, 'a'], [1, 5, 'a'], [2, 5, 'a'], [2, 6, 'b'], [3, 6, 'b'], [4, 6, 'b'],
          [5, 7, 'b'], [6, 7, 'a'], [5, 6, 'c']],
    },
    // alerts arrive by email: an envelope
    'job-alert-agent': {
      n: [[0, 0.2], [4, 0.2], [4, 2.8], [0, 2.8], [2, 1.75]],
      e: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a'], [3, 0, 'a'], [0, 4, 'b'], [1, 4, 'b']],
    },
    // a lattice with one node forgotten
    'pii-unlearning': {
      n: [[0.5, 0], [2, 0], [3.5, 0], [0.5, 1.5], [2, 1.5], [3.5, 1.5], [0.5, 3], [2, 3], [3.5, 3]],
      e: [[0, 1, 'a'], [1, 2, 'a'], [6, 7, 'a'], [7, 8, 'a'],
          [0, 3, 'b'], [3, 6, 'b'], [2, 5, 'b'], [5, 8, 'b'],
          [3, 4, 'g'], [4, 5, 'g'], [1, 4, 'g'], [4, 7, 'g']],
      hollow: [4],
    },
    // a survival curve stepping down
    'printhead-survival': {
      n: [[0, 0], [1.1, 0], [1.1, 1], [2.3, 1], [2.3, 2], [3.3, 2], [3.3, 3], [4, 3]],
      e: [[0, 1, 'a'], [1, 2, 'b'], [2, 3, 'a'], [3, 4, 'b'], [4, 5, 'a'], [5, 6, 'b'], [6, 7, 'a']],
    },
  };

  function drawGlyph(host) {
    const g = GLYPHS[host.dataset.glyph];
    if (!g) return;
    const U = 40, PAD = 12;
    const mini = host.classList.contains('glyph-mini');
    const px = ([x, y]) => [PAD + x * U, PAD + y * U];
    const svg = svgEl('svg', {
      viewBox: `0 0 ${4 * U + 2 * PAD} ${3 * U + 2 * PAD}`,
      'aria-hidden': 'true', focusable: 'false',
    });
    const edges = svgEl('g', { class: 'g-edges' }, svg);
    const nodes = svgEl('g', { class: 'g-nodes' }, svg);
    (g.fence || []).forEach(([x, y, w, h]) => {
      svgEl('rect', { x: PAD + x * U, y: PAD + y * U, width: w * U, height: h * U, rx: 12, class: 'g-fence' }, edges);
    });
    g.e.forEach(([a, b, kind], i) => {
      const [x1, y1] = px(g.n[a]), [x2, y2] = px(g.n[b]);
      const line = svgEl('line', { x1, y1, x2, y2, class: `g-edge e-${kind}` }, edges);
      if (kind !== 'g') line.setAttribute('pathLength', '1');
      line.style.setProperty('--i', i);
    });
    g.n.forEach((p, i) => {
      const [cx, cy] = px(p);
      const hollow = g.hollow && g.hollow.includes(i);
      const c = svgEl('circle', {
        cx, cy, r: (mini ? 8 : 5.5) * (g.big && g.big.includes(i) ? 2 : 1),
        class: hollow ? 'g-node g-hollow' : 'g-node',
      }, nodes);
      c.style.setProperty('--i', i);
    });
    host.appendChild(svg);
  }

  /* ----------------------------------------------------------
     The homepage network: a small neural net, painted, firing.

     Every edge has a weight (about half are zero, so each input
     lights its own pathway). When a neuron fires, a dab of paint
     runs along each of its live connections; where the dabs land,
     the next neuron adds them up, and if tanh of the sum clears a
     threshold it fires in turn. So a signal visibly travels left
     to right, and the route it took stays painted for a moment.

     Colour is a positive weight, thin dark ink a negative one.
     It fires once when the page opens, then rests as a finished
     painting and stops animating. Hover a neuron and that one
     fires, once. A click draws new weights.
     ---------------------------------------------------------- */
  const NET_WIDE = [3, 5, 7, 7, 5, 3];
  const NET_NARROW = [3, 5, 5, 3];
  const INKS = [[53, 99, 233], [23, 166, 115], [242, 169, 59]];   // blue, green, amber: left to right
  const inkAt = (t) => {
    const s = Math.max(0, Math.min(1, t)) * (INKS.length - 1);
    const i = Math.min(INKS.length - 2, Math.floor(s)), f = s - i;
    return INKS[i].map((c, k) => Math.round(c + (INKS[i + 1][k] - c) * f));
  };

  function network(host) {
    let stop = () => {};

    function build() {
      stop();
      host.textContent = '';
      const narrow = host.clientWidth < 520;
      const sizes = narrow ? NET_NARROW : NET_WIDE;
      host.dataset.variant = narrow ? 'narrow' : 'wide';
      const W = narrow ? 348 : 760, H = narrow ? 250 : 300, PX = 30, PY = 28;
      host.style.aspectRatio = `${W} / ${H}`;
      host.style.maxWidth = `${W}px`;
      const L = sizes.length, rows = Math.max(...sizes);
      const gapX = (W - 2 * PX) / (L - 1), gapY = (H - 2 * PY) / (rows - 1);

      // a fixed seed for the hand-drawn wobble, so the drawing is the same on every visit
      let seed = 11;
      const wob = (amt) => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * amt; };

      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'intro', 'aria-hidden': 'true', focusable: 'false' });
      const defs = svgEl('defs', {}, svg);
      const wash = svgEl('filter', { id: 'nn-wash', x: '-20%', y: '-30%', width: '140%', height: '160%' }, defs);
      svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.045', numOctaves: '2', seed: '8', result: 'grain' }, wash);
      svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'grain', scale: '9', xChannelSelector: 'R', yChannelSelector: 'G', result: 'torn' }, wash);
      svgEl('feGaussianBlur', { in: 'torn', stdDeviation: '1.3' }, wash);
      const gE = svgEl('g', { class: 'nn-edges' }, svg);
      const gD = svgEl('g', { class: 'nn-dabs' }, svg);
      const gB = svgEl('g', { class: 'nn-blobs', filter: 'url(#nn-wash)' }, svg);
      const gC = svgEl('g', { class: 'nn-cores' }, svg);

      // --- the net
      const layers = sizes.map((n, l) => Array.from({ length: n }, (_, i) => {
        const x = PX + l * gapX + wob(7), y = H / 2 + (i - (n - 1) / 2) * gapY + wob(7);
        const rgb = inkAt(l / (L - 1));
        return {
          x, y, l, rgb, a: 0, rest: 0, show: 0, sum: 0, due: -1, out: [], into: [],
          blob: svgEl('circle', { cx: x, cy: y, r: 4, fill: `rgb(${rgb})`, class: 'nn-blob' }, gB),
          core: svgEl('circle', { cx: x, cy: y, r: 2.4, class: 'nn-core' }, gC),
        };
      }));
      const nodes = layers.flat();
      const edges = [];
      for (let l = 0; l < L - 1; l++) {
        const rgb = inkAt((l + 0.5) / (L - 1));
        for (const s of layers[l]) for (const t of layers[l + 1]) {
          const d = `M${s.x.toFixed(1)} ${s.y.toFixed(1)} C${(s.x + gapX * 0.46).toFixed(1)} ${(s.y + wob(16)).toFixed(1)}, ` +
                    `${(t.x - gapX * 0.46).toFixed(1)} ${(t.y + wob(16)).toFixed(1)}, ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;
          const el = svgEl('path', { d, class: 'nn-edge', pathLength: '1' }, gE);
          el.style.setProperty('--d', `${Math.round(150 + l * 230 + Math.random() * 260)}ms`);
          const e = { s, t, d, w: 0, el, rgb, stain: 0, rest: 0, neg: false, restNeg: false, sw: -1, so: -1, ink: null };
          edges.push(e); s.out.push(e); t.into.push(e);
        }
      }

      // Sparse weights: roughly half the connections are silent, most of the rest excite.
      const live = () => (0.35 + Math.random() * 0.65) * (Math.random() < 0.8 ? 1 : -1);
      function reweigh() {
        for (const e of edges) e.w = Math.random() < 0.5 ? live() : 0;
        for (const n of nodes) {           // nobody is left cut off
          if (n.out.length && !n.out.some((e) => e.w > 0)) n.out[Math.floor(Math.random() * n.out.length)].w = Math.abs(live());
          if (n.into.length && !n.into.some((e) => e.w > 0)) n.into[Math.floor(Math.random() * n.into.length)].w = Math.abs(live());
        }
      }
      const GAIN = 1.3, THRESHOLD = 0.15;
      const squash = (sum) => Math.max(0, Math.tanh(sum * GAIN));

      // The resting picture (and the still image under reduced motion): the same net,
      // all inputs on, run to the end in one go, then painted a little lighter than a
      // live signal so that a wave passing over it still shows.
      const REST = Number(host.dataset.rest) || 0.5;   // data-rest on the host paints the still picture bolder
      function settle(jump) {
        const full = new Map();
        for (const n of nodes) {
          full.set(n, n.l === 0 ? 0.9 : squash(n.into.reduce((t, e) => t + e.w * full.get(e.s), 0)));
          n.rest = full.get(n) * REST;
          if (jump) n.a = n.show = n.rest;
        }
        for (const e of edges) {
          const c = e.w * full.get(e.s);
          e.rest = Math.min(1, Math.abs(c)) * REST;
          e.restNeg = c < 0;
          if (jump) { e.stain = e.rest; e.neg = e.restNeg; }
        }
      }

      // --- firing
      const HOP = 0.5, DAB = 0.3;            // seconds per layer; dab length as a share of the edge
      const dabs = [], spare = [];
      let clock = 0, opened = false, held = null, onScreen = true;

      function fire(n, strength) {
        n.a = Math.max(n.a, strength);
        for (const e of n.out) {
          const c = e.w * strength;
          if (Math.abs(c) < 0.1) continue;
          const el = spare.pop() || svgEl('path', { class: 'nn-dab', pathLength: '1', 'stroke-dasharray': `${DAB} 2` }, gD);
          const m = Math.min(1, Math.abs(c));
          el.setAttribute('d', e.d);
          el.setAttribute('stroke', c < 0 ? '#262626' : `rgb(${e.rgb})`);
          el.setAttribute('stroke-width', (c < 0 ? 1.2 + 2.2 * m : 2.2 + 6 * m).toFixed(2));
          el.setAttribute('stroke-opacity', (c < 0 ? 0.4 + 0.4 * m : 0.5 + 0.5 * m).toFixed(2));
          el.setAttribute('stroke-dashoffset', DAB);
          if (!el.parentNode) gD.appendChild(el);
          dabs.push({ e, c, el, t: 0, landed: false });
        }
      }

      function step(dt) {
        clock += dt;
        if (!opened && clock >= 2.7) {                  // one wave from the inputs as the page opens
          opened = true;
          for (const n of layers[0]) fire(n, 1);
        }

        for (let i = dabs.length - 1; i >= 0; i--) {
          const p = dabs[i];
          p.t += dt / HOP;
          if (!p.landed && p.t * (1 + DAB) >= 1) {      // the head of the dab reaches the next neuron
            p.landed = true;
            p.e.stain = Math.max(p.e.stain, Math.min(1, Math.abs(p.c)));
            p.e.neg = p.c < 0;
            p.e.t.sum += p.c;
            if (p.e.t.due < 0) p.e.t.due = clock + 0.05;
          }
          if (p.t >= 1) { p.el.remove(); spare.push(p.el); dabs.splice(i, 1); }
          else p.el.setAttribute('stroke-dashoffset', (DAB - p.t * (1 + DAB)).toFixed(3));
        }

        // everything relaxes back to the resting picture
        const fade = 1 - Math.exp(-dt / 1.5), dry = 1 - Math.exp(-dt / 2.0), bloom = 1 - Math.exp(-dt * 10);
        let moving = dabs.length > 0 || !opened;
        for (const n of nodes) {
          if (n.due >= 0) {
            moving = true;
            if (clock >= n.due) {                       // add up what landed; fire if it clears the bar
              const strength = squash(n.sum);
              n.sum = 0; n.due = -1;
              if (strength > THRESHOLD) fire(n, strength);
            }
          }
          n.a += (n.rest - n.a) * fade;
          n.show += (n.a - n.show) * bloom;
          if (Math.abs(n.show - n.rest) > 0.004) moving = true;
        }
        for (const e of edges) {
          e.stain += (e.rest - e.stain) * dry;
          if (Math.abs(e.stain - e.rest) > 0.004) moving = true;
          else e.neg = e.restNeg;
        }
        return moving;
      }

      function paint() {
        for (const n of nodes) {
          n.blob.setAttribute('r', (4.5 + 13 * n.show).toFixed(2));
          n.blob.setAttribute('fill-opacity', (0.16 + 0.62 * n.show).toFixed(3));
          const g = Math.round(196 - 150 * n.show);
          n.core.setAttribute('r', (2.3 + 1.3 * n.show).toFixed(2));
          n.core.style.fill = `rgb(${g},${g},${g - 2})`;
        }
        for (const e of edges) {
          const m = e.stain, ink = e.neg && m > 0.03;
          const sw = ink ? 0.5 + 1.8 * m : 0.6 + 5.2 * m;
          const so = ink ? 0.07 + 0.4 * m : 0.11 + 0.72 * m;
          if (ink !== e.ink) { e.ink = ink; e.el.setAttribute('stroke', ink ? '#262626' : `rgb(${e.rgb})`); }
          if (Math.abs(sw - e.sw) > 0.02) { e.sw = sw; e.el.setAttribute('stroke-width', sw.toFixed(2)); }
          if (Math.abs(so - e.so) > 0.004) { e.so = so; e.el.setAttribute('stroke-opacity', so.toFixed(3)); }
        }
      }

      reweigh();
      settle(true);
      paint();
      host.appendChild(svg);
      setTimeout(() => svg.classList.remove('intro'), 2600);
      if (reduceMotion) return;

      // --- pointer: arriving on a neuron fires it, once
      const toLocal = (ev) => {
        const r = svg.getBoundingClientRect();
        return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
      };
      const nearest = (pt, reach) => {
        let best = null, bd = reach * reach;
        for (const n of nodes) { const d = (n.x - pt.x) ** 2 + (n.y - pt.y) ** 2; if (d < bd) { bd = d; best = n; } }
        return best;
      };
      const onMove = (ev) => {
        const n = nearest(toLocal(ev), 30);
        if (n === held) return;
        held = n;
        if (n && opened) { fire(n, 1); start(); }
      };
      const onLeave = () => { held = null; };
      const onDown = (ev) => {                          // new weights, so a new resting picture
        reweigh();
        settle(false);
        opened = true;
        held = nearest(toLocal(ev), 1e4);
        if (held) fire(held, 1);
        start();
      };
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
      host.addEventListener('pointerdown', onDown);

      // The loop runs only while something is moving, then stops until the next hover.
      let raf = 0, last = 0, running = false;
      const frame = (now) => {
        const moving = step(Math.min(0.05, (now - last) / 1000 || 0.016));
        last = now;
        paint();
        if (!moving) running = false;
        if (running) raf = requestAnimationFrame(frame);
      };
      function start() { if (!running && onScreen && !document.hidden) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
      const pause = () => { running = false; cancelAnimationFrame(raf); };
      const sync = () => (onScreen && !document.hidden ? start() : pause());
      const io = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); });
      io.observe(host);
      document.addEventListener('visibilitychange', sync);
      sync();

      stop = () => {
        pause(); io.disconnect();
        document.removeEventListener('visibilitychange', sync);
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
        host.removeEventListener('pointerdown', onDown);
      };
    }

    if (host.clientWidth) build();
    // Build once the host has a real width, and again if it crosses the breakpoint.
    new ResizeObserver(() => {
      const w = host.clientWidth;
      if (!w) return;
      const want = w < 520 ? 'narrow' : 'wide';
      if (want !== host.dataset.variant) build();
    }).observe(host);
  }

  /* ----------------------------------------------------------
     Diagrams. Each <figure class="diagram"> holds a hand-drawn
     SVG file. Here the file is fetched and placed in the page
     itself, so it can build itself in when scrolled to: boxes
     rise into place and arrows draw themselves, once. Without
     scripts, or with reduced motion, the plain image stays.

     The SVG lives in a shadow root, so its class names and ids
     cannot collide with the page or with another diagram.
     In an SVG file, mark a chart bar with data-grow="x" to have
     it grow in.
     ---------------------------------------------------------- */
  const DIAGRAM_CSS = `
    :host { display: block; }
    svg { display: block; width: 100%; height: auto; overflow: visible; }
    .d-item, .d-fade, .d-flow { opacity: 0; }
    .d-item { transform: translateY(7px); }
    .d-grow { transform: scaleX(0); transform-box: fill-box; transform-origin: left center; }
    .on .d-item, .on .d-fade { animation: d-in 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d) forwards; }
    .on .d-flow {
      stroke-dasharray: var(--l); stroke-dashoffset: var(--l);
      animation: d-draw 0.5s ease-out var(--d) forwards;
    }
    .on .d-grow { animation: d-grow 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d) forwards; }
    @keyframes d-in { to { opacity: 1; transform: none; } }
    @keyframes d-draw { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 1; stroke-dashoffset: 0; } }
    @keyframes d-grow { to { transform: none; } }
  `;

  function diagram(fig) {
    const img = fig.querySelector('img[src$=".svg"]');
    if (!img) return;
    const ready = () => fig.classList.add('is-ready');   // un-hides whatever is there
    if (reduceMotion || !Element.prototype.attachShadow) return ready();
    const giveUp = setTimeout(ready, 3000);

    fetch(img.currentSrc || img.src)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const src = doc.documentElement;
        if (src.nodeName !== 'svg' || doc.querySelector('parsererror')) throw new Error('not an svg');
        const svg = document.importNode(src, true);
        const [, , vw, vh] = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
        svg.removeAttribute('width'); svg.removeAttribute('height');
        svg.setAttribute('role', 'img');
        if (img.alt) svg.setAttribute('aria-label', img.alt);

        const host = document.createElement('div');
        host.className = 'diagram-live';
        if (vw && vh) host.style.aspectRatio = `${vw} / ${vh}`;
        const root = host.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = DIAGRAM_CSS;
        root.append(style, svg);
        img.replaceWith(host);
        enliven(host, svg);
        clearTimeout(giveUp); ready();
      })
      .catch(() => { clearTimeout(giveUp); ready(); });
  }

  function enliven(host, svg) {
    const frame = svg.getBoundingClientRect();
    if (!frame.width) return;

    // Measure first, then hide: every piece gets a delay from where it sits,
    // so the drawing sweeps in from the top left.
    const plan = [...svg.querySelectorAll('rect, text, path, line, polyline, polygon, circle, ellipse')]
      .filter((el) => !el.closest('defs'))
      .map((el) => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el), tag = el.tagName;
        if (tag === 'rect' && r.width > frame.width * 0.95 && r.height > frame.height * 0.95) return null;   // backdrop
        const cx = (r.left + r.width / 2 - frame.left) / frame.width;
        const cy = (r.top + r.height / 2 - frame.top) / frame.height;
        const sweep = Math.round((cx * 0.65 + cy * 0.35) * 900);
        const stroked = cs.stroke && cs.stroke !== 'none';
        const dashed = cs.strokeDasharray && cs.strokeDasharray !== 'none';
        const lineLike = (tag === 'path' || tag === 'line' || tag === 'polyline') && stroked;
        return { el, sweep, tag, dashed, lineLike };
      })
      .filter(Boolean);

    plan.forEach((p) => {
      const { el } = p;
      if (el.hasAttribute('data-grow')) {
        el.classList.add('d-grow');
        el.style.setProperty('--d', `${p.sweep + 200}ms`);
      } else if (p.lineLike && !p.dashed) {
        el.classList.add('d-flow');
        el.style.setProperty('--l', el.getTotalLength().toFixed(1));
        el.style.setProperty('--d', `${p.sweep + 320}ms`);
      } else {
        el.classList.add(el.hasAttribute('transform') ? 'd-fade' : 'd-item');
        el.style.setProperty('--d', `${p.sweep}ms`);
      }
    });

    // in a chart, a value label waits for the bar it sits beside
    const bars = plan.filter((p) => p.el.hasAttribute('data-grow'));
    if (bars.length) {
      const k = frame.width / (svg.viewBox.baseVal.width || 784);
      plan.filter((p) => p.tag === 'text').forEach((p) => {
        const t = p.el.getBoundingClientRect(), mid = t.top + t.height / 2;
        const bar = bars.find((b) => {
          const r = b.el.getBoundingClientRect();
          return mid > r.top && mid < r.bottom && t.left > r.right - 2 && t.left - r.right < 18 * k;
        });
        if (bar) p.el.style.setProperty('--d', `${bar.sweep + 200 + 620}ms`);
      });
    }

    // build in once, the first time the diagram is scrolled into view
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      svg.classList.add('on');
      io.disconnect();
    }, { threshold: 0.15 });
    io.observe(host);
  }

  document.querySelectorAll('[data-glyph]').forEach(drawGlyph);
  document.querySelectorAll('figure.diagram').forEach(diagram);
  document.querySelectorAll('.lattice').forEach(network);
})();
