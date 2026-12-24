/* The playable parts. SIMS[name](box) draws one into the given element. */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const say = (el, ok, t) => { el.className = "out " + (ok == null ? "" : ok ? "ok" : "no"); el.textContent = t; };
const tbl = (head, rows, cls = "") => `<div class="scroll"><table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const txtTable = t => { const r = t.split("\n").map(l => l.split("|").map(c => c.trim())); return tbl(r[0], r.slice(1)); };

/* one-at-a-time sorting game: items [text, binIndex] */
function sorter(box, title, intro, bins, items) {
  box.innerHTML = `<h3>${title}</h3><p>${intro}</p><p class="big"></p><div class="row b">${bins.map((b, i) => `<button data-i="${i}">${esc(b)}</button>`).join("")}</div><p class="out" role="status"></p><p class="note"></p>`;
  let q = shuf(items), n = 0, right = 0, miss = [];
  const big = box.querySelector(".big"), out = box.querySelector(".out"), note = box.querySelector(".note"), b = box.querySelector(".b");
  const show = () => {
    if (n < q.length) { big.textContent = q[n][0]; note.textContent = `${n + 1} of ${q.length}, ${right} right`; return; }
    if (miss.length) { big.textContent = `${right} of ${q.length}. Try the ${miss.length} you missed.`; q = shuf(miss); } else { big.textContent = "All right. Going again, shuffled."; q = shuf(items); }
    n = 0; right = 0; miss = []; note.textContent = "Tap any answer to continue."; wait = 1;
  };
  let wait = 0;
  b.onclick = e => {
    const i = e.target.dataset.i; if (i == null) return;
    if (wait) { wait = 0; say(out, null, ""); show(); return; }
    const [t, a] = q[n], ok = +i === a; if (ok) right++; else miss.push(q[n]);
    say(out, ok, ok ? `Yes. ${t}: ${bins[a]}.` : `No. ${t}: ${bins[a]}.`); n++; show();
  };
  show();
}

/* put lines in order */
function parsons(box, k) {
  const P = PARS[k];
  box.innerHTML = `<h3>${esc(P.t)}</h3><p>${esc(P.d)}</p><div class="pars"><div class="left"></div><div class="built" aria-live="polite"></div></div><p class="out" role="status"></p><div class="row"><button class="hint">Show the next line</button><button class="re">Start again</button></div>`;
  const L = box.querySelector(".left"), B = box.querySelector(".built"), out = box.querySelector(".out"); let n, bad;
  const add = b => { const d = document.createElement("div"); d.textContent = P.l[n++]; B.append(d); b.remove(); if (n === P.l.length) { L.innerHTML = ""; say(out, true, bad ? `Built, with ${bad} wrong tap${bad > 1 ? "s" : ""}. Start again and try for zero.` : "Perfect. Now write it on paper without looking."); } };
  const start = () => {
    n = 0; bad = 0; B.innerHTML = ""; say(out, null, "");
    L.innerHTML = ""; shuf([...P.l, ...(P.x || [])]).forEach(t => { const b = document.createElement("button"); b.textContent = t.trim(); b.dataset.t = t; L.append(b); });
  };
  L.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.t === P.l[n]) { add(b); if (n < P.l.length) say(out, null, ""); } else { bad++; b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 600); say(out, false, (P.x || []).includes(b.dataset.t) ? "That line is a trap. It never belongs here." : "Not yet. Something comes before that line."); } };
  box.querySelector(".hint").onclick = () => { if (n < P.l.length) { bad++; add([...L.children].find(b => b.dataset.t === P.l[n])); } };
  box.querySelector(".re").onclick = start; start();
}

const SIMS = {
  trap(box) {
    const node = (x, y, t, on) => `<rect x="${x - 54}" y="${y - 18}" width="108" height="36" rx="7" fill="${on ? "#ffd12e" : "var(--bg)"}" stroke="var(--rasp)" stroke-width="2.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" ${on ? 'style="fill:#2b0a1e"' : ""}>${t}</text>`;
    const line = (a, b, c, d, dash) => `<path d="M${a} ${b}L${c} ${d}" stroke="var(--rasp)" stroke-width="3" ${dash ? 'stroke-dasharray="7 6"' : ""}/>`;
    const V = {
      fan: { q: "Which branch does staff SG37 work at?", bad: line(124, 90, 226, 90) + line(334, 90, 446, 40) + line(334, 90, 446, 140) + node(70, 90, "Staff SG37", 1) + node(280, 90, "Division D1") + node(500, 40, "Branch B003") + node(500, 140, "Branch B007"), m1: "Two roads leave Division. B003 or B007? The pathway is ambiguous. That's a fan trap.", good: line(124, 90, 226, 90) + line(334, 90, 446, 90) + node(70, 90, "Division D1") + node(280, 90, "Branch B003", 1) + node(500, 90, "Staff SG37", 1), m2: "Restructured: Division operates Branch, Branch has Staff. SG37 works at B003." },
      chasm: { q: "Which branch offers property PA14?", bad: line(124, 90, 226, 90) + line(334, 90, 446, 90, 1) + node(70, 90, "Branch B007") + node(280, 90, "Staff") + node(500, 90, "Property PA14", 1) + `<text x="390" y="70" text-anchor="middle">no staff</text>`, m1: "PA14 has no staff, so the road stops. The pathway does not exist. That's a chasm trap.", good: line(124, 90, 226, 50) + line(334, 50, 446, 90, 1) + `<path d="M70 108Q285 205 500 108" fill="none" stroke="var(--teal)" stroke-width="5"/>` + node(70, 90, "Branch B007", 1) + node(280, 50, "Staff") + node(500, 90, "Property PA14", 1) + `<text x="285" y="145" text-anchor="middle">offers (new road)</text>`, m2: "Added a direct relationship: Branch offers Property. PA14 belongs to B007." }
    };
    box.innerHTML = `<h3>Walk into the two traps</h3><div class="row gap"><button data-k="fan">Fan trap</button><button data-k="chasm">Chasm trap</button><button class="fx go">Fix it</button></div><p class="big"></p><svg class="dia" viewBox="0 0 570 180" role="img" aria-label="Path between entities"></svg><p class="out" role="status"></p>`;
    let k = "fan", f = 0; const draw = () => { const v = V[k]; box.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); box.querySelector(".big").textContent = v.q; box.querySelector("svg").innerHTML = f ? v.good : v.bad; say(box.querySelector(".out"), !!f, f ? v.m2 : v.m1); box.querySelector(".fx").textContent = f ? "Break it again" : "Fix it"; };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k) { k = b.dataset.k; f = 0; } else f ^= 1; draw(); }; draw();
  },
  fk(box) {
    box.innerHTML = `<h3>Where does the foreign key go?</h3><p class="big"></p><div class="row b"></div><p class="out" role="status"></p><button class="nx">Next one</button>`;
    let q = [], c; const nx = () => { if (!q.length) q = shuf(FK); c = q.pop(); box.querySelector(".big").textContent = c[0]; const o = [[`In ${c[1][0]}`, 0], c[2] === 3 ? null : [`In ${c[1][1]}`, 1], ["In a new bridge table", 2], ["Same table, new name", 3]].filter(Boolean); box.querySelector(".b").innerHTML = o.map(x => `<button data-i="${x[1]}">${x[0]}</button>`).join(""); say(box.querySelector(".out"), null, ""); };
    box.querySelector(".b").onclick = e => { const i = e.target.dataset.i; if (i == null) return; const ok = +i === c[2] || (c[2] === 3 && +i === 0); const o = box.querySelector(".out"); if (c[2] === 3 && +i === 0) say(o, true, "Right table, and it needs a new name. " + c[3]); else say(o, ok, (ok ? "Yes. " : "Not there. ") + c[3]); };
    box.querySelector(".nx").onclick = nx; nx();
  },
  eer(box) {
    const ids = ["S01", "S02", "S03", "S04"]; let on = { f: [1, 1, 0, 0], p: [0, 0, 1, 0] }, goal = null;
    box.innerHTML = `<h3>Put staff into the child tables</h3><p>Tap to add or remove an ID. Watch the constraint change.</p><div class="scroll gap"><table class="fit"><thead><tr><th>Staff (parent)</th>${ids.map(i => `<th>${i}</th>`).join("")}</tr></thead><tbody>${[["f", "Full_Time"], ["p", "Part_Time"]].map(([k, n]) => `<tr><td>${n}</td>${ids.map((id, i) => `<td><button data-k="${k}" data-i="${i}" aria-label="${id} in ${n}"></button></td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="big" role="status"></p><p class="why"></p><div class="row"><button class="ch go">Give me a challenge</button></div><p class="out" role="status"></p>`;
    const draw = () => {
      box.querySelectorAll("[data-k]").forEach(b => { const v = on[b.dataset.k][b.dataset.i]; b.textContent = v ? "in" : "–"; b.setAttribute("aria-pressed", !!v); });
      const both = ids.filter((_, i) => on.f[i] && on.p[i]), none = ids.filter((_, i) => !on.f[i] && !on.p[i]);
      const a = both.length ? "Overlapping" : "Disjoint", c = none.length ? "partial" : "total";
      box.querySelector(".big").textContent = `${a} and ${c}`;
      box.querySelector(".why").textContent = `${both.length ? both.join(", ") + " in both tables, so the letter is o." : "Nobody is in both tables, so the letter is d."} ${none.length ? none.join(", ") + " in neither table, so a single line." : "Everybody is in a child table, so a double line."}`;
      if (goal) { const ok = goal[0] === a && goal[1] === c; say(box.querySelector(".out"), ok ? true : null, ok ? "Done. Take another challenge." : `Make it: ${goal[0].toLowerCase()} and ${goal[1]}.`); }
    };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k) on[b.dataset.k][b.dataset.i] ^= 1; else { const now = box.querySelector(".big").textContent; do goal = [pick(["Overlapping", "Disjoint"]), pick(["partial", "total"])]; while (`${goal[0]} and ${goal[1]}` === now); } draw(); }; draw();
  },
  ref(box) {
    const A = {
      "NO ACTION": ["B007", "B007", "B003", "Refused. Staff still point to B007, so the branch stays. This is the default."],
      "CASCADE": [null, null, "B003", "Branch B007 is gone, and Ann and Raj are deleted with it."],
      "SET NULL": ["NULL", "NULL", "B003", "Branch B007 is gone. Ann and Raj stay, with no branch. The FK column must allow NULL."],
      "SET DEFAULT": ["B002", "B002", "B003", "Branch B007 is gone. Ann and Raj move to B002, the DEFAULT defined on Staff.branchNo."]
    };
    box.innerHTML = `<h3>Delete branch B007 and see who gets hurt</h3><p><code>DELETE FROM Branch WHERE branchNo = 'B007'</code></p><div class="row">${Object.keys(A).map(k => `<button data-k="${k}">${k}</button>`).join("")}</div><div class="t gap"></div><p class="out" role="status">Pick an action.</p>`;
    const draw = k => { const r = k ? A[k] : ["B007", "B007", "B003"]; box.querySelector(".t").innerHTML = tbl(["Staff (child)", "branchNo (FK)"], [["Ann", r[0]], ["Raj", r[1]], ["Siti", r[2]]].map(x => x[1] ? x : [x[0], "row deleted"]), "fit"); };
    box.onclick = e => { const k = e.target.dataset.k; if (!k) return; box.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", b === e.target)); draw(k); say(box.querySelector(".out"), k !== "NO ACTION", A[k][3]); }; draw();
  },
  trg(box) {
    let s = "UPDATE", w = "AFTER";
    box.innerHTML = `<h3>Set off the sensor</h3><p>Pick a statement and a trigger type. See which trays fill up.</p><div class="row">${["INSERT", "UPDATE", "DELETE"].map(x => `<button data-s="${x}">${x}</button>`).join("")}</div><div class="row gap">${["AFTER", "INSTEAD OF"].map(x => `<button data-w="${x}">${x}</button>`).join("")}</div><p class="big"></p><div class="trays"><div><b>inserted</b><span class="i"></span></div><div><b>deleted</b><span class="d"></span></div></div><p class="out" role="status"></p>`;
    const draw = () => {
      box.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); box.querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", b.dataset.w === w));
      box.querySelector(".big").textContent = { INSERT: "Add Ann with salary 9000", UPDATE: "Change Ann's salary from 9000 to 12000", DELETE: "Delete Ann" }[s];
      box.querySelector(".i").textContent = { INSERT: "Ann, 9000", UPDATE: "Ann, 12000 (new)", DELETE: "empty" }[s];
      box.querySelector(".d").textContent = { INSERT: "empty", UPDATE: "Ann, 9000 (old)", DELETE: "Ann, 9000" }[s];
      say(box.querySelector(".out"), null, w === "AFTER" ? `1. The ${s} runs. 2. It is logged. 3. The trigger runs. If a rule is broken, ROLLBACK must undo the ${s}.` : `1. The ${s} is issued. 2. The trigger runs. 3. The original ${s} never happens. The trays still show what the user tried to do.`);
    };
    box.onclick = e => { const d = e.target.dataset; if (d.s) s = d.s; else if (d.w) w = d.w; else return; draw(); }; draw();
  },
  dba(box) { sorter(box, "Which office does it?", "Telescope or wrench? The ones you miss come back.", ["DA (telescope)", "DBA (wrench)"], DBAS); },
  olap(box) { sorter(box, "Till or archive?", "Sort each clue. The ones you miss come back.", ["OLTP (till)", "OLAP (archive)"], OLS); },
  tech(box) { sorter(box, "Name the technique", "Eight techniques, ten situations.", TECHN, TECH); },
  grant(box) {
    const names = ["Ali", "John", "Jane", "Mei", "Raj", "Siti", "Kumar", "Aina"], tabs = ["Product", "Booking", "Employee", "Invoice"], pr = ["SELECT", "INSERT", "UPDATE", "DELETE"], lab = ["Read", "Insert", "Modify", "Delete"];
    box.innerHTML = `<h3>Turn the ticks into SQL</h3><p>A new table every time, so you can't memorise the answer. One GRANT for each person.</p><div class="t"></div><label class="gap" for="gr-in" style="display:block;font-weight:600;margin-bottom:6px">Your GRANT statements</label><textarea id="gr-in" class="code" spellcheck="false" autocapitalize="off"></textarea><div class="row gap"><button class="ck go">Check</button><button class="an">Show answer</button><button class="nw">New table</button></div><div class="res" role="status"></div>`;
    let us, tb; const inp = box.querySelector("textarea"), res = box.querySelector(".res");
    const right = u => `GRANT ${pr.filter((_, i) => u.p[i]).join(", ")} ON ${tb} TO ${u.n}${u.g ? " WITH GRANT OPTION" : ""};`;
    const nw = () => { tb = pick(tabs); us = shuf(names).slice(0, 3).map((n, i) => { let p; do p = pr.map(() => Math.random() < .5 ? 1 : 0); while (!p.some(Boolean)); if (!i && Math.random() < .5) p = [1, 1, 1, 1]; return { n, p, g: Math.random() < .5 }; }); us = shuf(us); box.querySelector(".t").innerHTML = tbl([`On ${tb}`, ...us.map(u => u.n)], [...lab.map((l, i) => [l, ...us.map(u => u.p[i] ? "✓" : "✗")]), ["Grant", ...us.map(u => u.g ? "✓" : "✗")]], "fit"); inp.value = ""; inp.placeholder = `GRANT … ON ${tb} TO ${us[0].n} …;`; res.innerHTML = ""; };
    const judge = u => {
      const st = inp.value.replace(/\s+/g, " ").split(/;|(?=\bgrant\s+(?!option))/i).map(x => x.trim()).filter(Boolean).find(x => new RegExp(`\\b${u.n}\\b`, "i").test(x));
      if (!st) return "no statement found";
      if (/\bfrom\b/i.test(st)) return "GRANT uses TO. FROM is for REVOKE";
      if (/^grant all\b/i.test(st)) return "never write GRANT ALL. List the four privileges";
      if (/\b(read|modify)\b/i.test(st)) return "write SELECT for Read and UPDATE for Modify";
      const m = st.match(/^grant (.+?) on (\w+) to (\w+)( with grant option)?$/i); if (!m) return "check the shape: GRANT privileges ON table TO user";
      if (m[2].toLowerCase() !== tb.toLowerCase()) return `the table is ${tb}`;
      const g = m[1].toUpperCase().split(",").map(x => x.trim()), want = pr.filter((_, i) => u.p[i]);
      if (g.includes("GRANT")) return "Grant isn't a privilege in the list. Use WITH GRANT OPTION at the end";
      const miss = want.filter(x => !g.includes(x)), ex = g.filter(x => !want.includes(x));
      if (miss.length) return `missing ${miss.join(", ")}`; if (ex.length) return `${ex.join(", ")} should not be there`;
      if (u.g && !m[4]) return "the Grant row is ticked, so add WITH GRANT OPTION"; if (!u.g && m[4]) return "the Grant row is not ticked, so no WITH GRANT OPTION"; return "";
    };
    box.querySelector(".ck").onclick = () => { res.innerHTML = us.map(u => { const j = judge(u); return `<p class="out ${j ? "no" : "ok"}">${u.n}: ${esc(j || "correct")}.</p>`; }).join(""); };
    box.querySelector(".an").onclick = () => { res.innerHTML = `<pre class="model code">${us.map(right).join("\n")}</pre>`; };
    box.querySelector(".nw").onclick = nw; nw();
  },
  play(box) {
    let k = "lost", mode = "bad", i = 0;
    box.innerHTML = `<h3>Watch the ghosts, one step at a time</h3><div class="row gap">${Object.entries(SCHED).map(([a, s]) => `<button data-k="${a}">${s.n}</button>`).join("")}</div><div class="row gap"><button data-m="bad">Without locks</button><button data-m="fix">With 2PL</button></div><p class="gap who"></p><div class="t"></div><p class="big" role="status"></p><div class="row"><button class="pv">Back</button><button class="nx go">Next step</button><button class="al">Show all</button></div>`;
    const draw = () => {
      const S = SCHED[k], R = S[mode], n = S.v.length;
      box.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); box.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === mode));
      box.querySelector(".who").textContent = `${S.L}. ${S.R}. The right answer is ${S.good}.`;
      box.querySelector(".t").innerHTML = `<div class="scroll"><table><thead><tr><th>Time</th><th>${S.L.slice(0, 2)}</th><th>${S.R.slice(0, 2)}</th>${S.v.map(v => `<th>${v}</th>`).join("")}</tr></thead><tbody>${R.map((r, j) => `<tr class="${j === i ? "now" : j > i ? "later" : ""}"><td>t${j + 1}</td>${r.slice(0, 2 + n).map((c, z) => `<td class="${z < 2 ? "code" : ""} ${c === "WAIT" && j <= i ? "wait" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      const last = i === R.length - 1; const b = box.querySelector(".big"); b.textContent = `t${i + 1}. ${R[i][2 + n] || "The step runs normally."}`;
      box.querySelector(".pv").disabled = !i; box.querySelector(".nx").disabled = last;
    };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k) { k = b.dataset.k; i = 0; } else if (b.dataset.m) { mode = b.dataset.m; i = 0; } else if (b.className === "pv") i--; else if (b.className === "al") i = SCHED[k][mode].length - 1; else i++; draw(); }; draw();
  },
  spot(box) {
    const N = ["Lost update", "Uncommitted dependency", "Inconsistent analysis"];
    box.innerHTML = `<h3>Name the ghost</h3><p>New numbers every time. Say the clue out loud before you tap.</p><div class="t"></div><div class="row gap b">${N.map((n, i) => `<button data-i="${i}">${n}</button>`).join("")}</div><p class="out" role="status"></p><button class="nx">Next schedule</button>`;
    let a, why; const nx = () => {
      const old = a; do a = Math.random() * 3 | 0; while (a === old); const s = pick([100, 200, 300, 500]), d = pick([20, 50, 80]), u = pick([10, 30, 40]), v = pick(["X", "stock", "bal"]); let h, r;
      if (a === 0) { h = ["Time", "A", "B", v]; r = [["t1", "begin", "", s], ["t2", `read(${v})`, "begin", s], ["t3", `${v} + ${d}`, `read(${v})`, s], ["t4", `write(${v})`, `${v} − ${u}`, s + d], ["t5", "commit", `write(${v})`, s - u], ["t6", "", "commit", s - u]]; why = `B wrote ${s - u} over A's ${s + d}. It should be ${s + d - u}. Nobody aborted.`; }
      if (a === 1) { h = ["Time", "A", "B", v]; r = [["t1", "begin", "", s], ["t2", `read(${v})`, "", s], ["t3", `${v} + ${d}`, "begin", s], ["t4", `write(${v})`, "", s + d], ["t5", "", `read(${v})`, s + d], ["t6", pick(["ABORT", "ROLLBACK"]), `${v} − ${u}`, s], ["t7", "", `write(${v})`, s + d - u], ["t8", "", "commit", s + d - u]]; why = `B read the uncommitted ${s + d}, then A aborted. It should be ${s - u}.`; }
      if (a === 2) { h = ["Time", "A", "B", "p", "q", "sum"]; r = [["t1", "begin", "begin", s, 50, 0], ["t2", "read(p)", "read(p)", s, 50, 0], ["t3", `p − ${u}`, "sum + p", s, 50, s], ["t4", "write(p)", "", s - u, 50, s], ["t5", "read(q)", "", s - u, 50, s], ["t6", `q + ${u}`, "", s - u, 50, s], ["t7", "write(q)", "", s - u, 50 + u, s], ["t8", "commit", "read(q)", s - u, 50 + u, s], ["t9", "", "sum + q", s - u, 50 + u, s + 50 + u], ["t10", "", "commit", s - u, 50 + u, s + 50 + u]]; why = `B was adding up while A moved ${u}. It got ${s + 50 + u} instead of ${s + 50}.`; }
      box.querySelector(".t").innerHTML = tbl(h, r); say(box.querySelector(".out"), null, "");
    };
    box.querySelector(".b").onclick = e => { const i = e.target.dataset.i; if (i != null) say(box.querySelector(".out"), +i === a, (+i === a ? "Yes. " : `No, it's ${N[a].toLowerCase()}. `) + why); };
    box.querySelector(".nx").onclick = nx; nx();
  },
  matrix(box) {
    const cells = [["S", "S", 1], ["S", "X", 0], ["X", "S", 0], ["X", "X", 0]];
    box.innerHTML = `<h3>Fill the compatibility table</h3><p>T1 holds a lock. T2 asks for one on the same item. Tap each cell until it's right.</p><div class="scroll gap"><table class="fit"><thead><tr><th>T2 asks for</th><th>T1 holds S</th><th>T1 holds X</th></tr></thead><tbody><tr><td>S</td><td><button data-c="0">?</button></td><td><button data-c="1">?</button></td></tr><tr><td>X</td><td><button data-c="2">?</button></td><td><button data-c="3">?</button></td></tr></tbody></table></div><p class="out" role="status"></p>`;
    box.onclick = e => { const b = e.target; if (b.dataset.c == null) return; b.textContent = b.textContent === "Granted" ? "Wait" : "Granted"; const bs = [...box.querySelectorAll("[data-c]")]; if (bs.some(x => x.textContent === "?")) return; const bad = bs.filter(x => (x.textContent === "Granted") !== !!cells[x.dataset.c][2]).length; say(box.querySelector(".out"), !bad, bad ? `${bad} cell${bad > 1 ? "s are" : " is"} wrong. ${tr("Remember: S with S, yes. Any X, wait.")}` : "Correct. Only S with S is granted."); };
  },
  fill(box) {
    box.innerHTML = `<h3>Fill in the 2PL table</h3><p>This is the table you draw in the exam. Pick what goes in each blank.</p><div class="row">${FILL.map((f, i) => `<button data-f="${i}">${["Past exam", "Lost update", "Uncommitted"][i]}</button>`).join("")}</div><p class="gap" style="font-weight:600"></p><div class="t"></div><p class="out" role="status"></p><div class="row"><button class="ck go">Check</button><button class="an">Show answers</button></div>`;
    let f = 0; const draw = () => {
      const F = FILL[f], isN = x => /^\d+$/.test(x), all = [...new Set(F.rows.flat().filter(c => c[0] === "{").map(c => c.slice(1, -1)))], words = all.filter(x => !isN(x)), item = F.h[2], nums = [...new Set([...all.filter(isN), ...F.rows.flat().map(c => c.replace(/[{}]/g, "")).filter(isN)])].sort((a, b) => a - b);
      const opts = [...new Set([...words, `read_lock(${item})`])].sort();
      box.querySelectorAll("[data-f]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.f === f)); box.querySelector(".gap").textContent = F.t; say(box.querySelector(".out"), null, "");
      box.querySelector(".t").innerHTML = `<div class="scroll"><table><thead><tr><th>Time</th>${F.h.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${F.rows.map((r, i) => `<tr><td>t${i + 1}</td>${r.map((c, j) => c[0] === "{" ? `<td><select data-a="${esc(c.slice(1, -1))}" aria-label="t${i + 1}, ${F.h[j]}"><option value="">choose</option>${(j === 2 ? nums : opts).map(o => `<option>${esc(o)}</option>`).join("")}</select></td>` : `<td class="${j < 2 ? "code" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.f) { f = +b.dataset.f; draw(); return; } const s = [...box.querySelectorAll("select")]; if (b.classList.contains("an")) s.forEach(x => { x.value = x.dataset.a; }); let n = 0; s.forEach(x => { const ok = x.value === x.dataset.a; n += ok; x.className = ok ? "ok" : "no"; }); say(box.querySelector(".out"), n === s.length, n === s.length ? "All correct. The writer locks first, the other waits, unlock comes with commit or abort, and BEGIN times didn't move." : `${n} of ${s.length} right. Fix the ones outlined in red.`); };
    draw();
  },
  ckpt(box) {
    let ts, cp, cr = 100; box.innerHTML = `<h3>Power cut! Redo, undo or nothing?</h3><p>Each bar is a transaction. It ends when it commits. Bars that reach the crash never committed.</p><svg class="dia" viewBox="0 0 600 230" role="img" aria-label="Transactions, checkpoint and crash on a time line"></svg><div class="t gap"></div><p class="out" role="status"></p><div class="row"><button class="ck go">Check</button><button class="nw">New crash</button></div>`;
    const ans = t => t.e >= cr ? "Undo" : t.e > cp ? "Redo" : "Nothing";
    const nw = () => {
      cp = 45 + (Math.random() * 15 | 0); const mk = a => a === "Nothing" ? { s: Math.random() * 15, e: 24 + Math.random() * (cp - 32) } : a === "Redo" ? { s: Math.random() * (cp + 10), e: cp + 14 + Math.random() * (72 - cp) } : { s: 5 + Math.random() * 75, e: cr };
      ts = shuf(["Nothing", "Redo", "Undo", pick(["Nothing", "Redo"]), pick(["Redo", "Undo"])]).map(mk); const x = v => 50 + v * 5.1;
      box.querySelector("svg").innerHTML = ts.map((t, i) => `<text x="8" y="${49 + i * 34}">T${i + 1}</text><path d="M${x(t.s)} ${44 + i * 34}H${x(t.e)}" stroke="var(--teal)" stroke-width="12"/>${t.e < cr ? `<circle cx="${x(t.e)}" cy="${44 + i * 34}" r="9" fill="var(--teal)"/>` : ""}`).join("") + `<path d="M${x(cp)} 24V210" stroke="#ffb300" stroke-width="4"/><text x="${x(cp)}" y="16" text-anchor="middle">Checkpoint</text><path d="M${x(cr)} 24V210" stroke="var(--rasp)" stroke-width="5"/><text x="${x(cr)}" y="16" text-anchor="middle">Crash</text><text x="50" y="226">Round end = committed</text>`;
      box.querySelector(".t").innerHTML = `<div class="row">${ts.map((t, i) => `<label for="ck${i}" style="font-weight:600">T${i + 1} <select id="ck${i}"><option value="">choose</option><option>Redo</option><option>Undo</option><option>Nothing</option></select></label>`).join("")}</div>`; say(box.querySelector(".out"), null, "");
    };
    box.querySelector(".ck").onclick = () => { const w = ts.map((t, i) => box.querySelector("#ck" + i).value === ans(t) ? "" : `T${i + 1} is ${ans(t).toLowerCase()}`).filter(Boolean); say(box.querySelector(".out"), !w.length, w.length ? w.join(", ") + ". " + tr("Committed? Redo it. Unfinished? Undo it. Saved already? Skip it.") : "All correct. Now give the reasons: redo is for durability, undo is for atomicity."); };
    box.querySelector(".nw").onclick = nw; nw();
  },
  cut(box) {
    const H = ["ID (PK)", "Name", "Year", "Report text"], R = [["1", "Ann", "2025", "long text…"], ["2", "Raj", "2025", "long text…"], ["3", "Mei", "2026", "long text…"], ["4", "Siti", "2026", "long text…"]];
    const V = { whole: ["One big table. Every query drags the long text along.", [[H, R]]], h: [tr("Cut across for rows") + ": fewer rows in each part, same columns. A query for 2026 reads only one part.", [[H, R.slice(0, 2)], [H, R.slice(2)]]], v: [tr("Cut down for columns") + ": fewer columns in each part, same rows. The ID is in both parts, so the rows can be joined back.", [[H.slice(0, 3), R.map(r => r.slice(0, 3))], [[H[0], H[3]], R.map(r => [r[0], r[3]])]]] };
    box.innerHTML = `<h3>Cut the table</h3><div class="row gap"><button data-k="whole">Whole</button><button data-k="h">Horizontal cut</button><button data-k="v">Vertical cut</button></div><div class="half t"></div><p class="out" role="status"></p>`;
    const draw = k => { box.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); box.querySelector(".t").innerHTML = V[k][1].map(x => tbl(x[0], x[1])).join(""); say(box.querySelector(".out"), null, V[k][0]); };
    box.onclick = e => { if (e.target.dataset.k) draw(e.target.dataset.k); }; draw("v");
  },
  schema(box) {
    const N = ["Star", "Snowflake", "Fact constellation"], S = [["Sales", ["Time", "Item", "Branch", "Location"], "City", "Shipping"], ["Booking", ["Time", "Guest", "Room", "Hotel"], "Country", "Payment"], ["Enrolment", ["Time", "Student", "Course", "Campus"], "Faculty", "Exam result"]];
    box.innerHTML = `<h3>Read the sky</h3><p>Filled boxes are fact tables.</p><svg class="dia" viewBox="0 0 600 260" role="img" aria-label="Schema diagram"></svg><div class="row gap b">${N.map((n, i) => `<button data-i="${i}">${n}</button>`).join("")}</div><p class="out" role="status"></p><button class="nx">Next sky</button>`;
    let a; const nx = () => {
      const o = a; do a = Math.random() * 3 | 0; while (a === o); const s = pick(S), L = [], B = []; const bx = (x, y, t, f) => B.push(`<rect x="${x - 56}" y="${y - 19}" width="112" height="38" rx="6" fill="${f ? "#b3124a" : "var(--bg)"}" stroke="var(--teal)" stroke-width="2.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" ${f ? 'style="fill:#fff"' : ""}>${t}</text>`), ln = (a, b, c, d) => L.push(`<path d="M${a} ${b}L${c} ${d}" stroke="var(--teal)" stroke-width="3"/>`);
      const pos = a === 2 ? [[70, 40], [300, 40], [300, 220], [70, 220]] : [[70, 40], [340, 40], [70, 220], [340, 220]], fx = a === 2 ? 140 : 205;
      s[1].forEach((d, i) => { ln(fx, 130, ...pos[i]); bx(...pos[i], d); }); bx(fx, 130, s[0], 1);
      if (a === 1) { ln(340, 220, 520, 220); bx(520, 220, s[2]); } if (a === 2) { ln(460, 130, 300, 40); ln(460, 130, 300, 220); bx(460, 130, s[3], 1); }
      box.querySelector("svg").innerHTML = L.join("") + B.join(""); say(box.querySelector(".out"), null, "");
    };
    const why = ["One fact table, every dimension one level out.", "One dimension splits again into another table.", "Two fact tables share dimensions."];
    box.querySelector(".b").onclick = e => { const i = e.target.dataset.i; if (i != null) say(box.querySelector(".out"), +i === a, (+i === a ? "Yes. " : `No, it's a ${N[a].toLowerCase()}. `) + why[a]); };
    box.querySelector(".nx").onclick = nx; nx();
  }
};
/* which side of the pair does the clue belong to? */
function pairGame(box, list, head) {
  box.innerHTML = `<h3>${head}</h3><p>A clue from one side of a pair. Which side? Ones you miss come back.</p><p class="big"></p><div class="row b"></div><p class="out" role="status"></p><button class="nx">Next clue</button><p class="note"></p>`;
  const all = list.flatMap(P => P.p.flatMap(x => [[P, x[0], 0, x], [P, x[1], 1, x]])); let q = [], c, done, right = 0, n = 0;
  const nx = () => { if (!q.length) q = shuf(all); c = q.pop(); done = 0; box.querySelector(".big").textContent = c[1]; box.querySelector(".b").innerHTML = [c[0].a, c[0].b].map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join(""); say(box.querySelector(".out"), null, ""); };
  box.querySelector(".b").onclick = e => { const i = e.target.dataset.i; if (i == null || done) return; done = 1; n++; const ok = +i === c[2]; if (ok) right++; else q.splice(Math.max(0, q.length - 4), 0, c); say(box.querySelector(".out"), ok, `${ok ? "Yes" : "No"}. ${c[0].a}: ${c[3][0]}. ${c[0].b}: ${c[3][1]}.`); box.querySelector(".note").textContent = `${right} of ${n} right`; };
  box.querySelector(".nx").onclick = nx; nx();
}
for (const k of Object.keys(PARS)) SIMS["pars-" + k] = b => parsons(b, k);
