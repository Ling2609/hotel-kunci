/* The animation player. moviePlayer(box, [room ids]) plays the scenes from scenes.js with voice, captions and controls. */
const VOICE = { tts: null }; /* app.js fills this in where Claude's voice is available */
let movieStop = null, readStop = null;
{
const NS = "http://www.w3.org/2000/svg", COL = { p: "#b3124a", t: "#007f86", w: "#ffffff", y: "#ffd12e", d: "#3d0a2a" }, ON = { p: "#fff", t: "#fff", w: "#2b0a1e", y: "#2b0a1e", d: "#fff" };
const wide = s => [...s].reduce((a, c) => a + (c > "\u2e7f" ? 1 : /[A-Z@]/.test(c) ? .68 : /[ilj.,'()|:;! ]/.test(c) ? .31 : .56), 0);
/* "a | b | c" makes columns: cols says where each one starts */
const lines = (t, z, x = 0, cols) => { if (cols && String(t).includes("|")) return String(t).split("|").map((c, i) => `<tspan x="${+x + cols[i]}" y="${(z * .35).toFixed(1)}">${esc(c.trim())}</tspan>`).join(""); const L = tr(String(t)).split("\n"); return L.map((l, i) => `<tspan x="${x}" y="${((i - (L.length - 1) / 2) * z * 1.25 + z * .35).toFixed(1)}">${esc(l).replace(/ {2}/g, "\u00a0 ")}</tspan>`).join(""); };
const text = (t, z, c, x = 0, anchor = "middle", cols) => `<text class="tx" data-z="${z}" data-x="${x}" data-cols="${cols || ""}" font-size="${z}" text-anchor="${anchor}" fill="${c}">${lines(t, z, x, cols)}</text>`;
const rect = (w, h, c, r = 10, x = -w / 2, y = -h / 2) => `<rect class="m" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${COL[c]}" stroke="#3d0a2a" stroke-width="3"/>`;
const DRAW = {
  box: a => { const L = a.t.split("\n"), w = a.w || Math.max(...L.map(wide)) * 23 + 32; return rect(w, L.length * 28 + 18, a.c) + text(a.t, 23, ON[a.c]); },
  txt: a => text(a.t, a.z, COL[a.c]),
  num: a => rect(170, 100, a.c, 14) + text(a.t, 56, ON[a.c]),
  stamp: a => { const w = Math.max(wide(a.t), 6) * 28 + 40; return `<g transform="rotate(-4)">${rect(w, 52, a.c, 6)}${text(a.t, 27, ON[a.c])}</g>`; },
  circ: a => `<circle class="m" r="24" fill="#fff" stroke="#3d0a2a" stroke-width="4"/>` + text(a.t, 30, COL.d),
  bar: a => `<rect class="m" y="-11" width="${a.w}" height="22" rx="5" fill="${COL[a.c]}"/>` + text(a.t, 22, COL.d, -20),
  cell: a => rect(172, 82, a.c, 4) + text(a.t, 22, ON[a.c]),
  rh: a => { const L = a.t.split("\n").map(tr), m = Math.max(...L.map(wide)), z = Math.min(32, 520 / m), w = m * z + 70; return rect(w, L.length * 54 + 36, "w", 16) + `<text class="tx zhs" font-size="${z}" text-anchor="middle" fill="#b3124a">${L.map((l, i) => `<tspan x="0" y="${(i - (L.length - 1) / 2) * 54 + 11}">${esc(l)}</tspan>`).join("")}</text>`; },
  tab: a => `<rect x="${-a.w / 2}" y="0" width="${a.w}" height="${36 + a.rows.length * 35}" fill="#fff" stroke="#3d0a2a" stroke-width="3"/><rect x="${-a.w / 2}" y="0" width="${a.w}" height="36" fill="${COL[a.c]}"/><g transform="translate(0 18)">${a.t.includes("|") ? text(a.t, 22, "#fff", -a.w / 2 + 14, "start", a.cols) : text(a.t, 22, "#fff")}</g>` + a.rows.map((r, i) => `<g data-id="${a.id}:${i}"><g transform="translate(0 ${53.5 + i * 35})"><rect class="m" x="${-a.w / 2 + 2}" y="-16.5" width="${a.w - 4}" height="33" fill="#fff"/>${text(r, 21, "#2b0a1e", -a.w / 2 + 14, "start", a.cols)}</g></g>`).join(""),
  line: a => { const L = Math.atan2(a.d - a.b, a.c2 - a.a) * 180 / Math.PI; return `<path class="${a.dash ? "" : "ln"}" pathLength="1" d="M${a.a} ${a.b}L${a.c2} ${a.d}" stroke="${COL[a.c]}" stroke-width="5" fill="none" ${a.dash ? 'stroke-dasharray=".04 .03"' : ""}/>${a.arr ? `<path d="M2 0l-17-11v22z" fill="${COL[a.c]}" transform="translate(${a.c2} ${a.d}) rotate(${L})"/>` : ""}`; },
  key: a => `<circle cx="-24" r="15" fill="#ffd12e" stroke="#3d0a2a" stroke-width="4"/><circle cx="-24" r="5" fill="#3d0a2a"/><path d="M-9 0h40M20 0v12M30 0v12" stroke="#3d0a2a" stroke-width="7" fill="none"/>` + `<g transform="translate(4 30)">${text(a.t, 22, COL.d)}</g>`,
  coin: a => `<circle r="25" fill="#ffd12e" stroke="#3d0a2a" stroke-width="4"/>` + text(a.t, 21, COL.d),
  ghost: a => `<path d="M-34 42V-8a34 34 0 0 1 68 0v50l-11-9-11 9-12-9-12 9-11-9z" fill="#fff" stroke="#3d0a2a" stroke-width="3"/><circle cx="-11" cy="-12" r="5" fill="#3d0a2a"/><circle cx="11" cy="-12" r="5" fill="#3d0a2a"/><g transform="translate(0 14)">${text(a.t, 22, COL.p)}</g>`,
  per: a => `<path d="M-30 52q0-46 30-46t30 46z" fill="${COL[a.c]}" stroke="#3d0a2a" stroke-width="3"/><circle cy="-14" r="20" fill="#f0b98d" stroke="#3d0a2a" stroke-width="3"/><path d="M-21-16q2-22 21-22t21 22q-20-12-42 0z" fill="#3d0a2a"/><circle cx="-7" cy="-11" r="2.5" fill="#3d0a2a"/><circle cx="7" cy="-11" r="2.5" fill="#3d0a2a"/>`,
  chef: a => `<path d="M-42 82q0-62 42-62t42 62z" fill="#fff" stroke="#3d0a2a" stroke-width="3"/><circle r="26" fill="#f0b98d" stroke="#3d0a2a" stroke-width="3"/><circle cx="-9" cy="1" r="3" fill="#3d0a2a"/><circle cx="9" cy="1" r="3" fill="#3d0a2a"/><path d="M-7 11q7 7 14 0" stroke="#3d0a2a" stroke-width="3" fill="none"/><path d="M-26-14q-20-34 8-38 18-18 36 0 28 4 8 38z" fill="#fff" stroke="#3d0a2a" stroke-width="3"/><g transform="translate(0 -34)">${text(a.t, 27, COL.p)}</g>`,
  lock: a => `<path d="M-18-14v-14a18 18 0 0 1 36 0v14" fill="none" stroke="#3d0a2a" stroke-width="7"/><rect x="-29" y="-16" width="58" height="46" rx="7" fill="${COL[a.c]}" stroke="#3d0a2a" stroke-width="3"/><g transform="translate(0 7)">${text(a.t, 29, "#fff")}</g>`,
  book: () => `<path d="M0-26q-34-20-74-8v62q40-12 74 8 34-20 74-8v-62q-40-12-74 8z" fill="#fff" stroke="#3d0a2a" stroke-width="4"/><path d="M0-26v62M-58-16q24-4 44 5M-58 2q24-4 44 5M58-16q-24-4-44 5M58 2q-24-4-44 5" stroke="#3d0a2a" stroke-width="3" fill="none"/>`,
  bolt: () => `<path d="M12-52-28 8H-4l-8 44L30-12H6z" fill="#ffd12e" stroke="#3d0a2a" stroke-width="4" stroke-linejoin="round"/>`,
  fan: () => `<g fill="#007f86" stroke="#3d0a2a" stroke-width="3"><path d="M0 0Q-50-34-88-6q38 26 88 6z"/><path d="M0 0Q50 34 88 6 50-20 0 0z"/><path d="M0 0Q-34 40-6 60 20 36 0 0z"/></g><circle r="11" fill="#b3124a" stroke="#3d0a2a" stroke-width="3"/>`,
  light: () => `<path d="M-40 0-150 330h300L40 0z" fill="#fff" opacity=".7"/><path d="M-46-14h92v16q-46 18-92 0z" fill="#3d0a2a"/>`,
  wall: () => `<path d="M-14 46v-60q0-9 8-9t8 9v-14q0-9 8-9t8 9v12q0-9 8-9t8 9v14q0-8 7-8t7 8v26q0 24-24 24z" fill="#f0b98d" stroke="#3d0a2a" stroke-width="3" transform="translate(-10 0) scale(1.25)"/><g transform="translate(6 -76)">${text("Snatched!", 28, COL.p)}</g>`
};
const MEI = `<g class="chr" data-c="M" transform="translate(64 450)"><path d="M-54 0q-6-92 54-96 60 4 54 96z" fill="#f08a7c" stroke="#3d0a2a" stroke-width="3"/><path d="M-16-95 0-76l16-19z" fill="#fff"/><g class="hd"><path d="M-43-94q-8-92 43-92t43 92z" fill="#33212e"/><ellipse cy="-128" rx="31" ry="35" fill="#fbd7bb"/><path d="M-33-136q4-32 33-32t33 32q-34-18-66 0z" fill="#33212e"/><g fill="none" stroke="#33212e" stroke-width="3"><circle cx="-13" cy="-127" r="10"/><circle cx="13" cy="-127" r="10"/><path d="M-3-127h6"/></g><g class="eyes" fill="#33212e"><circle cx="-13" cy="-127" r="4"/><circle cx="13" cy="-127" r="4"/></g><ellipse class="mo" cy="-107" rx="7" ry="4" fill="#9c2b3f"/></g></g>`;
const AINA = `<g class="chr" data-c="A" transform="translate(736 450)"><path d="M-54 0q-6-88 54-92 60 4 54 92z" fill="#35417f" stroke="#3d0a2a" stroke-width="3"/><g class="hd"><path d="M-46-62q-6-122 46-122t46 122q-46 34-92 0z" fill="#a48fd6" stroke="#3d0a2a" stroke-width="3"/><ellipse cy="-126" rx="28" ry="33" fill="#c08d64"/><path d="M-30-130q2-34 30-34t30 34q-30-22-60 0z" fill="#8a73c4"/><g class="eyes" fill="#33212e"><circle cx="-11" cy="-123" r="4"/><circle cx="11" cy="-123" r="4"/></g><ellipse class="mo" cy="-105" rx="7" ry="4" fill="#7e2a34"/></g></g>`;

const norm = v => v === 1 ? { o: 1 } : v === 0 ? { o: 0 } : Array.isArray(v) ? { x: v[0], y: v[1], o: 1 } : v;
/* the look of every actor at a beat is worked out from the start, so stepping back always works */
function stateAt(M, n) {
  const st = {};
  for (const id in M.a) { const a = M.a[id]; st[id] = { x: a.k === "line" ? 0 : a.x, y: a.k === "line" ? 0 : a.y, o: 0, s: 1, r: 0, t: a.t, c: a.c }; a.rows?.forEach((t, i) => { st[id + ":" + i] = { x: 0, y: 0, o: 1, s: 1, r: 0, t, c: "w" }; }); }
  for (let i = 0; i <= n; i++) for (const id in M.b[i][3]) Object.assign(st[id], norm(M.b[i][3][id]));
  return st;
}
const ORDERK = ["light", "line", "fan"];
function paint(svg, M, n) {
  if (svg.movie !== M) {
    svg.movie = M; const ids = Object.keys(M.a).sort((a, b) => (ORDERK.includes(M.a[b].k) ? 1 : 0) - (ORDERK.includes(M.a[a].k) ? 1 : 0));
    svg.innerHTML = `<path d="M-900 392h2600v900H-900z" fill="#e58a5a"/><path d="M-900 388h2600v7H-900z" fill="#3d0a2a"/>` + ids.map(id => `<g data-id="${id}">${DRAW[M.a[id].k]({ ...M.a[id], t: tr(M.a[id].t), id })}</g>`).join("") + MEI + AINA;
    svg.dataset.fresh = 1; svg.now = {};
  }
  const st = stateAt(M, n), old = svg.now;
  for (const id in st) {
    const s = st[id], g = svg.querySelector(`[data-id="${id}"]`), row = id.includes(":"), k = row ? "row" : M.a[id].k;
    g.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(${s.o || k === "line" || row ? s.s : s.s * .7})`; g.style.opacity = s.o; g.classList.toggle("on", s.o > 0);
    if (old[id]?.t !== undefined && old[id].t !== s.t) { const t = g.querySelector(".tx"), z = +t.dataset.z; t.innerHTML = lines(s.t, z, t.dataset.x, t.dataset.cols && t.dataset.cols.split(",").map(Number)); g.classList.remove("chg"); void g.getBoundingClientRect(); g.classList.add("chg"); }
    if (k !== "txt" && k !== "line" && (old[id]?.c ?? (row ? "w" : M.a[id].c)) !== s.c) { const m = g.querySelector(".m"); if (m) { m.setAttribute("fill", COL[s.c]); const t = g.querySelector(".tx"); if (k !== "bar") t.setAttribute("fill", ON[s.c]); } }
  }
  svg.now = st;
  const who = M.b[n][0]; svg.querySelectorAll(".chr").forEach(c => c.classList.toggle("talk", (who === "Z" ? "M" : who) === c.dataset.c));
  if (svg.dataset.fresh) { void svg.getBoundingClientRect(); delete svg.dataset.fresh; }
}

const later = ms => new Promise(r => setTimeout(r, ms));
/* say one line with the browser's voice; true if it was really spoken to the end */
async function speak(line, who, rate, alive) {
  const zh = who === "Z" && isHan(line);
  if (!("speechSynthesis" in window)) return false;
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(line), vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(zh ? "zh" : "en")); let begun = false, over = false;
    const fin = ok => { if (over) return; over = true; clearInterval(iv); res(ok); };
    u.lang = zh ? "zh-CN" : "en-GB"; const v = vs.find(v => v.lang.replace("_", "-") === u.lang) || vs[0]; if (v) { u.voice = v; u.lang = v.lang; } else if (zh && speechSynthesis.getVoices().length) return res(false);
    u.rate = rate; u.pitch = who === "A" ? 1.3 : 1; u.onstart = () => { begun = true; }; u.onend = () => fin(begun); u.onerror = () => fin(false);
    const t0 = Date.now(), iv = setInterval(() => { if (!alive()) fin(false); else if (!begun && Date.now() - t0 > 2500) { speechSynthesis.cancel(); fin(false); } else if (Date.now() - t0 > 45000) fin(false); }, 200);
    speechSynthesis.speak(u);
  });
}
const quiet = () => { VOICE.tts?.stop().catch(() => {}); if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function moviePlayer(box, ids) {
  const total = ids.reduce((a, r) => a + MOVIES[r].b.length, 0), at = []; ids.forEach((r, m) => MOVIES[r].b.forEach((_, b) => at.push([m, b])));
  box.className = "player"; box.tabIndex = 0; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Animated lesson");
  box.innerHTML = `<p class="kw"></p><div class="scr"><svg viewBox="0 0 800 450" role="img" aria-label="Animation. The words are in the caption below."></svg><button class="bigp">Play the lesson</button></div><p class="cap" aria-live="off"><b></b><span></span></p><input class="sk" type="range" min="0" max="${total - 1}" value="0" aria-label="Step"><div class="row ctl"><button class="go pl">Play</button><button class="bk">Back</button><button class="nx">Next</button><label class="note">Speed <select class="sp"><option value=".8">Slow</option><option value="1" selected>Normal</option><option value="1.3">Fast</option></select></label><button class="sn" aria-pressed="true">Voice on</button><button class="fs">Full screen</button><span class="note ps"></span></div>`;
  const q = s => box.querySelector(s), svg = q("svg"); let i = 0, on = false, gen = 0, sound = true;
  const draw = () => { const [m, b] = at[i], M = MOVIES[ids[m]], B = M.b[b]; paint(svg, M, b); q(".kw").textContent = tr(B[2]); q(".cap b").textContent = B[0] === "A" ? "Aina" : "Mei"; q(".cap span").textContent = tr(B[1]); q(".sk").value = i; q(".sk").setAttribute("aria-valuetext", `${ROOMS[ids[m]].t}, step ${b + 1}`); q(".ps").textContent = `${ids.length > 1 ? ROOMS[ids[m]].t + ", " : ""}${b + 1} of ${M.b.length}`; q(".bk").disabled = !i; q(".nx").disabled = i === total - 1; box.dispatchEvent(new CustomEvent("chapter", { detail: m })); };
  const label = () => { q(".pl").textContent = on ? "Pause" : i === total - 1 ? "Play again" : "Play"; q(".bigp").hidden = on || i > 0; box.classList.toggle("on", on); };
  const stop = () => { gen++; if (on) quiet(); on = false; label(); };
  async function run() {
    const me = ++gen, alive = () => me === gen && box.isConnected; if (!sound || !VOICE.tts) quiet(); on = true; label(); let mute = false;
    while (alive()) {
      /* Claude's voice reads the rest of the chapter in one go and tells us as each line starts */
      if (sound && VOICE.tts && !mute) {
        draw(); const [m, b] = at[i], first = i, bs = MOVIES[ids[m]].b.slice(b);
        const off = VOICE.tts.onLine(e => { if (alive() && e.id != null) { i = +e.id; draw(); label(); } });
        try { await VOICE.tts.speak(bs.map((B, k) => ({ id: String(first + k), text: tr(B[1]), voice: B[0] === "A" ? "airy" : "buttery", language: B[0] === "Z" && LANG.zh ? "zh" : "en", gapBeforeMs: 350 })), { rate: +q(".sp").value }); }
        catch (e) { off(); if (!alive()) return; if (e.code === "stopped") { stop(); return; } mute = true; continue; }
        off(); if (!alive()) return; i = first + bs.length - 1; await later(500); if (!alive()) return;
        if (i === total - 1) { stop(); return; } i++; continue;
      }
      draw(); const B = MOVIES[ids[at[i][0]]].b[at[i][1]], rate = +q(".sp").value; await later(80); if (!alive()) return;
      const t0 = Date.now(), ok = sound && !VOICE.tts && await speak(tr(B[1]), B[0], rate, alive); if (!alive()) return;
      const need = B[0] === "Z" && LANG.zh ? 1500 + tr(B[1]).length * 230 : 900 + B[1].split(" ").length * 370; if (!ok) await later(Math.max(300, need / rate - (Date.now() - t0))); else await later(350); if (!alive()) return;
      if (i === total - 1) { stop(); return; } i++;
    }
  }
  const play = () => { readStop?.(); if (movieStop && movieStop !== stop) movieStop(); movieStop = stop; if (i === total - 1) i = 0; run(); };
  const jump = n => { i = Math.max(0, Math.min(total - 1, n)); if (on) run(); else { draw(); label(); } };
  q(".pl").onclick = () => on ? stop() : play(); q(".bigp").onclick = () => { play(); box.focus({ preventScroll: true }); }; svg.onclick = () => on ? stop() : play();
  q(".bk").onclick = () => jump(i - 1); q(".nx").onclick = () => jump(i + 1); q(".sk").oninput = e => jump(+e.target.value); q(".sp").onchange = () => { if (on) run(); };
  q(".sn").onclick = e => { sound = !sound; e.target.setAttribute("aria-pressed", sound); e.target.textContent = sound ? "Voice on" : "Voice off"; if (on) run(); };
  const fs = q(".fs"); if (!box.requestFullscreen) fs.hidden = true; fs.onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen(); p?.catch?.(() => { fs.hidden = true; }); };
  box.onfullscreenchange = () => { fs.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; };
  box.onkeydown = e => { if (/INPUT|SELECT|BUTTON/.test(e.target.tagName)) return; if (e.key === " ") { e.preventDefault(); on ? stop() : play(); } if (e.key === "ArrowRight") { e.preventDefault(); jump(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); jump(i - 1); } };
  draw(); label();
  return { chapter: m => { jump(at.findIndex(a => a[0] === m)); if (!on) play(); } };
}
globalThis.moviePlayer = moviePlayer;
}
