/* coyne ctf — scroll-through-depth engine
 *
 * The page scrolls normally; scroll position drives a virtual camera along -z.
 * Every .obj has a fixed depth (data-z). Each frame we place it relative to the
 * camera with translate3d, so screens rush toward you and the "coming soon"
 * cards spiral past. A rotating tesseract on the canvas behind turns through
 * its fourth axis as you scroll.
 */
(() => {
  "use strict";

  const data = window.COYNE_CTF || { featured: null, upcoming: [] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  console.log(
    "%ccoyne ctf%c\nlooking under the hood already? good instinct.\ncoyne{d3vt00ls_4r3_y0ur_fr13nd}",
    "font:700 20px monospace;color:#c6ff3d",
    "font:12px monospace;color:#8d93a6"
  );

  /* ------------------------------------------------------------ content -- */

  const fmtDate = (iso) => {
    if (!iso) return "tba";
    const d = new Date(iso);
    if (isNaN(d)) return "tba";
    return d
      .toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })
      .toLowerCase();
  };

  const linkBtn = ({ url, label, ghost }) => {
    if (!url) return `<span class="btn" aria-disabled="true">${esc(label)} soon</span>`;
    const external = /^https?:\/\//.test(url);
    return `<a class="btn${ghost ? " btn-ghost" : ""}" href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ""}>${esc(label)} &rarr;</a>`;
  };

  function renderFeatured() {
    const f = data.featured;
    const slot = $("#featuredSlot");
    if (!f) {
      slot.innerHTML = `<p class="slot-label">featured slot <b>// empty</b></p><h2 class="featured-name">nothing here yet</h2>`;
      return;
    }
    slot.innerHTML = `
      <div class="featured-head">
        <span class="slot-label">featured <b>// ${esc(f.id)}</b></span>
        <span class="status" id="featuredStatus">${esc(f.status)}</span>
      </div>
      <h2 class="featured-name">${esc(f.name)}</h2>
      <p class="featured-tagline">${esc(f.tagline)}</p>
      <p class="featured-desc">${esc(f.description)}</p>
      <dl class="meta">
        <div><dt>format</dt><dd>${esc(f.format)}</dd></div>
        <div><dt>flag</dt><dd class="mono flag-fmt">${esc(f.flagFormat || "coyne{...}")}</dd></div>
        <div><dt>where</dt><dd>${esc(f.location)}</dd></div>
        <div><dt>starts</dt><dd>${f.start ? esc(fmtDate(f.start)) : "open now"}</dd></div>
      </dl>
      <ul class="chips">${(f.categories || []).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      <div class="featured-foot">
        <div class="countdown" id="countdown" aria-live="off"></div>
        <div class="actions">${(f.links || []).map(linkBtn).join("")}</div>
      </div>`;
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  function tickCountdown() {
    const f = data.featured;
    const el = $("#countdown");
    if (!el || !f) return;
    const now = Date.now();
    const start = f.start ? Date.parse(f.start) : NaN;
    const end = f.end ? Date.parse(f.end) : NaN;
    let target, label;
    if (isNaN(start)) {
      el.className = "countdown tba";
      el.textContent = f.clockNote || "// start date tba";
      return;
    }
    if (now < start) { target = start; label = "until launch"; }
    else if (!isNaN(end) && now < end) { target = end; label = "until close"; $("#featuredStatus").textContent = "live now"; }
    else { el.className = "countdown tba"; el.textContent = "// this one's over. gg."; $("#featuredStatus").textContent = "ended"; return; }

    let s = Math.max(0, Math.floor((target - now) / 1000));
    const parts = [["d", Math.floor(s / 86400)], ["h", Math.floor((s %= 86400) / 3600)], ["m", Math.floor((s %= 3600) / 60)], ["s", s % 60]];
    el.className = "countdown";
    el.setAttribute("aria-label", label);
    el.innerHTML = parts
      .map(([l, n]) => `<div class="unit"><span class="num">${String(n).padStart(2, "0")}</span><span class="lbl">${l}</span></div>`)
      .join("");
  }

  const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFxyzw";
  // redactions are drawn as CSS bars (web font subsets don't ship the block glyph)
  const redactLens = (id) => {
    let h = 0;
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return [3 + (h % 5), 2 + ((h >>> 3) % 5)];
  };
  const bars = (lens) => lens.map((n) => `<span class="bar" style="width:${n}ch"></span>`).join("");

  function renderUpcoming() {
    const list = data.upcoming || [];
    $("#upcomingCount").textContent = list.length;
    const field = document.createElement("div");
    field.className = "card-field";
    field.innerHTML = list
      .map((c) => {
        const named = !!c.name;
        const lens = redactLens(c.id);
        const name = named ? esc(c.name) : bars(lens);
        return `
        <article class="obj card" data-kind="card">
          <div class="card-inner">
            <div class="card-top"><span>${esc(c.id)}</span><span class="lock">${named ? "revealed" : "locked"}</span></div>
            <h3 class="card-name${named ? "" : " redacted"}" data-lens="${lens.join(",")}" ${named ? "" : 'aria-label="redacted"'}>${name}</h3>
            <p class="card-focus">focus: ${esc(c.focus || "???")}</p>
            <div class="card-foot"><span>eta ${esc(c.eta || "tba")}</span><span class="soon">coming soon</span></div>
          </div>
        </article>`;
      })
      .join("");
    $("#upcoming").after(field);

    // hover scramble on redacted names
    $$(".card-name.redacted", field).forEach((el) => {
      let timer = null;
      el.closest(".card").addEventListener("mouseenter", () => {
        const lens = el.dataset.lens.split(",").map(Number);
        const rand = (k) => Array.from({ length: k }, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
        let n = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          el.textContent = lens.map(rand).join(" ");
          if (++n > 12) { clearInterval(timer); el.innerHTML = bars(lens); }
        }, 45);
      });
    });
  }

  renderFeatured();
  renderUpcoming();
  $("#year").textContent = new Date().getFullYear();

  // hero glitch flicker
  const title = $(".title[data-glitch]");
  (function glitch() {
    title.classList.add("glitching");
    setTimeout(() => title.classList.remove("glitching"), 90 + Math.random() * 120);
    setTimeout(glitch, 1800 + Math.random() * 3200);
  })();

  /* ---------------------------------------------------- 3D mode gate -- */

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const can3d = window.CSS && CSS.supports("transform-style", "preserve-3d");
  if (reduceMotion || !can3d) return; // flat, fully readable layout

  document.documentElement.classList.add("is-3d");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const world = $("#world");
  const scrollSpace = $("#scrollSpace");
  const SCROLL_PER_Z = 0.55; // px of page scroll per unit of depth

  const objs = $$(".obj").map((el) => ({
    el,
    kind: el.dataset.kind === "card" ? "card" : "screen",
    z: parseFloat(el.dataset.z || 0),
    x: 0, y: 0, rx: 0, ry: 0, fit: 1, side: 1,
    id: el.id,
    label: el.dataset.label,
  }));
  const screens = objs.filter((o) => o.kind === "screen");
  const cards = objs.filter((o) => o.kind === "card");
  screens.forEach((o, i) => (o.side = i % 2 ? -1 : 1));

  // upcoming cards spiral between the "coming soon" screen and the about screen
  const upcomingZ = $("#upcoming") ? parseFloat($("#upcoming").dataset.z) : -4000;
  const aboutZ = parseFloat($("#about").dataset.z);
  const CARD_START = upcomingZ - 1200;
  const CARD_END = aboutZ + 1300;

  let W = innerWidth, H = innerHeight, MAX_Z = 0;

  function layout() {
    W = innerWidth; H = innerHeight;
    const rx = Math.min(W * 0.3, 440), ry = Math.min(H * 0.24, 230);
    const step = cards.length > 1 ? (CARD_END - CARD_START) / (cards.length - 1) : 0;
    cards.forEach((o, i) => {
      const a = i * 2.25 + 0.6;
      o.z = CARD_START + i * step;
      o.x = Math.cos(a) * rx;
      o.y = Math.sin(a) * ry;
      o.ry = -Math.cos(a) * 16;
      o.rx = Math.sin(a) * 10;
    });
    screens.forEach((o) => {
      const w = o.el.offsetWidth, h = o.el.offsetHeight;
      o.fit = Math.min(1, (H - 150) / Math.max(h, 1), (W - 24) / Math.max(w, 1));
    });
    MAX_Z = Math.max(...objs.map((o) => -o.z));
    scrollSpace.style.height = `${Math.round(H + MAX_Z * SCROLL_PER_Z)}px`;
    buildRail();
  }

  /* ------------------------------------------------------------ rail -- */

  const railTicks = $("#railTicks");
  const railFill = $("#railFill");
  function buildRail() {
    railTicks.innerHTML = "";
    screens.forEach((o) => {
      const t = document.createElement("div");
      t.className = "rail-tick";
      t.style.top = `${(-o.z / MAX_Z) * 100}%`;
      t.innerHTML = `<span>${esc(o.label)}</span>`;
      t.addEventListener("click", () => goto(o.id));
      railTicks.appendChild(t);
      o.tick = t;
    });
  }

  /* ------------------------------------------------------- navigation -- */

  function goto(id, instant) {
    const o = screens.find((s) => s.id === id);
    if (!o) return;
    const top = -o.z * SCROLL_PER_Z;
    window.scrollTo({ top, behavior: "auto" });
    if (instant) cam = camTarget = -o.z;
  }

  $$("[data-goto]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      goto(a.dataset.goto);
      history.replaceState(null, "", a.dataset.goto === "hero" ? location.pathname : `#${a.dataset.goto}`);
    })
  );

  // gentle snap so you always come to rest on a readable screen
  let snapTimer = null;
  const SNAP_RANGE = 380;
  addEventListener("scroll", () => {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      const z = scrollY / SCROLL_PER_Z;
      let best = null;
      for (const s of screens) {
        const d = Math.abs(-s.z - z);
        if (d > 2 && d < SNAP_RANGE && (!best || d < best.d)) best = { s, d };
      }
      if (best) window.scrollTo({ top: -best.s.z * SCROLL_PER_Z, behavior: "smooth" });
    }, 240);
  }, { passive: true });

  /* ------------------------------------------------------------ input -- */

  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = (e.clientX / W) * 2 - 1;
    my = (e.clientY / H) * 2 - 1;
  }, { passive: true });

  /* -------------------------------------------------- hyperspace canvas -- */

  const canvas = $("#hyperspace");
  const ctx = canvas.getContext("2d");
  let dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const STAR_COUNT = W < 700 ? 260 : 520;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: Math.random(),
  }));

  // tesseract: 16 vertices of {-1,1}^4, edges join vertices differing in one axis
  const verts = [];
  for (let i = 0; i < 16; i++) verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  const edges = [];
  for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) edges.push([i, j]); }

  const rot = (v, a, b, t) => {
    const c = Math.cos(t), s = Math.sin(t), p = v[a], q = v[b];
    v[a] = p * c - q * s;
    v[b] = p * s + q * c;
  };

  const ACID = [198, 255, 61], VIOLET = [143, 125, 255];
  const mix = (t) => ACID.map((c, i) => Math.round(VIOLET[i] + (c - VIOLET[i]) * t)).join(",");

  function drawHyperspace(time, dz, speed) {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2 + smx * -30, cy = H / 2 + smy * -20;
    const fov = Math.min(W, H) * 0.6;

    // stars — streak when moving fast
    const streak = clamp(Math.abs(speed) * 0.0009, 0, 0.12);
    for (const s of stars) {
      s.z -= dz * 0.00028 + 0.00025;
      if (s.z <= 0.02) { s.z += 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
      if (s.z > 1) { s.z -= 1; }
      const px = cx + (s.x / s.z) * fov, py = cy + (s.y / s.z) * fov;
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
      const a = clamp((1 - s.z) * 0.9, 0, 0.9);
      const size = clamp((1 - s.z) * 2.2, 0.4, 2.2);
      if (streak > 0.01) {
        const z2 = s.z + streak * Math.sign(speed);
        const qx = cx + (s.x / z2) * fov, qy = cy + (s.y / z2) * fov;
        ctx.strokeStyle = `rgba(200,210,255,${a})`;
        ctx.lineWidth = size;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(200,210,255,${a})`;
        ctx.fillRect(px, py, size, size);
      }
    }

    // tesseract — rotation through w is tied to depth travelled
    const t = time * 0.001, w = cam;
    const scale = Math.min(W, H) * 0.95;
    const pts = verts.map((v0) => {
      const v = v0.slice();
      rot(v, 0, 3, t * 0.22 + w * 0.00042);   // xw
      rot(v, 1, 3, t * 0.15 + w * 0.00027);   // yw
      rot(v, 2, 3, t * 0.09);                 // zw
      rot(v, 0, 1, t * 0.07 + smx * 0.4);     // xy
      rot(v, 1, 2, 0.35 + smy * 0.3);         // yz tilt
      const k4 = 1 / (2.6 - v[3]);
      const x = v[0] * k4, y = v[1] * k4, z = v[2] * k4;
      const k3 = 1 / (3.2 - z);
      return { x: cx + x * k3 * scale, y: cy + y * k3 * scale, w: (v[3] + 1) / 2 };
    });
    ctx.lineWidth = 1.2;
    for (const [i, j] of edges) {
      const p = pts[i], q = pts[j], m = (p.w + q.w) / 2;
      ctx.strokeStyle = `rgba(${mix(m)},${0.12 + m * 0.28})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
    for (const p of pts) {
      ctx.fillStyle = `rgba(${mix(p.w)},${0.3 + p.w * 0.5})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + p.w * 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  /* ------------------------------------------------------------ frame -- */

  const hud = { x: $("#cx"), y: $("#cy"), z: $("#cz"), w: $("#cw") };
  const navLinks = $$(".hud-nav a");
  const sign = (n, d = 2) => (n >= 0 ? "+" : "-") + Math.abs(n).toFixed(d);

  let cam = 0, camTarget = 0, lastCam = 0;
  const ease = (t) => t * t * (3 - 2 * t);

  function frame(time) {
    camTarget = scrollY / SCROLL_PER_Z;
    cam += (camTarget - cam) * 0.085;
    if (Math.abs(camTarget - cam) < 0.05) cam = camTarget;
    const dz = cam - lastCam;
    lastCam = cam;
    smx += (mx - smx) * 0.06;
    smy += (my - smy) * 0.06;

    // camera: mouse look + roll from velocity
    const roll = clamp(dz * 0.05, -5, 5);
    world.style.transform = `rotateX(${(-smy * 3).toFixed(3)}deg) rotateY(${(smx * 4).toFixed(3)}deg) rotateZ(${roll.toFixed(3)}deg)`;

    for (const o of objs) {
      const rel = o.z + cam; // < 0 ahead of camera, > 0 behind
      let op, tx = o.x, ty = o.y, rx = o.rx, ry = o.ry, rz = 0, s = o.fit;

      if (o.kind === "screen") {
        op = rel <= 0 ? clamp((rel + 3200) / 2700, 0, 1) ** 3 : 1 - clamp(rel / 450, 0, 1);
        // unfold in from the side as it approaches — it settles flat when it arrives
        const k = ease(clamp(-rel / 2000, 0, 1));
        tx += o.side * W * 0.18 * k;
        ry += o.side * -32 * k;
        rz += o.side * 5 * k;
        rx += 8 * k;
      } else {
        op = rel <= 0 ? clamp((rel + 2600) / 2300, 0, 1) ** 2 : 1 - clamp(rel / 700, 0, 1);
      }

      if (op < 0.01 || rel > 950) {
        if (o.visible) { o.el.style.visibility = "hidden"; o.visible = false; }
        continue;
      }
      if (!o.visible) { o.el.style.visibility = "visible"; o.visible = true; }
      o.el.style.opacity = op.toFixed(3);
      o.el.style.pointerEvents = op > 0.55 ? "auto" : "none";
      o.el.style.transform =
        `translate(-50%,-50%) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${rel.toFixed(1)}px) ` +
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(3)})`;
    }

    drawHyperspace(time, dz, camTarget - cam);

    // hud
    const prog = MAX_Z ? cam / MAX_Z : 0;
    hud.x.textContent = sign(smx);
    hud.y.textContent = sign(-smy);
    hud.z.textContent = String(-Math.round(cam)).padStart(5, " ");
    hud.w.textContent = prog.toFixed(3);
    railFill.style.height = `${prog * 100}%`;

    let current = screens[0];
    for (const sc of screens) {
      sc.tick && sc.tick.classList.toggle("passed", cam >= -sc.z - 1);
      if (cam >= -sc.z - 900) current = sc;
    }
    navLinks.forEach((a) => a.classList.toggle("active", a.dataset.goto === current.id));

    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------- boot -- */

  layout();
  sizeCanvas();
  if (location.hash) goto(location.hash.slice(1), true);
  else { camTarget = cam = lastCam = scrollY / SCROLL_PER_Z; }
  requestAnimationFrame(frame);

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const prog = MAX_Z ? cam / MAX_Z : 0;
      layout();
      sizeCanvas();
      window.scrollTo(0, prog * MAX_Z * SCROLL_PER_Z);
    }, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();
