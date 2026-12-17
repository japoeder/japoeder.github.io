/* ============================================================
   Jonathan Poeder — site interactions
   - WebGL morphing wireframe blob (Three.js)
   - Animated flowing line streams (canvas) for the portfolio
   - nav toggle, scroll reveal, responsive cards
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- compact 3D simplex noise (Stefan Gustavson, public domain) ---------- */
  function makeNoise3D() {
    var grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    var p = [];
    for (var i = 0; i < 256; i++) p[i] = Math.floor((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 256);
    var perm = [];
    for (var j = 0; j < 512; j++) perm[j] = p[j & 255];
    function dot(g, x, y, z) { return g[0]*x + g[1]*y + g[2]*z; }
    return function (xin, yin, zin) {
      var F3 = 1/3, G3 = 1/6, n0, n1, n2, n3;
      var s = (xin + yin + zin) * F3;
      var i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
      var t = (i + j + k) * G3;
      var x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t);
      var i1,j1,k1,i2,j2,k2;
      if (x0 >= y0) {
        if (y0 >= z0){i1=1;j1=0;k1=0;i2=1;j2=1;k2=0;}
        else if (x0 >= z0){i1=1;j1=0;k1=0;i2=1;j2=0;k2=1;}
        else {i1=0;j1=0;k1=1;i2=1;j2=0;k2=1;}
      } else {
        if (y0 < z0){i1=0;j1=0;k1=1;i2=0;j2=1;k2=1;}
        else if (x0 < z0){i1=0;j1=1;k1=0;i2=0;j2=1;k2=1;}
        else {i1=0;j1=1;k1=0;i2=1;j2=1;k2=0;}
      }
      var x1=x0-i1+G3,y1=y0-j1+G3,z1=z0-k1+G3;
      var x2=x0-i2+2*G3,y2=y0-j2+2*G3,z2=z0-k2+2*G3;
      var x3=x0-1+3*G3,y3=y0-1+3*G3,z3=z0-1+3*G3;
      var ii=i&255,jj=j&255,kk=k&255;
      var t0=0.6-x0*x0-y0*y0-z0*z0;
      if(t0<0)n0=0;else{t0*=t0;n0=t0*t0*dot(grad3[perm[ii+perm[jj+perm[kk]]]%12],x0,y0,z0);}
      var t1=0.6-x1*x1-y1*y1-z1*z1;
      if(t1<0)n1=0;else{t1*=t1;n1=t1*t1*dot(grad3[perm[ii+i1+perm[jj+j1+perm[kk+k1]]]%12],x1,y1,z1);}
      var t2=0.6-x2*x2-y2*y2-z2*z2;
      if(t2<0)n2=0;else{t2*=t2;n2=t2*t2*dot(grad3[perm[ii+i2+perm[jj+j2+perm[kk+k2]]]%12],x2,y2,z2);}
      var t3=0.6-x3*x3-y3*y3-z3*z3;
      if(t3<0)n3=0;else{t3*=t3;n3=t3*t3*dot(grad3[perm[ii+1+perm[jj+1+perm[kk+1]]]%12],x3,y3,z3);}
      return 32*(n0+n1+n2+n3);
    };
  }

  /* ---------------------- static SVG wireframe-sphere fallback ---------------------- */
  function blobFallback(canvas, color) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', (canvas.className || '') + ' blob-fallback');
    svg.setAttribute('aria-hidden', 'true');
    var g = document.createElementNS(svgNS, 'g');
    g.setAttribute('fill', 'none'); g.setAttribute('stroke', color);
    g.setAttribute('stroke-width', '0.6'); g.setAttribute('opacity', '0.8');
    var i, el;
    var c = document.createElementNS(svgNS, 'circle');
    c.setAttribute('cx', '100'); c.setAttribute('cy', '100'); c.setAttribute('r', '78');
    g.appendChild(c);
    for (i = 1; i <= 5; i++) { // longitude ellipses
      el = document.createElementNS(svgNS, 'ellipse');
      el.setAttribute('cx', '100'); el.setAttribute('cy', '100');
      el.setAttribute('rx', String(78 * Math.cos(i * Math.PI / 12))); el.setAttribute('ry', '78');
      g.appendChild(el);
    }
    for (i = 1; i <= 5; i++) { // latitude ellipses
      el = document.createElementNS(svgNS, 'ellipse');
      el.setAttribute('cx', '100'); el.setAttribute('cy', '100');
      el.setAttribute('rx', '78'); el.setAttribute('ry', String(78 * Math.cos(i * Math.PI / 12)));
      g.appendChild(el);
    }
    svg.appendChild(g);
    if (canvas.parentNode) { canvas.parentNode.insertBefore(svg, canvas); canvas.style.display = 'none'; }
  }

  /* ---------------------- WebGL wireframe blob ---------------------- */
  function initBlob(canvas) {
    var color = canvas.getAttribute('data-color') || '#38e6e0';
    var detail = parseInt(canvas.getAttribute('data-detail') || '5', 10);

    if (typeof THREE === 'undefined') { blobFallback(canvas, color); return; }

    var noise = makeNoise3D();
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) { blobFallback(canvas, color); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    // distance chosen so the fully-morphed blob (radius up to ~1.35) always
    // sits inside the frame with margin — avoids hard clipping at canvas edges
    camera.position.z = 4.4;

    var geometry = new THREE.IcosahedronGeometry(1, detail);
    var base = geometry.attributes.position.array.slice(0);
    var count = geometry.attributes.position.count;

    var material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), wireframe: true, transparent: true, opacity: 0.82 });
    window.addEventListener('themechange', function () {
      material.color.set(document.documentElement.getAttribute('data-theme') === 'light' ? '#1f81d2' : color);
    });
    var mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    function resize() {
      var r = canvas.getBoundingClientRect();
      var w = Math.max(1, r.width), h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var pos = geometry.attributes.position;
    var v = new THREE.Vector3();

    function frame(t) {
      var time = t * 0.00016;
      var amp = 0.3, freq = 1.05;
      for (var i = 0; i < count; i++) {
        var ix = i * 3;
        v.set(base[ix], base[ix + 1], base[ix + 2]);
        var n = noise(v.x * freq + time, v.y * freq, v.z * freq - time);
        var n2 = noise(v.x * freq * 2.1, v.y * freq * 2.1 + time, v.z * freq * 2.1) * 0.4;
        var d = 1 + (n + n2) * amp;
        pos.array[ix] = v.x * d; pos.array[ix + 1] = v.y * d; pos.array[ix + 2] = v.z * d;
      }
      pos.needsUpdate = true;
      mesh.rotation.y = time * 1.4;
      mesh.rotation.x = Math.sin(time * 0.6) * 0.25;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }

    var raf;
    if (reduceMotion) { frame(0); cancelAnimationFrame(raf); renderer.render(scene, camera); }
    else raf = requestAnimationFrame(frame);
  }

  /* ---------------------- flowing particle streams (portfolio heroes) ---------------------- */
  // The same wave paths the line streams followed, drawn as particles so the
  // page heroes match the home page cloud: soft additive sprites, colour by
  // height (indigo low, cyan high), drifting left to right with a little
  // scatter around each lane. 2D canvas; a few thousand sprites per frame.
  function initLines(canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H;
    var mobile = window.matchMedia('(max-width: 760px)').matches;
    var N = mobile ? 3200 : 7500;
    var LANES = 26;

    // one soft sprite per ramp stop, tinted once
    var STOPS = ['#2c3fc5', '#3f7fcc', '#38e6e0', '#4fd9b0'];
    var STOPS_LIGHT = ['#2c3fc5', '#3f7fcc', '#17a9a4', '#2f9f84'];
    function makeSprites(stops) { return stops.map(function (hex) {
      // a small, mostly solid dot with a short falloff: the same crisp grain as the hero shell
      var c = document.createElement('canvas'); c.width = c.height = 16;
      var g = c.getContext('2d');
      var r = g.createRadialGradient(8, 8, 0, 8, 8, 8);
      r.addColorStop(0, hex); r.addColorStop(0.55, hex); r.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = r; g.fillRect(0, 0, 16, 16);
      return c;
    }); }
    var spritesDark = makeSprites(STOPS), spritesLight = makeSprites(STOPS_LIGHT);

    var px = new Float32Array(N), lane = new Float32Array(N), off = new Float32Array(N),
        spd = new Float32Array(N), sz = new Float32Array(N), ph = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      px[i] = Math.random();
      lane[i] = Math.random();
      off[i] = (Math.random() - 0.5);
      spd[i] = 0.018 + Math.random() * 0.03;
      sz[i] = 0.55 + Math.random() * 1.1;
      ph[i] = Math.random() * 6.283;
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var last = 0;
    function draw(t) {
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      var time = t * 0.00022;
      ctx.clearRect(0, 0, W, H);
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      var sprites = light ? spritesLight : spritesDark;
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      var cx = W * 0.62, cy = H * 0.5;
      for (var i = 0; i < N; i++) {
        px[i] += spd[i] * dt;
        if (px[i] > 1.04) px[i] -= 1.08;
        var x = px[i] * W;
        var k = lane[i];
        var nx = (x - cx) / (W * 0.5);
        var amp = H * (0.10 + k * 0.16);
        var y = cy
          + Math.sin(nx * 2.2 + time + k * LANES * 0.18) * amp
          + Math.sin(nx * 4.7 - time * 1.3 + k * LANES * 0.09) * amp * 0.4
          + (k - 0.5) * H * 0.12
          + off[i] * H * 0.025 * (1 + Math.sin(time * 3 + ph[i]));
        // colour by height on the page: high is cyan, low is indigo
        var h = 1 - Math.min(1, Math.max(0, y / H));
        var si = h < 0.2 ? 0 : (h < 0.72 ? 1 : (h < 0.94 ? 2 : 3));
        var a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4 + ph[i]));
        var d = sz[i] * (0.8 + 0.4 * h);
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[si], x - d, y - d, d * 2, d * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(draw);
    }
    var raf;
    if (reduceMotion) draw(0); else raf = requestAnimationFrame(draw);
  }

  /* ---------------------- node-graph connectors (hero) ---------------------- */
  // Lines and node squares are drawn on the SAME canvas in pixel space, so the
  // traces always terminate exactly on the squares (no SVG percentage / aspect
  // mismatch). Like Fabric, each trace leaves its section card horizontally,
  // then makes a sharp 45° kink that runs diagonally into the node square.
  function initConnectors(canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H;

    // node squares form a tidy diamond around the centered blob (fractions of hero)
    var nodes = [
      { x: 0.355, y: 0.34 }, // top-left
      { x: 0.645, y: 0.34 }, // top-right
      { x: 0.355, y: 0.66 }, // bottom-left
      { x: 0.645, y: 0.66 }  // bottom-right
    ];
    // Each trace starts on the edge of its card label (measured from the DOM,
    // at the label's vertical midline) so it always meets the card, whatever
    // the viewport puts the cards at. Left cards leave from their right edge,
    // right cards from their left edge.
    var conns = [
      { sel: '.quad.tl .card-label', side: 'right', n: 0 }, // About Me      -> top-left
      { sel: '.quad.tr .card-label', side: 'left',  n: 1 }, // Portfolio     -> top-right
      { sel: '.quad.bl .card-label', side: 'right', n: 2 }, // Experience    -> bottom-left
      { sel: '.quad.br .card-label', side: 'left',  n: 3 }  // Build with me -> bottom-right
    ];
    var hero = canvas.parentElement;
    var GAP = 10; // breathing room between the card border and the trace

    function anchor(cn) {
      var el = hero.querySelector(cn.sel);
      if (!el || el.offsetParent === null) return null;
      var hr = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
      var sy = r.top + r.height / 2 - hr.top;
      var sx = cn.side === 'right' ? r.right - hr.left + GAP : r.left - hr.left - GAP;
      return [sx, sy];
    }

    function token(name, fallback) {
      return (getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim() || fallback;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = token('--line-2', 'rgba(17,19,23,0.12)');
      ctx.lineWidth = 1;
      conns.forEach(function (cn) {
        var n = nodes[cn.n];
        var a = anchor(cn);
        if (!a) return;
        var sx = a[0], sy = a[1];
        var nx = n.x * W, ny = n.y * H;
        var diag = Math.abs(ny - sy);            // 45° leg: equal run & rise
        var kx = nx - (nx >= sx ? diag : -diag); // kink point on the card's row
        if (nx >= sx ? kx < sx : kx > sx) kx = sx; // card sits past the kink: go straight diagonal
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(kx, sy); // horizontal leg from the card
        ctx.lineTo(nx, ny); // 45° diagonal into the node
        ctx.stroke();
      });
      var s = 11;
      ctx.fillStyle = token('--ink', '#111317');
      nodes.forEach(function (n) {
        ctx.fillRect(Math.round(n.x * W - s / 2), Math.round(n.y * H - s / 2), s, s);
      });
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('themechange', draw);
    // card labels change width once the display font arrives
    window.addEventListener('load', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  /* ---------------------- theme toggle ---------------------- */
  // The inline script in <head> applies the stored choice before paint; this
  // only wires the button and keeps the OS preference as the default.
  function initTheme() {
    var btn = document.getElementById('themeToggle');
    var osDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    // navy is the site's default; only an explicit choice switches to light
    function current() {
      return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    function label() {
      if (btn) btn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    function announce() { try { window.dispatchEvent(new Event('themechange')); } catch (e) {} }
    if (btn) {
      btn.addEventListener('click', function () {
        var next = current() === 'dark' ? 'light' : 'dark';
        if (next === 'light') document.documentElement.setAttribute('data-theme', 'light');
        else document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem('theme', next); } catch (e) {}
        label(); announce();
      });
    }
    if (osDark) {
      var onChange = function () { label(); announce(); };
      osDark.addEventListener ? osDark.addEventListener('change', onChange) : osDark.addListener(onChange);
    }
    label();
  }

  /* ---------------------- chart tooltips ----------------------
     every mark carries a <title> reading "header: value, value". Without this script the browser shows it natively. */
  function initCharts() {
    var svgs = document.querySelectorAll('.case-figure .viz svg');
    if (!svgs.length) return;
    var tip = document.createElement('div');
    tip.className = 'viz-tip';
    tip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tip);
    var active = null;
    function hide() {
      if (active) active.classList.remove('on');
      active = null;
      tip.classList.remove('on');
    }
    function show(g, x, y) {
      if (active !== g) {
        if (active) active.classList.remove('on');
        active = g;
        g.classList.add('on');
        var text = g.getAttribute('aria-label'), cut = text.indexOf(': ');
        tip.textContent = '';
        if (cut > 0) {
          var b = document.createElement('b');
          b.textContent = text.slice(0, cut);
          tip.appendChild(b);
        }
        (cut > 0 ? text.slice(cut + 2) : text).split(', ').forEach(function (row) {
          var d = document.createElement('div');
          d.textContent = row;
          tip.appendChild(d);
        });
      }
      tip.classList.add('on');
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = x + 16 + w > window.innerWidth - 8 ? x - w - 16 : x + 16;
      tip.style.left = Math.max(8, left) + 'px';
      tip.style.top = Math.max(8, Math.min(window.innerHeight - h - 8, y - h / 2)) + 'px';
    }
    svgs.forEach(function (svg) {
      var pts = Array.prototype.slice.call(svg.querySelectorAll('.pt'));
      if (!pts.length) return;
      svg.setAttribute('role', 'group');
      pts.forEach(function (g, i) {
        var t = g.querySelector('title');
        if (!t) return;
        g.setAttribute('aria-label', t.textContent);
        g.setAttribute('role', 'img');
        g.setAttribute('tabindex', i ? '-1' : '0');
        t.parentNode.removeChild(t);
        g.addEventListener('pointermove', function (e) { show(g, e.clientX, e.clientY); });
        g.addEventListener('pointerdown', function (e) { show(g, e.clientX, e.clientY); });
        g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
        g.addEventListener('focus', function () {
          if (!g.matches(':focus-visible')) return;
          var r = g.getBoundingClientRect();
          show(g, r.left + r.width / 2, r.top + r.height / 2);
        });
        g.addEventListener('blur', hide);
        // one tab stop per chart, arrow keys inside it
        g.addEventListener('keydown', function (e) {
          var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (e.key === 'Escape') hide();
          if (!step) return;
          e.preventDefault();
          var next = pts[i + step];
          if (!next) return;
          g.setAttribute('tabindex', '-1');
          next.setAttribute('tabindex', '0');
          next.focus();
        });
      });
    });
    window.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('pointerdown', function (e) { if (active && !e.target.closest('.pt')) hide(); });
  }

  /* ---------------------- boot ---------------------- */
  function boot() {
    initTheme();
    try { initCharts(); } catch (e) {}
    document.querySelectorAll('canvas[data-blob]').forEach(function (c) { try { initBlob(c); } catch (e) {} });
    document.querySelectorAll('canvas[data-lines]').forEach(function (c) { try { initLines(c); } catch (e) {} });
    document.querySelectorAll('canvas[data-connectors]').forEach(function (c) { try { initConnectors(c); } catch (e) {} });

    // mobile cards: swap absolute corner cards for stacked list under ~900px
    var mq = window.matchMedia('(max-width: 900px)');
    function applyCards() {
      var desk = document.querySelectorAll('.quad.desk');
      var mob = document.querySelector('.quads-mobile');
      var title = document.querySelector('.hero-title');
      if (!mob) return;
      if (mq.matches) {
        desk.forEach(function (d) { d.style.display = 'none'; });
        mob.style.display = 'flex';
      } else {
        desk.forEach(function (d) { d.style.display = ''; });
        mob.style.display = 'none';
      }
    }
    applyCards();
    mq.addEventListener ? mq.addEventListener('change', applyCards) : mq.addListener(applyCards);

    // nav toggle
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (toggle && links) {
      toggle.addEventListener('click', function () { links.classList.toggle('open'); });
      links.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); }); });
    }

    // scroll reveal
    var revs = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          // a block taller than the viewport can never show 12% at once, so any intersection counts for it
          var tall = en.boundingClientRect.height > window.innerHeight * 0.6;
          if (en.isIntersecting && (tall || en.intersectionRatio >= 0.12)) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: [0, 0.12], rootMargin: '0px 0px -7% 0px' });
      revs.forEach(function (r) { io.observe(r); });
    } else {
      revs.forEach(function (r) { r.classList.add('in'); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
