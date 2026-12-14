// Renders the whole page from SITE (content.js). You shouldn't need to edit this file.
(() => {
  const S = SITE;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const svgEl = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Seeded random so every map looks the same on every visit
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Smooth closed blob (islands, clouds)
  const blob = (cx, cy, r, n, rand) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (0.7 + rand() * 0.5);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${mid(pts[n - 1], pts[0]).join(",")}`;
    for (let i = 0; i < n; i++) d += ` Q${pts[i].join(",")} ${mid(pts[i], pts[(i + 1) % n]).join(",")}`;
    return d + "Z";
  };

  // Smooth path through points (Catmull-Rom → Bézier)
  const smooth = (pts) => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    return d;
  };

  const PLANE = "M14,0 C14,-1.5 12,-2 10,-2 L3,-2 L-4,-12 L-8,-12 L-3,-2 L-9,-2 L-12,-6 L-15,-6 L-13,0 L-15,6 L-12,6 L-9,2 L-3,2 L-8,12 L-4,12 L3,2 L10,2 C12,2 14,1.5 14,0 Z";
  const PAPER = "M18,0 L-12,-11 L-5,0 L-12,11 Z";

  // Map backdrop: lat/long grid, radar rings, islands, clouds
  const backdrop = (svg, W, H, rand, islands = 3) => {
    const g = svgEl("g", { class: "grat" }, svg);
    for (let x = 40; x < W; x += 40) svgEl("line", { x1: x, y1: 0, x2: x, y2: H }, g);
    for (let y = 40; y < H; y += 40) svgEl("line", { x1: 0, y1: y, x2: W, y2: y }, g);
    const rings = svgEl("g", { class: "rings" }, svg);
    const rc = [rand() * W, rand() * H];
    for (let r = 30; r < 260; r += 22) svgEl("circle", { cx: rc[0], cy: rc[1], r }, rings);
    for (let i = 0; i < islands; i++) {
      const cx = rand() * W, cy = rand() * H, r = 18 + rand() * 30;
      svgEl("path", { class: "island", d: blob(cx, cy, r, 8, rand) }, svg);
    }
    for (let i = 0; i < 2; i++) {
      const cg = svgEl("g", { class: "cloud" }, svg);
      const cx = rand() * W, cy = rand() * H;
      for (let k = 0; k < 4; k++) svgEl("circle", { cx: cx + k * 13 - 20, cy: cy + (k % 2) * -6, r: 12 + rand() * 8 }, cg);
    }
  };

  // ---------- Section route maps ----------
  let maskId = 0;
  const buildMap = (svg, labels, endLabel, seed) => {
    const W = 320, H = 620, rand = rng(seed);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    backdrop(svg, W, H, rand);

    const pts = [[90 + rand() * 80, H - 50]];
    for (let k = 1; k <= 3; k++) pts.push([70 + rand() * (W - 140), H - 50 - (k * (H - 140)) / 4]);
    pts.push([W / 2 - 20 + rand() * 60, 80]);
    const d = smooth(pts);

    svgEl("path", { d, class: "corridor" }, svg);
    svgEl("path", { d, class: "corridor-inner" }, svg);
    svgEl("path", { d, class: "route ghost" }, svg);
    const id = `m${maskId++}`;
    const mask = svgEl("mask", { id }, svgEl("defs", {}, svg));
    const reveal = svgEl("path", { d, class: "reveal-path" }, mask);
    svgEl("path", { d, class: "route live", mask: `url(#${id})` }, svg);

    const len = reveal.getTotalLength();
    reveal.style.strokeDasharray = len;
    reveal.style.strokeDashoffset = len;

    // start: two suitcases
    svgEl("circle", { cx: pts[0][0] - 5, cy: pts[0][1] + 4, r: 2.6, class: "dot" }, svg);
    svgEl("circle", { cx: pts[0][0] + 5, cy: pts[0][1] + 4, r: 2.6, class: "dot" }, svg);

    // waypoints
    const n = labels.length;
    labels.forEach((lab, i) => {
      const p = reveal.getPointAtLength((len * (i + 1)) / (n + 1));
      svgEl("circle", { cx: p.x, cy: p.y, r: 4.5, class: "wp" }, svg);
      const right = p.x < W / 2;
      const t = svgEl("text", { x: p.x + (right ? 12 : -12), y: p.y - 2, class: "wp-label", "text-anchor": right ? "start" : "end" }, svg);
      t.textContent = lab.length > 18 ? lab.slice(0, 17) + "…" : lab;
      const k = svgEl("text", { x: p.x + (right ? 12 : -12), y: p.y + 10, class: "wp-km", "text-anchor": right ? "start" : "end" }, svg);
      k.textContent = `${Math.round(((i + 1) / (n + 1)) * len * 3.7)} KM`;
    });

    // destination
    const e = pts[pts.length - 1];
    svgEl("path", { d: blob(e[0], e[1] + 4, 34, 9, rand), class: "dest" }, svg);
    svgEl("circle", { cx: e[0], cy: e[1], r: 4, class: "pin-base" }, svg);
    svgEl("path", { d: `M${e[0]},${e[1]} l0,-30 l16,6 l-16,6`, class: "flag" }, svg);
    const et = svgEl("text", { x: e[0] + 22, y: e[1] - 22, class: "wp-label" }, svg);
    et.textContent = endLabel;

    const plane = svgEl("path", { d: PLANE, class: "map-plane" }, svg);

    return (p) => {
      reveal.style.strokeDashoffset = len * (1 - p);
      const L = Math.max(0.5, len * p);
      const a = reveal.getPointAtLength(L), b = reveal.getPointAtLength(Math.min(len, L + 1));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      plane.setAttribute("transform", `translate(${a.x},${a.y}) rotate(${ang})`);
    };
  };

  // ---------- Hero ----------
  $("hero-name").innerHTML = esc(S.name) + (S.lastName ? `<br>${esc(S.lastName)}` : "");
  $("hero-role").textContent = S.role;
  $("hero-loc").textContent = S.location;
  $("footer-name").textContent = `${S.name} ${S.lastName || ""}`.trim();
  $("footer-loc").textContent = S.location;
  $("route-code").textContent = `${S.from.code} → ${S.to.code}`;
  $("route-km").textContent = S.distanceKm.toLocaleString();
  const rb = $("resume-btn");
  if (S.resumeUrl) rb.href = S.resumeUrl; else rb.remove();

  const arrival = new Date(S.arrivalDate + "T00:00:00");
  const totalDays = Math.max(0, Math.floor((Date.now() - arrival) / 86400000));
  const daysEl = $("days");
  if (reduceMotion) daysEl.textContent = totalDays.toLocaleString();
  else {
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1600);
      daysEl.textContent = Math.round(totalDays * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- Paper plane game ----------
  (() => {
    const svg = $("game"), W = 640, H = 440, rand = rng(7);
    backdrop(svg, W, H, rand, 4);
    const start = { x: 95, y: 370 }, target = { x: 545, y: 95 }, storm = { x: 300, y: 165, r: 46 };
    const route = smooth([[start.x, start.y], [230, 320], [400, 250], [470, 160], [target.x, target.y]]);
    svgEl("path", { d: route, class: "corridor wide" }, svg);
    svgEl("path", { d: route, class: "corridor-inner wide" }, svg);
    svgEl("path", { d: route, class: "route ghost" }, svg);

    // storm hazard
    const sg = svgEl("g", { class: "storm" }, svg);
    [[-22, 4, 22], [0, -8, 26], [22, 4, 22], [0, 12, 22]].forEach(([dx, dy, r]) => svgEl("circle", { cx: storm.x + dx, cy: storm.y + dy, r }, sg));
    svgEl("path", { d: `M${storm.x + 2},${storm.y - 6} l-10,16 h9 l-6,14 l16,-20 h-9 l6,-10 z`, class: "bolt" }, svg);

    // destination
    svgEl("path", { d: blob(target.x, target.y + 6, 44, 10, rand), class: "dest" }, svg);
    svgEl("circle", { cx: target.x, cy: target.y, r: 9, class: "cup" }, svg);
    svgEl("path", { d: `M${target.x},${target.y} l0,-40 l20,7 l-20,7`, class: "flag" }, svg);
    const code = (x, y, t, anchor = "middle") => { const n = svgEl("text", { x, y, class: "code-label", "text-anchor": anchor }, svg); n.textContent = t; };
    code(target.x, target.y + 30, S.to.code);
    code(start.x, start.y + 34, S.from.code);

    // hand-written annotations
    const note = (x, y, lx, ly, text, anchor = "start") => {
      svgEl("line", { x1: x, y1: y, x2: lx, y2: ly, class: "leader" }, svg);
      const t = svgEl("text", { x: lx + (anchor === "start" ? 4 : -4), y: ly - 4, class: "hand-label", "text-anchor": anchor }, svg);
      t.textContent = text;
    };
    note(start.x + 14, start.y + 6, 150, 410, `where it started: ${S.from.city}`);
    note(target.x - 10, target.y - 30, 470, 40, `${S.to.city}: home now`, "end");
    const m = S.milestones;
    if (m[2]) { svgEl("circle", { cx: 230, cy: 320, r: 4.5, class: "wp" }, svg); note(232, 318, 290, 372, m[2].title.toLowerCase()); }
    if (m[3]) { svgEl("circle", { cx: 400, cy: 250, r: 4.5, class: "wp" }, svg); note(400, 250, 470, 290, m[3].title.toLowerCase()); }
    const st = svgEl("text", { x: storm.x, y: storm.y + 58, class: "hand-label", "text-anchor": "middle" }, svg);
    st.textContent = "paperwork storm";

    const aim = svgEl("line", { class: "aim" }, svg);
    const plane = svgEl("g", { class: "paper" }, svg);
    svgEl("path", { d: PAPER }, plane);
    svgEl("path", { d: "M18,0 L-5,0", class: "fold" }, plane);

    const msg = $("game-msg"), score = $("game-score");
    let pos = { ...start }, vel = { x: 0, y: 0 }, last = { ...start }, angle = -35;
    let dragging = false, moving = false, won = false, pull = { x: 0, y: 0 }, throws = 0;
    let best = Number(localStorage.getItem("sit-best")) || 0;
    const showScore = () => (score.textContent = `throws: ${throws}${best ? ` · best: ${best}` : ""}`);
    const draw = () => plane.setAttribute("transform", `translate(${pos.x},${pos.y}) rotate(${angle})`);
    const toSvg = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    showScore(); draw();

    svg.addEventListener("pointerdown", (e) => {
      if (moving) return;
      const p = toSvg(e);
      if (won) { won = false; throws = 0; pos = { ...start }; last = { ...start }; angle = -35; draw(); showScore(); msg.textContent = "again? pull back, let go ✈"; return; }
      if (dist(p, pos) > 50) return;
      dragging = true; svg.setPointerCapture(e.pointerId); svg.classList.add("grabbing");
    });
    svg.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const p = toSvg(e);
      pull = { x: pos.x - p.x, y: pos.y - p.y };
      const L = Math.hypot(pull.x, pull.y);
      if (L > 150) { pull.x *= 150 / L; pull.y *= 150 / L; }
      angle = (Math.atan2(pull.y, pull.x) * 180) / Math.PI;
      aim.setAttribute("x1", pos.x); aim.setAttribute("y1", pos.y);
      aim.setAttribute("x2", pos.x + pull.x * 1.4); aim.setAttribute("y2", pos.y + pull.y * 1.4);
      aim.style.opacity = 1; draw();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false; svg.classList.remove("grabbing"); aim.style.opacity = 0;
      if (Math.hypot(pull.x, pull.y) < 8) return;
      vel = { x: pull.x * 0.11, y: pull.y * 0.11 }; pull = { x: 0, y: 0 };
      last = { ...pos }; throws++; showScore(); moving = true; msg.textContent = "✈ …";
      requestAnimationFrame(fly);
    };
    svg.addEventListener("pointerup", release);
    svg.addEventListener("pointercancel", release);

    const fly = () => {
      pos.x += vel.x; pos.y += vel.y;
      vel.x *= 0.978; vel.y *= 0.978;
      if (pos.x < 14 || pos.x > W - 14) { vel.x *= -0.6; pos.x = clamp(pos.x, 14, W - 14); }
      if (pos.y < 14 || pos.y > H - 14) { vel.y *= -0.6; pos.y = clamp(pos.y, 14, H - 14); }
      const speed = Math.hypot(vel.x, vel.y);
      if (speed > 0.3) angle = (Math.atan2(vel.y, vel.x) * 180) / Math.PI;
      draw();
      if (dist(pos, target) < 14 && speed < 5) {
        pos = { ...target }; draw(); moving = false; won = true;
        if (!best || throws < best) { best = throws; localStorage.setItem("sit-best", best); }
        showScore();
        msg.textContent = `landed in ${throws} throw${throws > 1 ? "s" : ""}! welcome to ${S.to.city} ✈ (tap to replay)`;
        return;
      }
      if (speed < 0.12) {
        moving = false;
        if (dist(pos, storm) < storm.r) {
          msg.textContent = "turbulence! the storm sent you back. try again";
          pos = { ...last }; draw();
        } else {
          const km = Math.round((dist(pos, target) / dist(start, target)) * S.distanceKm);
          msg.textContent = `${km.toLocaleString()} km to go. keep going`;
        }
        return;
      }
      requestAnimationFrame(fly);
    };
  })();

  // ---------- Section heads + maps ----------
  const stops = [...document.querySelectorAll(".stop")];
  const mapLabels = {
    about: [S.from.city, ...S.suitcase.slice(0, 2), S.to.city],
    journey: S.milestones.map((m) => m.title),
    stamps: S.stamps.slice(0, 4).map((s) => s.label),
    learning: S.learning.map((l) => l.skill),
    built: S.projects.map((p) => p.name),
    letters: S.letters.map((l) => l.title),
    next: S.goals.filter((g) => !g.done).map((g) => g.text.split(" ").slice(0, 3).join(" ")),
    contact: ["Email", "LinkedIn", "GitHub"],
  };
  const endLabels = { about: "Hello", journey: "Now", stamps: "Passport", learning: "Gate", built: "Shipped", letters: "Home", next: "Someday", contact: "Arrivals" };
  const updaters = [];
  stops.forEach((sec, i) => {
    const body = sec.querySelector(".stop-body");
    const head = el("header", "stop-head reveal", `
      <div class="stop-num">${sec.dataset.stop}</div>
      <div>
        <h2>${esc(sec.dataset.title)}</h2>
        <p class="meta mono">STOP ${sec.dataset.stop} &nbsp;/&nbsp; ${esc(sec.dataset.km)} KM <span class="hand">${esc(sec.dataset.note)}</span></p>
      </div>`);
    body.prepend(head);
    const col = el("div", "stop-map");
    const svg = svgEl("svg", { class: "map", "aria-hidden": "true" }, col);
    sec.prepend(col);
    if (i % 2) sec.classList.add("flip");
    const labs = (mapLabels[sec.id] || []).map((s) => s.toUpperCase()).slice(0, 5);
    updaters.push({ sec, update: buildMap(svg, labs, endLabels[sec.id] || "", i * 97 + 13) });
  });

  // ---------- Content ----------
  $("about-text").innerHTML = S.about.map((p) => `<p>${esc(p)}</p>`).join("");
  $("suitcase").innerHTML = S.suitcase.map((s) => `<li>${esc(s)}</li>`).join("");
  $("interests").innerHTML = S.offTheClock.map((s, i) => `<span class="${i === 0 ? "circled" : ""}">${esc(s)}</span>`).join('<i>/</i>');

  $("legs").innerHTML = S.milestones.map((m, i) => `
    <article class="leg reveal">
      <div class="leg-date mono">${esc(m.date)}<br><span>LEG ${String(i + 1).padStart(2, "0")}</span></div>
      <div>
        <h3>${esc(m.title)}</h3>
        <p class="place mono">📍 ${esc(m.place)}</p>
        <p>${esc(m.text)}</p>
      </div>
    </article>`).join("");

  const sgrid = $("stamp-grid");
  S.stamps.forEach((s, i) => {
    const b = el("button", `stamp ${s.color || "red"} reveal`, `
      <div class="stamp-inner">
        <div class="stamp-face front"><small>APPROVED</small><strong>${esc(s.label)}</strong><small>${esc(s.date)}</small></div>
        <div class="stamp-face back"><p>${esc(s.story)}</p></div>
      </div>`);
    b.style.setProperty("--rot", `${((i * 37) % 17) - 8}deg`);
    b.setAttribute("aria-label", `${s.label}: ${s.story}`);
    b.addEventListener("click", () => b.classList.toggle("flipped"));
    sgrid.appendChild(b);
  });

  const board = $("board");
  const status = (p) => (p >= 70 ? ["ON TIME", "ok"] : p >= 40 ? ["BOARDING", "warn"] : ["DELAYED*", "slow"]);
  S.learning.forEach((l) => {
    const [label, cls] = status(l.progress);
    board.appendChild(el("div", "board-row reveal", `
      <span><span class="flap">${esc(l.skill)}</span><small>${esc(l.note)}</small></span>
      <span class="status ${cls}">${label}</span>
      <span class="bar"><span class="bar-fill" data-p="${Number(l.progress)}"></span><em>${Number(l.progress)}%</em></span>`));
  });
  board.appendChild(el("p", "board-note", "*Delayed, not cancelled."));

  $("projects").innerHTML = S.projects.map((p) => `
    <article class="project reveal">
      <div class="project-top">
        <h3>${esc(p.name)}</h3>
        <span class="badge ${esc(p.status)} mono">${esc(p.status)}</span>
        ${p.url ? `<a class="mono link" href="${esc(p.url)}" target="_blank" rel="noopener">Visit ↗</a>` : ""}
      </div>
      <p>${esc(p.text)}</p>
      <p class="tags mono">${p.tags.map(esc).join(" · ")}</p>
    </article>`).join("");

  const ll = $("letter-list");
  S.letters.forEach((l) => {
    const a = el(l.url ? "a" : "article", "letter reveal", `
      <h3>${esc(l.title)}</h3>
      <p class="letter-sub">${esc(l.sub)}</p>
      <p class="mono small">${esc(l.date)} &nbsp;/&nbsp; ${esc(l.read)} read</p>
      <p class="mono small tags">${l.tags.map(esc).join(" · ")}</p>
      ${l.body ? `<div class="letter-body"><p>${esc(l.body)}</p></div>` : ""}`);
    if (l.url) { a.href = l.url; a.target = "_blank"; a.rel = "noopener"; }
    else { a.tabIndex = 0; a.addEventListener("click", () => a.classList.toggle("open")); a.addEventListener("keydown", (e) => e.key === "Enter" && a.classList.toggle("open")); }
    ll.appendChild(a);
  });

  $("goals").innerHTML = S.goals.map((g) => `
    <li class="goal reveal ${g.done ? "done" : ""}">
      <span class="box">${g.done ? "✓" : ""}</span><span>${esc(g.text)}</span>
      <span class="mono gstatus">${g.done ? "ARRIVED" : "SCHEDULED"}</span>
    </li>`).join("");

  const handle = (u) => u.replace(/\/+$/, "").split("/").pop();
  const links = [
    ["LinkedIn", S.contact.linkedin, "in/" + handle(S.contact.linkedin || "")],
    ["GitHub", S.contact.github, handle(S.contact.github || "")],
    ["Email", S.contact.email && `mailto:${S.contact.email}`, S.contact.email],
  ].filter((l) => l[1]);
  $("contact-list").innerHTML = links.map(([name, href, h]) => `
    <a class="contact-row reveal" href="${esc(href)}" ${href.startsWith("mailto") ? "" : 'target="_blank" rel="noopener"'}>
      <span class="contact-name">${name}</span><span class="mono small">${esc(h)} ↗</span>
    </a>`).join("");

  // ---------- Itinerary card ----------
  const allStops = [$("dep"), ...stops];
  const table = $("itin-table");
  table.style.gridTemplateColumns = `auto repeat(${allStops.length}, 1fr)`;
  const cells = [];
  table.insertAdjacentHTML("beforeend", `<span class="rh">STOP</span>`);
  allStops.forEach((s) => table.insertAdjacentHTML("beforeend", `<span class="lbl">${esc(s.dataset.label)}</span>`));
  table.insertAdjacentHTML("beforeend", `<span class="rh">NO.</span>`);
  allStops.forEach((s, i) => {
    const b = el("button", "num", `<span>${i}</span>`);
    b.setAttribute("aria-label", `Go to ${s.dataset.label}`);
    b.addEventListener("click", () => s.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }));
    table.appendChild(b); cells.push(b);
  });
  table.insertAdjacentHTML("beforeend", `<span class="rh">STATUS</span>`);
  const marks = allStops.map(() => { const m = el("span", "mark", "·"); table.appendChild(m); return m; });

  const itin = $("itin");
  $("itin-toggle").addEventListener("click", () => {
    itin.classList.toggle("collapsed");
    $("itin-toggle").textContent = itin.classList.contains("collapsed") ? "Show card ▴" : "Hide card ▾";
  });

  // ---------- Scroll ----------
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = window.innerHeight;
    updaters.forEach(({ sec, update }) => {
      const r = sec.getBoundingClientRect();
      update(clamp((vh * 0.75 - r.top) / (r.height * 0.9), 0, 1));
    });
    let cur = 0;
    allStops.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.45) cur = i; });
    cells.forEach((c, i) => c.classList.toggle("current", i === cur));
    marks.forEach((m, i) => { m.textContent = i < cur ? "✓" : i === cur ? "✈" : "·"; m.classList.toggle("done", i < cur); });
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".bar-fill").forEach((b) => (b.style.width = b.dataset.p + "%"));
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
})();
