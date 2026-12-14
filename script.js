// Renders the page from SITE (content.js). You shouldn't need to edit this file.
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = SITE;

  // --- Basic text ---
  ["nav-name", "sign-name", "footer-name"].forEach((id) => ($(id).textContent = S.name));
  $("tagline").textContent = S.tagline;
  $("from-code").textContent = S.from.code;
  $("from-city").textContent = `${S.from.city}, ${S.from.country}`;
  $("to-code").textContent = S.to.code;
  $("to-city").textContent = `${S.to.city}, ${S.to.country}`;
  $("passenger").textContent = S.name.toUpperCase();
  const arrival = new Date(S.arrivalDate + "T00:00:00");
  $("departed").textContent = arrival.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  $("year").textContent = new Date().getFullYear();

  // --- Days counter (counts up once visible) ---
  const totalDays = Math.max(0, Math.floor((Date.now() - arrival) / 86400000));
  const countUp = (node, target) => {
    const start = performance.now(), dur = 1600;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      node.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  countUp($("days"), totalDays);

  // --- Timeline ---
  const tl = $("timeline");
  S.milestones.forEach((m, i) => {
    const item = el("div", `milestone reveal ${i % 2 ? "right" : "left"}`);
    item.innerHTML = `
      <div class="dot"></div>
      <div class="ticket">
        <div class="ticket-top"><span class="mono">${esc(m.date)}</span><span class="mono">LEG ${String(i + 1).padStart(2, "0")}</span></div>
        <h3>${esc(m.title)}</h3>
        <p class="place">📍 ${esc(m.place)}</p>
        <p>${esc(m.text)}</p>
      </div>`;
    tl.appendChild(item);
  });

  // Plane follows scroll through the timeline
  const fill = $("track-fill"), plane = $("track-plane");
  const onScroll = () => {
    const r = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    fill.style.height = `${p * 100}%`;
    plane.style.top = `${p * 100}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // --- Stamps ---
  const sg = $("stamp-grid");
  S.stamps.forEach((s, i) => {
    const rot = ((i * 37) % 17) - 8;
    const st = el("button", `stamp ${s.color || "red"} reveal`);
    st.style.setProperty("--rot", `${rot}deg`);
    st.setAttribute("aria-label", `${s.label}: ${s.story}`);
    st.innerHTML = `
      <div class="stamp-inner">
        <div class="stamp-face front"><small>APPROVED</small><strong>${esc(s.label)}</strong><small>${esc(s.date)}</small></div>
        <div class="stamp-face back"><p>${esc(s.story)}</p></div>
      </div>`;
    st.addEventListener("click", () => st.classList.toggle("flipped"));
    sg.appendChild(st);
  });

  // --- Carry-on ---
  const cg = $("carry-grid");
  S.carryOn.forEach((c) => {
    cg.appendChild(el("div", "tag reveal", `
      <div class="tag-hole"></div>
      <div class="tag-icon">${c.icon}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.text)}</p>`));
  });

  // --- Departure board ---
  const board = $("board");
  const status = (p) => (p >= 70 ? ["ON TIME", "ok"] : p >= 40 ? ["BOARDING", "warn"] : ["DELAYED*", "slow"]);
  S.learning.forEach((l) => {
    const [label, cls] = status(l.progress);
    const row = el("div", "board-row reveal", `
      <span><span class="flap">${esc(l.skill)}</span><small>${esc(l.note)}</small></span>
      <span class="status ${cls}">${label}</span>
      <span class="bar"><span class="bar-fill" data-p="${Number(l.progress)}"></span><em>${Number(l.progress)}%</em></span>`);
    board.appendChild(row);
  });
  board.appendChild(el("p", "board-note", "*Delayed, not cancelled."));

  // --- Goals ---
  const goals = $("goals");
  S.goals.forEach((g) => {
    goals.appendChild(el("li", `goal reveal ${g.done ? "done" : ""}`,
      `<span class="box">${g.done ? "✓" : ""}</span><span>${esc(g.text)}</span><span class="mono gstatus">${g.done ? "ARRIVED" : "SCHEDULED"}</span>`));
  });

  // --- Contact ---
  const em = $("c-email");
  em.textContent = S.contact.email;
  em.href = `mailto:${S.contact.email}`;
  $("c-linkedin").href = S.contact.linkedin;
  $("c-github").href = S.contact.github;

  // --- Reveal on scroll ---
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll(".bar-fill").forEach((b) => (b.style.width = b.dataset.p + "%"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
})();
