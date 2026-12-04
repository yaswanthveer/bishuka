(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Preloader (home page only, once per browser tab; add ?intro to the address to replay it)
  const root = document.documentElement;
  const pre = $(".pre");
  if (pre && root.classList.contains("preloading")) {
    const timers = [], at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const others = $$("body > :not(.pre):not(script)");
    const count = $(".pre-count", pre), eye = $(".pre-eye", pre), art = $(".pre-art", pre), night = $(".pre-night", pre), word = $(".pre-word", pre);
    let done = false, s = 1, x = 0, y = 0;
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
    others.forEach((el) => (el.inert = true));
    // The tiger always covers the whole screen, kept centred on the eye (art units: 893 x 1007)
    const layout = () => {
      const w = pre.clientWidth, h = pre.clientHeight;
      s = Math.max(w / 893, h / 1007);
      const place = (screen, size, focus) => Math.min(0, Math.max(screen - size, screen / 2 - focus * s));
      x = place(w, 893 * s, 412); y = place(h, 1007 * s, 508);
      Object.assign(art.style, { width: `${893 * s}px`, height: `${1007 * s}px`, left: `${x}px`, top: `${y}px` });
    };
    layout();
    addEventListener("resize", layout);
    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      removeEventListener("resize", layout);
      others.forEach((el) => (el.inert = false));
      root.classList.remove("preloading", "pre-landing");
      root.classList.add("pre-done");
      pre.remove();
      dispatchEvent(new Event("intro:end"));
    };
    const soft = "cubic-bezier(.22,1,.36,1)", glide = "cubic-bezier(.76,0,.24,1)";
    const move = (el, frames, duration, easing = soft) => el.animate(frames, { duration, easing, fill: "forwards" });
    const showEye = () => {
      move(eye, [{ opacity: 0 }, { opacity: 1 }], 500, "ease-out");
      at(520, () => (count.style.visibility = "hidden"));
      art.style.transformOrigin = `${412 * s}px ${508 * s}px`;
      move(art, [{ transform: "scale(1.08)" }, { transform: "scale(1)" }], 1500);
    };
    const blink = () => $$(".lid", pre).forEach((lid) => {
      const open = `translateY(${lid.classList.contains("top") ? -340 : 340}px)`, shut = "translateY(0px)";
      lid.animate([{ transform: open, easing: "cubic-bezier(.5,0,.75,0)" }, { transform: shut, offset: 0.38 }, { transform: shut, offset: 0.5, easing: soft }, { transform: open }], { duration: 760 });
    });
    // fly into the pupil: it travels to the middle of the screen and grows until everything is black
    const dive = () => {
      const px = (350 - 3) * s, py = (470 - 3) * s, w = pre.clientWidth, h = pre.clientHeight;
      const k = Math.max(8, Math.hypot(w, h) / 2 / (48 * s));
      art.getAnimations().forEach((a) => a.cancel());
      art.style.transformOrigin = `${px}px ${py}px`;
      move(art, [{ transform: "translate(0px,0px) scale(1)" }, { transform: `translate(${w / 2 - x - px}px,${h / 2 - y - py}px) scale(${k})` }], 1200, "cubic-bezier(.7,0,.8,.35)");
      at(850, () => move(night, [{ opacity: 0 }, { opacity: 1 }], 350, "linear"));
    };
    // BISHUKA comes through at exactly the size it has on the home page, in the middle of the screen
    let middle = "";
    const showWord = () => {
      const to = $("header>.wordmark img").getBoundingClientRect(), w = pre.clientWidth, h = pre.clientHeight;
      Object.assign(word.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px` });
      const at0 = (n) => `translate(${w / 2 - (to.left + to.width / 2)}px,${h / 2 - (to.top + to.height / 2)}px) scale(${n})`;
      middle = at0(1);
      pre.classList.add("s-end");
      move(word, [{ opacity: 0, transform: at0(0.86) }, { opacity: 1, transform: middle }], 900);
    };
    const land = () => {
      $(".pre-eye", pre).style.display = "none";
      move(night, [{ transform: "translateY(0%)" }, { transform: "translateY(101%)" }], 1250, glide);
      move(word, [{ opacity: 1, transform: middle }, { opacity: 1, transform: "translate(0px,0px) scale(1)" }], 1250, glide);
      at(1270, () => {
        root.classList.add("pre-landing");
        dispatchEvent(new Event("intro:end")); // the page starts sliding in as BISHUKA settles
        move(pre, [{ opacity: 1 }, { opacity: 0 }], 450, "ease");
        at(470, finish);
      });
    };
    const play = () => {
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / 1800));
        count.textContent = `${Math.round(100 * (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2))}%`;
        if (p < 1 && !done) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      at(1850, showEye);
      at(3250, blink);
      at(4250, dive);
      at(5450, showWord);
      at(6850, land);
    };
    $(".pre-skip", pre).addEventListener("click", finish);
    addEventListener("keydown", (e) => { if (e.key === "Escape") finish(); });
    ["wheel", "touchmove"].forEach((n) => pre.addEventListener(n, (e) => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
    // decode the tiger before starting so nothing stutters, without ever waiting long for it
    let started = false;
    const start = () => { if (!started && !done) { started = true; play(); } };
    $(".pre-art img", pre).decode().then(start, start);
    at(2500, start);
  }

  // Menu
  const menu = $("#menu");
  let opener = null;
  const setMenu = (open) => {
    menu.hidden = !open;
    document.body.classList.toggle("locked", open);
    $$(".menubtn").forEach((b) => b.setAttribute("aria-expanded", open));
    $$("body > :not(#menu):not(script)").forEach((el) => (el.inert = open));
    if (open) $(".menuclose").focus();
    else if (opener) opener.focus();
  };
  $$(".menubtn").forEach((b) => b.addEventListener("click", () => { opener = b; setMenu(true); }));
  $(".menuclose").addEventListener("click", () => setMenu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

  // Statement: words darken as you scroll
  const statement = $("[data-words]");
  let words = [];
  if (statement && !calm) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
    words = $$("span", statement);
  }
  function onScroll() {
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const lit = Math.max(4, Math.round(p * words.length));
      words.forEach((w, i) => w.classList.toggle("lit", i < lit));
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();


  // Scroll effects (skipped when the visitor prefers reduced motion)
  const html = document.documentElement;
  const nav = $(".navrow.top");
  let lastY = scrollY, pending = [], tracked = [];
  if (!calm) {
    html.classList.add("js");
    // headings rise from behind a mask
    $$(".title, .case h1, .case .sub, .bookhead h2, .collage .headline h2").forEach((h) => {
      h.innerHTML = `<span class="mask"><span>${h.innerHTML}</span></span>`;
      pending.push(h);
    });
    $$(".hero h1>span").forEach((line, i) => {
      line.innerHTML = `<span style="--delay:${i * 0.12}s">${line.innerHTML}</span>`;
      line.classList.add("mask");
      const show = () => requestAnimationFrame(() => requestAnimationFrame(() => line.classList.add("in")));
      if (html.classList.contains("preloading")) addEventListener("intro:end", show, { once: true });
      else show();
    });
    $$(".card .media, .studio, .mosaic>div, .detail .shots>div, .visuals figure>img, .visuals .stage, .visuals .grid>img, .coverstage, .stage.typo").forEach((el) => {
      if (el.closest(".wipe")) return;
      el.classList.add("wipe"); pending.push(el);
    });
    $$(".featured .card, .stats>div, .steps li, .cols li, .roles li, .wall li, .cta, .info>div").forEach((el) => {
      el.style.setProperty("--delay", `${([...el.parentElement.children].indexOf(el) % 4) * 0.08}s`);
      if (!el.classList.contains("cta")) el.classList.add("reveal");
    });
    $$(".principles").forEach((ul) => { [...ul.children].forEach((li, i) => li.style.setProperty("--delay", `${i * 0.08}s`)); pending.push(ul); });
    pending.push(...$$(".reveal"));
    tracked = $$(".b-img, .wordmark.big, .studio");
  }
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const services = calm ? [] : $$(".ev");
  function effects() {
    if (html.classList.contains("preloading")) return;
    // "Evolve with": each service reveals as it arrives and fades as it leaves the title line
    services.forEach((ev) => {
      const box = ev.firstElementChild, r = box.getBoundingClientRect(), h = innerHeight;
      ev.classList.toggle("show", r.top < h * 0.9);
      const line = parseFloat(getComputedStyle(box).top) || 0;
      box.style.setProperty("--o", line ? 1 - clamp((line - r.top) / (line * 0.75)) * 0.85 : 1);
    });
    const y = scrollY, h = innerHeight;
    if (nav) {
      const top = $("header>.wordmark").offsetHeight;
      nav.classList.toggle("stuck", y > top + 20);
      if (y <= top + nav.offsetHeight) nav.classList.remove("away");
      else if (y > lastY + 3) nav.classList.add("away");
      else if (y < lastY - 3) nav.classList.remove("away");
    }
    lastY = y;
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > h * 0.92 || (!r.width && !r.height)) return true;
      el.classList.add("in"); return false;
    });
    tracked.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      if (el.classList.contains("studio")) el.style.setProperty("--par", `${((r.top + r.height / 2 - h / 2) / h) * -7}%`);
      else if (el.classList.contains("wordmark")) el.style.setProperty("--e", clamp((h - r.top) / Math.min(r.height, h * 0.6)));
      else el.style.setProperty("--e", clamp((h - r.top) / (h * 0.55)));
    });
  }
  addEventListener("scroll", effects, { passive: true });
  addEventListener("resize", effects);
  addEventListener("load", effects);
  addEventListener("intro:end", effects);
  requestAnimationFrame(effects);
  // Anything still hidden at the very end of the page is shown
  addEventListener("scroll", () => { if (innerHeight + scrollY >= document.body.scrollHeight - 4) { pending.forEach((el) => el.classList.add("in")); pending = []; } }, { passive: true });

  // Smooth, weighted scrolling for mouse wheels and trackpads
  const fine = matchMedia("(pointer:fine)").matches;
  if (fine && !calm) {
    let target = scrollY, current = scrollY, running = false, before = 0;
    const frame = (t) => {
      if (!running) return;
      const k = 1 - Math.pow(1 - 0.11, Math.min(4, (t - before) / 16.7 || 1)); before = t;
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.5) { current = target; running = false; }
      scrollTo({ top: current, behavior: "instant" });
      if (running) requestAnimationFrame(frame);
    };
    const scrollsInside = (el, dy) => {
      for (; el && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
          if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
        }
      }
      return false;
    };
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || !menu.hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      if (!running) target = current = scrollY;
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      target = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, target + dy));
      if (!running) { running = true; before = performance.now(); requestAnimationFrame(frame); }
    }, { passive: false });
    ["keydown", "pointerdown", "touchstart"].forEach((n) => addEventListener(n, () => (running = false), { passive: true }));

    // Dot that trails the pointer
    const dot = document.body.appendChild(Object.assign(document.createElement("div"), { className: "dot" }));
    dot.setAttribute("aria-hidden", "true");
    let mx = 0, my = 0, x = 0, y = 0, moving = false;
    const follow = () => {
      x += (mx - x) * 0.16; y += (my - y) * 0.16; dot.style.translate = `${x}px ${y}px`;
      moving = Math.abs(mx - x) + Math.abs(my - y) > 0.3; if (moving) requestAnimationFrame(follow);
    };
    addEventListener("pointermove", (e) => {
      mx = e.clientX + 18; my = e.clientY + 18;
      dot.classList.add("on"); dot.classList.toggle("big", !!e.target.closest("a,button,.track,.person"));
      if (!moving) { moving = true; requestAnimationFrame(follow); }
    });
    document.addEventListener("pointerleave", () => dot.classList.remove("on"));
  }

  // Strategy call calendar: collects a preferred date and time
  $$("[data-cal]").forEach((cal) => {
    const slots = JSON.parse(cal.dataset.slots), days = $("[data-days]", cal), list = $("[data-slot-list]", cal), form = $(".confirm", cal);
    const tz = $("[data-tz-pick]", cal), mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zones = Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : [mine];
    [...new Set([mine, ...zones])].forEach((z) => tz.add(new Option(z.replace("Asia/Calcutta", "Asia/Kolkata"), z.replace("Asia/Calcutta", "Asia/Kolkata"), false, z === mine)));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let picked = new Date(today); picked.setDate(today.getDate() + 1);
    let view = new Date(picked.getFullYear(), picked.getMonth(), 1), h24 = true, time = "";
    const fmt = (d, o) => d.toLocaleDateString("en-GB", o);
    const show = (t) => { if (h24) return t; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`; };
    const choose = (t) => {
      time = t; form.hidden = !t; list.hidden = !!t;
      if (!t) return;
      const date = fmt(picked, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      $("[data-chosen]", form).textContent = `${date}, ${show(t)}`;
      form.elements["Preferred date"].value = date; form.elements["Preferred time"].value = show(t); form.elements["Time zone"].value = tz.value;
      $(".status", form).textContent = "";
    };
    const draw = () => {
      $("[data-month]", cal).textContent = fmt(view, { month: "long" });
      $("[data-year]", cal).textContent = view.getFullYear();
      $("[data-prev-month]", cal).disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      $("[data-next-month]", cal).disabled = view >= new Date(today.getFullYear(), today.getMonth() + 6, 1);
      days.replaceChildren(...Array.from({ length: view.getDay() }, () => document.createElement("span")));
      const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= n; i++) {
        const d = new Date(view.getFullYear(), view.getMonth(), i), b = document.createElement("button");
        b.type = "button"; b.textContent = i; b.disabled = d <= today;
        if (+d === +today) b.className = "today";
        b.setAttribute("aria-label", fmt(d, { day: "numeric", month: "long" }));
        b.setAttribute("aria-pressed", +d === +picked);
        b.onclick = () => { picked = d; choose(""); draw(); days.querySelector('[aria-pressed="true"]').focus(); };
        days.append(b);
      }
      $("[data-dayname]", cal).innerHTML = `<b>${fmt(picked, { weekday: "short" })}</b> <span>${picked.getDate()} ${fmt(picked, { month: "short" })}</span>`;
      list.replaceChildren(...slots.map((t) => Object.assign(document.createElement("button"), { type: "button", textContent: show(t), onclick: () => { choose(t); $("input:not([type=hidden])", form).focus(); } })));
    };
    $("[data-prev-month]", cal).onclick = () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); draw(); };
    $("[data-next-month]", cal).onclick = () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); draw(); };
    $$("[data-h]", cal).forEach((b) => (b.onclick = () => { h24 = b.dataset.h === "24"; $$("[data-h]", cal).forEach((o) => o.setAttribute("aria-pressed", o === b)); draw(); if (time) choose(time); }));
    $("[data-back]", form).onclick = () => choose("");
    tz.onchange = () => { if (time) choose(time); };
    draw();
  });

  // Sliders: arrows, keyboard and mouse drag
  $$("[data-slider]").forEach((s) => {
    const track = $(".track", s), prev = $("[data-prev]", s), next = $("[data-next]", s);
    const step = () => track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    const update = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    const go = (d) => track.scrollBy({ left: d * step(), behavior: calm ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    let x = null, from = 0;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; from = track.scrollLeft; track.setPointerCapture(e.pointerId); track.classList.add("dragging");
    });
    track.addEventListener("pointermove", (e) => { if (x !== null) track.scrollLeft = from - (e.clientX - x); });
    const end = (e) => {
      if (x === null) return;
      const moved = e.clientX - x; x = null; track.classList.remove("dragging");
      if (Math.abs(moved) > 40) {
        const w = step(), i = from / w - Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / w));
        track.scrollTo({ left: Math.round(i) * w, behavior: calm ? "auto" : "smooth" });
      }
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    addEventListener("resize", update);
    update();
  });

  // Works filters and list view
  const works = $("[data-works]");
  if (works) {
    const list = $("[data-works-list]"), panels = $$(".band", list);
    // keep the folder tabs in order for whichever projects are showing
    const restack = (shown) => {
      const n = shown.length, r = n % 3, top = Math.min(2, n - 1);
      let before = 0;
      shown.forEach((el, i) => {
        const at = n < 3 ? i : r && i >= n - r ? 3 - r + (i - (n - r)) : i % 3;
        el.style.setProperty("--n", at); el.style.setProperty("--m", top); el.style.setProperty("--p", i ? top - before : 0);
        before = at;
      });
    };
    $$("[data-filter]", works).forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.filter;
      $$("[data-filter]", works).forEach((o) => o.setAttribute("aria-pressed", o === b));
      panels.forEach((c) => (c.hidden = f !== "all" && !c.dataset.cats.split(" ").includes(f)));
      const shown = panels.filter((c) => !c.hidden);
      restack(shown);
      $("[data-count-out]", works).textContent = `${shown.length} project${shown.length === 1 ? "" : "s"} shown`;
      dispatchEvent(new Event("scroll"));
    }));
    const view = $("[data-view]", works);
    view.addEventListener("click", () => {
      const on = list.classList.toggle("list");
      view.setAttribute("aria-pressed", on);
      dispatchEvent(new Event("scroll"));
    });
  }

  // Team collage: each invitation card takes turns naming who we'd love to meet
  if (!calm) $$(".chip").forEach((chip, i) => {
    const roles = $$("i", chip);
    let n = 0;
    setTimeout(() => setInterval(() => {
      roles[n].classList.remove("on");
      n = (n + 1) % roles.length;
      roles[n].classList.add("on");
    }, 2800), i * 900);
  });

  // Team collage: drag the portraits on wide screens
  $$(".person").forEach((p) => {
    let start = null, dx = 0, dy = 0;
    p.addEventListener("pointerdown", (e) => {
      if (!matchMedia("(min-width:1000px)").matches) return;
      e.preventDefault(); start = [e.clientX - dx, e.clientY - dy]; p.setPointerCapture(e.pointerId); p.style.zIndex = 5;
    });
    p.addEventListener("pointermove", (e) => {
      if (!start) return;
      dx = e.clientX - start[0]; dy = e.clientY - start[1]; p.style.transform = `translate(${dx}px,${dy}px)`;
    });
    const stop = () => { start = null; p.style.zIndex = ""; };
    p.addEventListener("pointerup", stop);
    p.addEventListener("pointercancel", stop);
  });

  // Count up the numbers once
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const final = e.target.dataset.count, n = parseInt(final.replace(/,/g, ""), 10), suffix = final.replace(/[\d,]/g, "");
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1100);
        e.target.textContent = p === 1 ? final : Math.round(n * (1 - (1 - p) ** 3)).toLocaleString("en-US") + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => io.observe(el));
  }

  // Forms: there is no server, so each form prepares an email in the visitor's own mail app
  $$("form[data-mail]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const lines = [...new FormData(form)].filter(([, v]) => String(v).trim()).map(([k, v]) => `${k}: ${v}`);
    location.href = `mailto:${BSK.email}?subject=${encodeURIComponent("BISHUKA: " + form.dataset.mail)}&body=${encodeURIComponent(lines.join("\n"))}`;
    const status = $(".status", form);
    if (status) status.textContent = `Your email app should open with the message ready. Press send there. If nothing opens, write to ${BSK.email}.`;
  }));

  // Prefill from links
  const service = new URLSearchParams(location.search).get("service");
  if (service && $("#f-need")) $("#f-need").value = service;
  $$("[data-role]").forEach((a) => a.addEventListener("click", () => { $("#c-disc").value = a.dataset.role; }));

  // Local time, when a city is configured
  $$("time[data-tz]").forEach((t) => {
    const show = () => (t.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: t.dataset.tz, hour: "2-digit", minute: "2-digit" }).format(new Date()));
    show(); setInterval(show, 30000);
  });
})();
