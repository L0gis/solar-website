/* Halo Renewables — site interactions */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- header, nav, mobile CTA ---------------- */
  const header = $(".site-header");
  const nav = $("#nav");
  const toggle = $(".menu-toggle");
  const mobileCta = $(".mobile-cta");
  const hero = $(".hero");
  const quote = $("#quote");

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 20);
    const pastHero = y > hero.offsetHeight * 0.7;
    const qr = quote.getBoundingClientRect();
    const quoteVisible = qr.top < window.innerHeight && qr.bottom > 0;
    mobileCta.classList.toggle("is-visible", pastHero && !quoteVisible);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  toggle.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    header.classList.add("is-scrolled");
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  // highlight the nav link for the section in view
  const navLinks = $$('.nav a[href^="#"]');
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) sectionObs.observe(s); });

  /* ---------------- reveal on scroll ---------------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); revealObs.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$(".reveal").forEach((el) => {
    const sibs = $$(":scope > .reveal", el.parentElement);
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty("--delay", Math.min(i * 0.08, 0.4) + "s");
    revealObs.observe(el);
  });

  /* ---------------- hero: particles + parallax ---------------- */
  (function heroFx() {
    const canvas = $(".hero-canvas");
    const ring = $(".hero-ring");
    const ctx = canvas.getContext("2d");
    let w, h, dpr, motes = [], running = true, raf;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp(w * h / 9000, 40, 140));
      motes = Array.from({ length: count }, () => ({
        a: Math.random() * Math.PI * 2,
        r: 0.75 + Math.random() * 0.5,
        s: (0.0006 + Math.random() * 0.0016) * (Math.random() < 0.5 ? 1 : 1.4),
        z: Math.random(),
        hue: Math.random() < 0.7 ? "166,209,43" : "255,190,90",
      }));
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const mobile = w < 900;
      const cx = mobile ? w * 0.85 : w * 0.74;
      const cy = mobile ? h * 0.3 : h * 0.5;
      const R = Math.min(w, h) * (mobile ? 0.55 : 0.42);
      for (const m of motes) {
        m.a += m.s;
        const wob = Math.sin(t * 0.0006 + m.z * 10) * 0.06;
        const rr = R * (m.r + wob);
        const x = cx + Math.cos(m.a - 0.5) * rr;
        const y = cy + Math.sin(m.a - 0.5) * rr * 0.92;
        const size = 0.6 + m.z * 2.2;
        const alpha = 0.15 + m.z * 0.55;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${m.hue},${alpha})`;
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t) => { draw(t); if (running) raf = requestAnimationFrame(loop); };
    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) { draw(0); return; }
    raf = requestAnimationFrame(loop);

    new IntersectionObserver(([en]) => {
      running = en.isIntersecting;
      if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
    }).observe(hero);

    if (finePointer) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        ring.style.setProperty("--px", (nx * -30).toFixed(1) + "px");
        ring.style.setProperty("--py", (ny * -30).toFixed(1) + "px");
      });
    }
  })();

  /* ---------------- counters ---------------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; countObs.unobserve(el);
      const end = +el.dataset.count;
      const dp = +(el.dataset.decimals || 0);
      if (reduceMotion || end === 0) { el.textContent = end.toFixed(dp); return; }
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dp);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObs.observe(el));

  /* ---------------- 24 hours in a Halo home ---------------- */
  (function daySim() {
    const STEP = 1 / 60;                 // one minute, in hours
    const BATT_KWH = 2 * 8.76, BATT_KW = 5, SOC_MIN = 0.1, SOC_MAX = 1;
    const EV_KWH = 60, EV_MIN_KW = 1.4, EV_MAX_KW = 7;
    const SEASONS = {
      // offpeakGridCharge: top the battery up on the cheap overnight rate
      // peakExport: sell stored energy at the evening peak, keeping `reserve` for the night
      summer: { rise: 4.75, set: 21.3, peak: 4.3, load: 1, offpeakGridCharge: false, evHome: [10, 16.5],
                peakExport: { from: 16, to: 19, kw: 3, reserve: 0.6 } },
      winter: { rise: 8.0, set: 16.1, peak: 1.6, load: 1.3, offpeakGridCharge: true, evHome: null, peakExport: null },
    };
    const EV_OFFPEAK_TARGET = 0.8;       // car charges from the grid overnight, both seasons
    const OFFPEAK = [0.5, 5.5];
    const gauss = (x, mu, sd) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));

    function simulate(cfg) {
      const n = 1440;
      const out = { solar: [], home: [], ev: [], batt: [], soc: [], grid: [], evSoc: [], gen: [], imp: [], exp: [], exporting: [] };
      let soc = 0.5, evSoc = 0.35;
      for (let pass = 0; pass < 2; pass++) {
        let gen = 0, imp = 0, exp = 0;
        if (pass === 1) evSoc = 0.35;
        for (let i = 0; i < n; i++) {
          const h = i / 60;
          const dayLen = cfg.set - cfg.rise;
          const e = Math.sin(Math.PI * (h - cfg.rise) / dayLen);
          let solar = h > cfg.rise && h < cfg.set ? cfg.peak * Math.pow(Math.max(0, e), 1.3) : 0;
          if (cfg === SEASONS.winter) solar *= 0.82 + 0.18 * Math.sin(h * 5.3) * Math.sin(h * 2.1);
          const home = cfg.load * (0.32 + 1.35 * gauss(h, 7.4, 0.55) + 0.45 * gauss(h, 12.8, 0.9) + 1.9 * gauss(h, 18.3, 1.0) + 0.7 * gauss(h, 20.6, 1.0));
          const offpeak = h >= OFFPEAK[0] && h < OFFPEAK[1];

          const px = cfg.peakExport;
          const exportWindow = px && h >= px.from && h < px.to && soc > px.reserve;

          let ev = 0, batt = 0, grid = 0, exporting = false;
          if (offpeak) {
            // cheap overnight rate: run the house and charge the car from the grid; in winter, top up the battery too
            if (evSoc < EV_OFFPEAK_TARGET) ev = EV_MAX_KW;
            if (cfg.offpeakGridCharge && soc < 0.95) batt = Math.min(3.5, (0.95 - soc) * BATT_KWH / STEP);
            const net = solar - home - ev - batt;
            if (net > 0 && soc < SOC_MAX) { const extra = Math.min(net, BATT_KW - batt, (SOC_MAX - soc) * BATT_KWH / STEP); batt += extra; }
            grid = -(solar - home - ev - batt);
          } else if (exportWindow) {
            // evening peak: battery covers the house and sells some stored energy to the grid
            const need = Math.max(0, home - solar);
            const sell = Math.min(px.kw, (soc - px.reserve) * BATT_KWH / STEP);
            const dis = Math.min(BATT_KW, need + sell);
            batt = -dis;
            grid = home - solar - dis;
            exporting = true;
          } else {
            let surplus = solar - home;
            if (surplus > 0) {
              batt = Math.min(surplus, BATT_KW, (SOC_MAX - soc) * BATT_KWH / STEP);
              surplus -= batt;
              const carHome = cfg.evHome && h >= cfg.evHome[0] && h < cfg.evHome[1];
              if (carHome && surplus >= EV_MIN_KW && evSoc < 0.95) { ev = Math.min(surplus, EV_MAX_KW); surplus -= ev; }
              grid = -surplus;
            } else {
              const need = -surplus;
              const dis = Math.min(need, BATT_KW, Math.max(0, (soc - SOC_MIN) * BATT_KWH / STEP));
              batt = -dis;
              grid = need - dis;
            }
          }
          soc = clamp(soc + batt * STEP / BATT_KWH, 0, 1);
          evSoc = clamp(evSoc + ev * STEP / EV_KWH, 0, 1);
          gen += solar * STEP;
          if (grid > 0) imp += grid * STEP; else exp -= grid * STEP;
          if (pass === 1) {
            out.solar.push(solar); out.home.push(home); out.ev.push(ev); out.batt.push(batt);
            out.soc.push(soc); out.grid.push(grid); out.evSoc.push(evSoc); out.gen.push(gen); out.imp.push(imp);
            out.exp.push(exp); out.exporting.push(exporting);
          }
        }
      }
      return out;
    }

    const data = { summer: simulate(SEASONS.summer), winter: simulate(SEASONS.winter) };
    let season = "summer";
    let minute = 13 * 60;
    let playing = false, lastT = 0, autoStarted = false;

    const slider = $("#timeSlider"), clockOut = $("#clockOut"), sceneClock = $("#sceneClock"), sceneSeason = $("#sceneSeason");
    const playBtn = $("#playBtn"), story = $("#story");
    const sun = $("#sun"), moon = $("#moon"), stars = $("#stars");
    const skyTop = $("#skyTop"), skyBottom = $("#skyBottom");
    const battFill = $("#battFill"), battPct = $("#battPctLabel"), sigenLed = $("#sigenLed");
    const chargerLed = $("#chargerLed"), carSoc = $("#carSoc"), sheen = $("#panelSheen");
    const wins = $$(".win");
    const flows = { solar: $("#f-solar"), home: $("#f-home"), ev: $("#f-ev"), grid: $("#f-grid") };
    const offsets = { solar: 0, home: 0, ev: 0, grid: 0 };
    const bars = { solar: $("#barSolar"), home: $("#barHome"), batt: $("#barBatt"), ev: $("#barEv"), grid: $("#barGrid") };
    const vals = { solar: $("#valSolar"), home: $("#valHome"), batt: $("#valBatt"), ev: $("#valEv"), grid: $("#valGrid") };
    const gridMeter = $(".m-grid"), totGen = $("#totGen"), totImport = $("#totImport"), totExport = $("#totExport");

    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`; };
    const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
    const kw = (v) => `${Math.abs(v).toFixed(1)} kW`;

    function storyFor(h, i, d) {
      const cfg = SEASONS[season];
      const soc = d.soc[i], ev = d.ev[i], grid = d.grid[i], batt = d.batt[i], solar = d.solar[i];
      const offpeak = h >= OFFPEAK[0] && h < OFFPEAK[1];
      if (offpeak && ev > 0 && batt > 0.2) return "<b>Cheap overnight rate.</b> The car charges and the battery tops up from the grid while electricity costs the least, ready for tomorrow.";
      if (offpeak && ev > 0) return "<b>Cheap overnight rate.</b> The car charges from the grid while electricity costs the least. The battery saves itself for later.";
      if (offpeak) return "<b>Cheap overnight rate.</b> The house runs on low-cost grid electricity and the battery saves itself for the expensive hours.";
      if (d.exporting[i]) return "<b>Peak export.</b> After a sunny day the battery has energy to spare, so it sells some to the grid at the evening peak, keeping plenty back for tonight.";
      if (soc <= SOC_MIN + 0.01 && grid > 0.15) return "<b>Battery has done its job.</b> After a long evening it’s reached its reserve, so the house draws a little from the grid until the cheap rate starts.";
      if (solar < 0.05 && batt < -0.05) {
        if (h < 12) return "<b>Before sunrise.</b> The battery is quietly running the house, so there’s nothing to buy from the grid.";
        if (h < 21) return "<b>Evening peak.</b> The sun has gone, so the battery takes over at the most expensive time of day.";
        return "<b>Night.</b> The battery carries the house through the night, so there’s nothing to buy at peak prices.";
      }
      if (solar > 0.05) {
        if (ev > 0) return "<b>Sun to car.</b> The battery is full, so the Sigenergy charger sends spare sunshine straight into the car. Free miles.";
        if (grid < -0.1 && soc >= 0.99) return "<b>Everything’s full.</b> House powered, battery full, car topped up, so spare solar is exported to the grid.";
        if (batt > 0.1) return h < 11.5 ? "<b>Morning.</b> The panels cover the house and every spare watt goes into the battery for this evening."
                                      : "<b>Afternoon.</b> Solar runs the house while surplus keeps filling the battery.";
        if (batt < -0.05) return cfg === SEASONS.winter ? "<b>Short winter day.</b> Every bit of solar is used at home, and the battery tops up whatever the panels can’t cover."
                                                         : "<b>Fading light.</b> The panels still help, and the battery quietly makes up the difference.";
        return "<b>Sunrise.</b> The panels wake up and start covering the house’s early demand.";
      }
      return "<b>Quiet hours.</b> Low demand, and the system decides where every kilowatt comes from.";
    }

    function render(dt = 0) {
      const d = data[season];
      const i = clamp(Math.floor(minute), 0, 1439);
      const h = minute / 60;
      const cfg = SEASONS[season];
      const solar = d.solar[i], home = d.home[i], ev = d.ev[i], batt = d.batt[i], grid = d.grid[i], soc = d.soc[i];

      // sky
      const dayLen = cfg.set - cfg.rise;
      const e = Math.sin(Math.PI * (h - cfg.rise) / dayLen);
      const isDay = h > cfg.rise && h < cfg.set;
      const elev = isDay ? e : -Math.min(1, Math.min(Math.abs(h - cfg.rise), Math.abs(h - cfg.set), 24 - Math.abs(h - cfg.rise)) / 1.5);
      let top, bot;
      if (elev <= -0.6) { top = "#0b1730"; bot = "#26385c"; }
      else if (elev < 0) { const t = (elev + 0.6) / 0.6; top = mix("#0b1730", "#33407a", t); bot = mix("#26385c", "#f0956a", t); }
      else if (elev < 0.3) { const t = elev / 0.3; top = mix("#33407a", season === "winter" ? "#6a8fb8" : "#3f8fd0", t); bot = mix("#f0956a", season === "winter" ? "#c9d8e6" : "#a9dcf2", t); }
      else { top = season === "winter" ? "#6a8fb8" : "#3f8fd0"; bot = season === "winter" ? "#c9d8e6" : "#a9dcf2"; }
      skyTop.setAttribute("stop-color", top); skyBottom.setAttribute("stop-color", bot);
      const night = clamp(-elev / 0.6, 0, 1);
      stars.setAttribute("opacity", night.toFixed(2));

      const peakY = season === "winter" ? 200 : 290;
      if (isDay) {
        const px = 60 + 880 * (h - cfg.rise) / dayLen;
        sun.setAttribute("transform", `translate(${px.toFixed(1)} ${(420 - peakY * e).toFixed(1)})`);
        sun.setAttribute("opacity", "1");
      } else sun.setAttribute("opacity", "0");
      const nightLen = 24 - dayLen;
      const nh = ((h - cfg.set) + 24) % 24;
      const ne = Math.sin(Math.PI * nh / nightLen);
      moon.setAttribute("transform", `translate(${(60 + 880 * nh / nightLen).toFixed(1)} ${(380 - 290 * ne).toFixed(1)})`);
      moon.setAttribute("opacity", isDay ? "0" : (0.4 + 0.6 * night).toFixed(2));

      // panels, house, battery, car
      sheen.setAttribute("opacity", (solar / 4.3 * 0.22).toFixed(3));
      const lit = night > 0.3 && home > 0.4;
      wins.forEach((w, k) => w.style.fill = lit && (k < 2 || home > 1.2) ? "#ffd98a" : (night > 0.3 ? "#26303d" : "#8fb3cf"));
      const fillH = 46 * soc;
      battFill.setAttribute("y", (418 + 46 - fillH).toFixed(1));
      battFill.setAttribute("height", fillH.toFixed(1));
      battFill.setAttribute("fill", soc < 0.2 ? "#e0a03a" : "#8cb421");
      battPct.textContent = Math.round(soc * 100) + "%";
      sigenLed.setAttribute("fill", batt > 0.05 ? "#a6d12b" : batt < -0.05 ? "#ffb347" : "#59646f");
      chargerLed.setAttribute("fill", ev > 0 ? "#4cc3d9" : "#59646f");
      carSoc.setAttribute("width", (44 * d.evSoc[i]).toFixed(1));

      // flows
      const move = (key, power, dir) => {
        const el = flows[key];
        const on = Math.abs(power) > 0.04;
        el.style.opacity = on ? clamp(0.35 + Math.abs(power) / 5, 0.35, 1).toFixed(2) : "0";
        el.style.strokeWidth = (3 + Math.min(Math.abs(power), 7) * 0.8).toFixed(1);
        if (on && !reduceMotion) { offsets[key] -= dir * (14 + Math.abs(power) * 16) * dt; el.style.strokeDashoffset = offsets[key].toFixed(1); }
      };
      move("solar", solar, 1);
      move("home", home, 1);
      move("ev", ev, 1);
      move("grid", grid, grid < 0 ? 1 : -1);

      // read-out
      const setBar = (k, frac) => bars[k].style.width = (clamp(frac, 0, 1) * 100).toFixed(1) + "%";
      setBar("solar", solar / 5); vals.solar.textContent = kw(solar);
      setBar("home", home / 5); vals.home.textContent = kw(home);
      setBar("batt", soc);
      vals.batt.textContent = `${Math.round(soc * 100)}% ${batt > 0.05 ? "▲" : batt < -0.05 ? "▼" : ""}`.trim();
      setBar("ev", ev / 7); vals.ev.textContent = kw(ev);
      setBar("grid", Math.abs(grid) / 7);
      vals.grid.textContent = Math.abs(grid) < 0.05 ? "0.0 kW" : (grid > 0 ? "▼ " : "▲ ") + kw(grid);
      gridMeter.classList.toggle("is-export", grid < -0.05);
      flows.grid.classList.toggle("is-export", grid < -0.05);
      gridMeter.title = grid < -0.05 ? "Exporting to the grid" : grid > 0.05 ? "Importing from the grid" : "";
      totGen.textContent = d.gen[i].toFixed(1);
      totImport.textContent = d.imp[i].toFixed(1);
      totExport.textContent = d.exp[i].toFixed(1);

      const t = fmt(minute);
      clockOut.textContent = t; sceneClock.textContent = t;
      sceneSeason.textContent = season === "summer" ? "Summer" : "Winter";
      slider.value = Math.floor(minute);
      slider.setAttribute("aria-valuetext", t);
      const html = storyFor(h, i, d);
      if (story.dataset.html !== html) { story.innerHTML = html; story.dataset.html = html; }
    }

    // animation loop: keeps flows moving even when paused
    let visible = false;
    const frame = (t) => {
      const dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 0;
      lastT = t;
      if (playing) minute = (minute + dt * 55) % 1440;
      render(dt);
      if (visible) requestAnimationFrame(frame); else lastT = 0;
    };
    const setPlaying = (p) => {
      playing = p;
      playBtn.setAttribute("aria-pressed", String(p));
      playBtn.setAttribute("aria-label", p ? "Pause the day" : "Play the day");
    };

    slider.addEventListener("input", () => { minute = +slider.value; setPlaying(false); render(0); });
    playBtn.addEventListener("click", () => setPlaying(!playing));
    $$(".seg button").forEach((b) => b.addEventListener("click", () => {
      season = b.dataset.season;
      $$(".seg button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      render(0);
    }));

    const stage = $(".day-stage");
    new IntersectionObserver(([en]) => {
      const was = visible;
      visible = en.isIntersecting;
      if (visible && !was) {
        if (!autoStarted && !reduceMotion) { autoStarted = true; minute = 4 * 60 + 30; setPlaying(true); }
        requestAnimationFrame(frame);
      }
    }, { threshold: 0.25 }).observe(stage);
    render(0);
  })();

  /* ---------------- tilt cards ---------------- */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------------- AIKO compare slider ---------------- */
  (function compare() {
    const box = $("#compare");
    const range = $(".cmp-range", box);
    const build = (el, n) => { el.innerHTML = "<i></i>".repeat(n); };
    build($(".cells-conv", box), 60);
    build($(".cells-abc", box), 60);
    const set = (v) => box.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    // a gentle hint the first time it scrolls into view
    if (!reduceMotion) {
      new IntersectionObserver(([en], obs) => {
        if (!en.isIntersecting) return; obs.disconnect();
        const t0 = performance.now();
        const anim = (t) => {
          const p = (t - t0) / 1800;
          if (p >= 1 || range.dataset.touched) return;
          const v = 50 + Math.sin(p * Math.PI * 2) * 22;
          range.value = v; set(v);
          requestAnimationFrame(anim);
        };
        setTimeout(() => requestAnimationFrame(anim), 500);
      }, { threshold: 0.5 }).observe(box);
    }
    range.addEventListener("pointerdown", () => { range.dataset.touched = "1"; });
    range.addEventListener("keydown", () => { range.dataset.touched = "1"; });
  })();

  /* ---------------- battery stacker ---------------- */
  (function stacker() {
    // Sigen Battery 10.0, per Sigenergy datasheet: 9.04 kWh total, 8.76 kWh usable
    const MOD = 9.04, USABLE = 8.76, MIN = 1, MAX = 6;
    const TYPICAL_DAY_KWH = 2700 / 365, MILES_PER_KWH = 3.3;
    let count = 2;
    const mods = $("#stackMods"), minus = $("#stackMinus"), plus = $("#stackPlus");
    const kwh = $("#stackKwh"), usable = $("#stackUsable"), cnt = $("#stackCount"), days = $("#stackDays"), miles = $("#stackMiles");
    const addMod = (animate = true) => {
      const m = document.createElement("div");
      m.className = "stack-mod";
      if (!animate) m.style.animation = "none";
      mods.appendChild(m);
    };
    const update = () => {
      kwh.textContent = (count * MOD).toFixed(1);
      const total = count * USABLE;
      usable.textContent = total.toFixed(1);
      cnt.textContent = count;
      const d = total / TYPICAL_DAY_KWH;
      days.textContent = `${d.toFixed(1)} days`;
      miles.textContent = `${Math.round(total * MILES_PER_KWH / 5) * 5} miles`;
      minus.disabled = count <= MIN;
      plus.disabled = count >= MAX;
    };
    // Make the drawn stack match `count`, however fast the buttons are clicked.
    const live = () => $$(".stack-mod:not(.is-leaving)", mods);
    const sync = (animate) => {
      let have = live();
      if (have.length < count) {
        // finish any removal still animating, so new modules land on top of the stack
        $$(".stack-mod.is-leaving", mods).forEach((m) => m.remove());
        for (let i = have.length; i < count; i++) addMod(animate);
      }
      have = live();
      for (let i = have.length - 1; i >= count; i--) {
        const m = have[i];
        if (!animate) { m.remove(); continue; }
        m.classList.add("is-leaving");
        const gone = () => m.remove();
        m.addEventListener("animationend", gone, { once: true });
        setTimeout(gone, 500);  // in case animationend never fires
      }
    };
    for (let i = 0; i < count; i++) addMod(false);
    update();
    plus.addEventListener("click", () => { if (count >= MAX) return; count++; sync(!reduceMotion); update(); });
    minus.addEventListener("click", () => { if (count <= MIN) return; count--; sync(!reduceMotion); update(); });
  })();

  /* ---------------- process line ---------------- */
  (function processLine() {
    const steps = $("#steps");
    const items = $$(".step", steps);
    const update = () => {
      const r = steps.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.6), 0, 1);
      steps.style.setProperty("--progress", p.toFixed(3));
      items.forEach((el, i) => el.classList.toggle("is-lit", p >= (i / items.length) + 0.02 || (p > 0 && i === 0)));
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  })();

  /* ---------------- reviews ---------------- */
  (function reviews() {
    const list = window.HALO_REVIEWS || [];
    const half = Math.ceil(list.length / 2);
    const initials = (n) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
    const card = (r, dup) => {
      const f = document.createElement("figure");
      f.className = "review" + (dup ? " is-dup" : "");
      if (dup) f.setAttribute("aria-hidden", "true");
      const q = document.createElement("blockquote");
      q.textContent = r.text;
      const c = document.createElement("figcaption");
      const a = document.createElement("span");
      a.className = "avatar"; a.setAttribute("aria-hidden", "true"); a.textContent = initials(r.name);
      c.append(a, document.createTextNode(r.name));
      f.append(q, c);
      return f;
    };
    const fill = (el, items, dur) => {
      items.forEach((r) => el.appendChild(card(r, false)));
      items.forEach((r) => el.appendChild(card(r, true)));   // duplicate set for a seamless loop
      el.style.setProperty("--dur", dur + "s");
    };
    fill($("#reviewsA"), list.slice(0, half), half * 16);
    fill($("#reviewsB"), list.slice(half), (list.length - half) * 18);

    const section = $("#reviews"), btn = $("#marqueePause");
    if (reduceMotion) { btn.hidden = true; return; }
    btn.addEventListener("click", () => {
      const paused = section.classList.toggle("is-paused");
      btn.setAttribute("aria-pressed", String(paused));
      btn.textContent = paused ? "Play reviews" : "Pause reviews";
    });
  })();

  /* ---------------- quote form ---------------- */
  (function quoteForm() {
    const form = $("#qform");
    const steps = $$(".q-step", form);
    const back = $("#qBack"), next = $("#qNext"), submit = $("#qSubmit");
    const bar = $("#qBar"), label = $("#qStepLabel"), done = $(".q-done", form);
    let cur = 0;

    const show = (i) => {
      cur = i;
      steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
      back.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      submit.hidden = i !== steps.length - 1;
      bar.style.width = ((i + 1) / steps.length * 100) + "%";
      label.textContent = `Step ${i + 1} of ${steps.length}`;
    };

    const err = (name, on) => {
      const p = $(`[data-error-for="${name}"]`, form);
      if (p) p.hidden = !on;
      const input = form.elements[name];
      if (input && input.setAttribute) { input.setAttribute("aria-invalid", on ? "true" : "false"); if (p) { p.id = p.id || `err-${name}`; input.setAttribute("aria-describedby", p.id); } }
      return !on;
    };

    const validate = (i) => {
      const fd = new FormData(form);
      let ok = true, first = null;
      const check = (name, valid) => { const good = err(name, !valid); if (!good && !first) first = name; ok = ok && good; };
      if (i === 0) check("interest", fd.getAll("interest").length > 0);
      if (i === 1) {
        check("postcode", /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test((fd.get("postcode") || "").trim()));
        check("property", !!fd.get("property"));
      }
      if (i === 2) {
        check("name", (fd.get("name") || "").trim().length > 1);
        check("phone", (fd.get("phone") || "").replace(/[^\d+]/g, "").length >= 10);
        check("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((fd.get("email") || "").trim()));
        check("consent", fd.get("consent") === "on");
      }
      if (first) {
        const el = form.elements[first];
        (el && el.focus ? el : (el && el[0])) && (el.focus ? el.focus() : el[0].focus());
      }
      return ok;
    };

    next.addEventListener("click", () => { if (validate(cur)) { show(cur + 1); steps[cur].querySelector("input, select, textarea")?.focus({ preventScroll: true }); } });
    back.addEventListener("click", () => show(cur - 1));
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < steps.length - 1) { e.preventDefault(); next.click(); }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate(cur)) return;
      // TODO: connect to Halo's enquiry handling (email, CRM or form service).
      // Until then nothing is sent; the thank-you panel says so.
      const fd = new FormData(form);
      $("#qName").textContent = (fd.get("name") || "there").toString().trim().split(/\s+/)[0];
      steps.forEach((s) => s.classList.remove("is-active"));
      back.hidden = next.hidden = submit.hidden = true;
      label.hidden = true;
      bar.style.width = "100%";
      done.hidden = false;
      done.focus();
    });

    // "See current offers" buttons pre-select the offers option
    $$('[data-interest="offers"]').forEach((a) => a.addEventListener("click", () => {
      const box = form.querySelector('input[value="Current offers"]');
      if (box) box.checked = true;
    }));
  })();

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
