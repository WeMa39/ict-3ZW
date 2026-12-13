// Leerlingenpagina remediëring "Warme Kerst": code ingeven, stap-voor-stap modules,
// bestanden downloaden, automatisch nakijken, voortgang en rapport.
(function () {
  const app = document.getElementById("app");
  const label = document.getElementById("naam-label");
  const VERSIE = 1;
  let st = null, sleutel = null, openStap = null;

  const leeg = (h, naam) => ({ versie: VERSIE, opdracht: "remediering-warme-kerst", codeHash: h, naam, klas: KLAS, module: MODULES[0].id, stappen: {}, auto: {}, controles: {}, downloads: {}, getypt: { geblokkeerd: 0, verdacht: 0 }, gestart: new Date().toISOString() });
  const bewaar = () => { try { localStorage.setItem(sleutel, JSON.stringify(st)); } catch (e) {} };
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tijd = (iso) => new Date(iso).toLocaleString("nl-BE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const stapInfo = (id) => (st.stappen[id] = st.stappen[id] || { checks: [], klaar: null });
  const ALLE = MODULES.flatMap((m) => m.stappen.map((s) => ({ ...s, module: m.id })));

  // ───────── Zelf typen: plakken, slepen en kopiëren blokkeren ─────────
  let melding;
  function meld(t) {
    if (!melding) { melding = document.createElement("div"); melding.className = "plakmelding"; document.body.appendChild(melding); }
    melding.textContent = t; melding.classList.add("zichtbaar");
    clearTimeout(meld.t); meld.t = setTimeout(() => melding.classList.remove("zichtbaar"), 2500);
  }
  const blokkeer = (e) => { e.preventDefault(); if (st) { st.getypt.geblokkeerd++; bewaar(); } meld("Kopiëren en plakken kan hier niet. Typ het zelf!"); };
  ["paste", "copy", "cut"].forEach((ev) => document.addEventListener(ev, blokkeer, true));
  document.addEventListener("dragstart", (e) => e.preventDefault(), true);
  document.addEventListener("contextmenu", (e) => e.preventDefault(), true);

  // ───────── Bestanden maken om te downloaden ─────────
  const XML_KOP = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  async function maakDocx(tekst) {
    const z = new JSZip();
    z.file("[Content_Types].xml", XML_KOP + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    z.file("_rels/.rels", XML_KOP + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file("word/document.xml", XML_KOP + `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:rPr><w:b/><w:sz w:val="48"/></w:rPr><w:t>Warme Kerst</w:t></w:r></w:p><w:p><w:r><w:t xml:space="preserve">${esc(tekst)}</w:t></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    return z.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  function maakPng(b) {
    const c = document.createElement("canvas");
    c.width = b.breed ? 600 : 400; c.height = 400;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `${b.tekst ? 220 : 280}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    g.fillText(b.emoji, c.width / 2, b.tekst ? 165 : 210);
    if (b.tekst) { g.fillStyle = "#a93226"; g.font = 'bold 44px "Segoe UI", Arial, sans-serif'; g.fillText(b.tekst, c.width / 2, 345); }
    return new Promise((res) => c.toBlob(res, "image/png"));
  }
  function maakWav() {
    // Jingle Bells (traditioneel, rechtenvrij), eenvoudig gesynthetiseerd.
    const N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, c: 392.0 };
    const melodie = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D0.5 E4 F1 F1 F1.5 F0.5 F1 E1 E1 E0.5 E0.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D0.5 E4 F1 F1 F1.5 F0.5 F1 E1 E1 E0.5 E0.5 G1 G1 F1 D1 C4".split(" ");
    const sr = 22050, tel = 0.28;
    const totaal = melodie.reduce((t, n) => t + parseFloat(n.slice(1)), 0) * tel + 0.5;
    const data = new Int16Array(Math.ceil(totaal * sr));
    let t0 = 0;
    melodie.forEach((n) => {
      const f = N[n[0]], d = parseFloat(n.slice(1)) * tel;
      const start = Math.floor(t0 * sr), len = Math.floor(d * sr);
      for (let i = 0; i < len; i++) {
        const t = i / sr, env = Math.min(1, t * 60) * Math.exp(-3 * t);
        const s = Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(4 * Math.PI * f * t) * 0.2 + (i % Math.floor(sr / 4) < 200 ? Math.sin(2 * Math.PI * 2400 * t) * 0.1 : 0);
        data[start + i] = Math.max(-32767, Math.min(32767, data[start + i] + s * env * 12000));
      }
      t0 += d;
    });
    const buf = new ArrayBuffer(44 + data.length * 2), v = new DataView(buf);
    const ws = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    ws(0, "RIFF"); v.setUint32(4, 36 + data.length * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, "data"); v.setUint32(40, data.length * 2, true);
    data.forEach((x, i) => v.setInt16(44 + i * 2, x, true));
    return new Blob([buf], { type: "audio/wav" });
  }
  async function downloadBestand(b) {
    let blob;
    if (b.soort === "txt") blob = new Blob([b.inhoud], { type: "text/plain" });
    else if (b.soort === "docx") blob = await maakDocx(b.inhoud);
    else if (b.soort === "png") blob = await maakPng(b);
    else if (b.soort === "wav") blob = maakWav();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = b.naam;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    st.downloads[b.naam] = true; bewaar();
  }

  // ───────── Code ingeven ─────────
  function toonCode(fout) {
    label.textContent = "";
    app.innerHTML = `
      <div class="kaart">
        <h2>Remediëring informatica: Warme Kerst</h2>
        <p>De klas houdt een kerstactie voor de voedselbank. Jij helpt mee en toont zo dat je Windows Verkenner, Word en PowerPoint goed kan gebruiken. Je werkt alleen en stap voor stap. De computer kijkt je werk meteen na.</p>
        <label for="code">Typ je persoonlijke code</label>
        <input type="text" id="code" class="codeveld" autocomplete="off" spellcheck="false" placeholder="bv. SNEEUW-1234">
        <p class="klein-tekst">Je code kreeg je van je leerkracht. Deel hem met niemand.</p>
        ${fout ? `<p style="color:#c0392b"><b>${esc(fout)}</b></p>` : ""}
        <p><button id="ok">Verder</button></p>
      </div>`;
    const veld = document.getElementById("code");
    veld.focus();
    const ga = async () => {
      const code = veld.value.trim();
      if (!code) return;
      let c;
      try { c = await NK.zoekCode(code); } catch (e) { toonCode("Deze pagina werkt niet in deze browser. Open ze in Edge of Chrome."); return; }
      if (!c) { toonCode("Deze code ken ik niet. Kijk na of je hem juist typte."); return; }
      if (c.lk) { toonLeerkracht(code, c); return; }
      sleutel = "rem-warme-kerst-" + c.h;
      let bewaard = null;
      try { bewaard = JSON.parse(localStorage.getItem(sleutel)); } catch (e) {}
      if (bewaard && bewaard.versie === VERSIE) { st = bewaard; toonModule(); return; }
      toonWelkom(c);
    };
    document.getElementById("ok").onclick = ga;
    veld.onkeydown = (e) => { if (e.key === "Enter") ga(); };
  }

  function toonWelkom(c, test) {
    app.innerHTML = `
      <div class="kaart">
        ${c.naam ? `<h2>Hallo ${esc(c.naam.split(" ")[0])}!</h2><p>Ben jij <b>${esc(c.naam)}</b>?</p>` : `<h2>Welkom!</h2>${test ? '<p class="klein-tekst">Test-leerling: typ de naam die je in je bestandsnamen en mappen gebruikt. De app controleert die naam.</p>' : ""}<label for="nm">Typ je voornaam en achternaam</label><input type="text" id="nm" autocomplete="off">`}
        <p><button id="start">${c.naam ? "Ja, starten" : "Starten"}</button> ${c.naam ? '<button class="tweede" id="nee">Nee, andere code</button>' : ""}</p>
      </div>
      <div class="kaart">
        <h3>Al eerder gewerkt op een andere computer?</h3>
        <p class="klein-tekst">Open het rapport dat je vorige keer gedownload hebt. Dan ga je verder waar je gebleven was.</p>
        <input type="file" id="herstel" accept=".json,application/json">
      </div>`;
    document.getElementById("start").onclick = () => {
      const naam = c.naam || document.getElementById("nm").value.trim();
      if (naam.split(" ").filter(Boolean).length < 2) { alert("Typ je voornaam en je achternaam."); return; }
      st = leeg(c.h, naam); bewaar(); toonModule();
    };
    const nee = document.getElementById("nee");
    if (nee) nee.onclick = () => toonCode();
    document.getElementById("herstel").onchange = (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      f.text().then((t) => {
        try {
          const s = JSON.parse(t);
          if (!s || s.versie !== VERSIE || s.opdracht !== "remediering-warme-kerst") throw new Error("soort");
          if (s.codeHash !== c.h) { alert("Dit rapport hoort bij een andere code."); return; }
          st = s; bewaar(); toonModule();
        } catch (e) { alert("Dit bestand is geen rapport van deze remediëring."); }
      });
    };
  }

  function toonLeerkracht(code, c) {
    label.textContent = "Leerkracht";
    app.innerHTML = `
      <div class="kaart">
        <h2>Leerkrachtcode herkend</h2>
        <p>Op de leerkrachtpagina lees je de rapporten in en zie je het overzicht van alle leerlingcodes.</p>
        <p class="rapport-knoppen"><a class="knop" href="leerkracht.html">Naar de leerkrachtpagina</a>
        <button class="tweede" id="test">De opdracht uitproberen als test-leerling</button>
        <button class="tweede" id="terug">Terug</button></p>
      </div>`;
    try { sessionStorage.setItem("rem-lk", code); } catch (e) {}
    document.getElementById("test").onclick = () => {
      sleutel = "rem-warme-kerst-" + c.h;
      try { st = JSON.parse(localStorage.getItem(sleutel)); } catch (e) {}
      if (st && st.versie === VERSIE && st.naam !== "Test Leerkracht") { toonModule(); return; }
      toonWelkom({ h: c.h, naam: "" }, true);
    };
    document.getElementById("terug").onclick = () => toonCode();
  }

  // ───────── Scores ─────────
  const modScore = (m) => m.stappen.reduce((t, s) => t + (st.auto[s.id]?.score ?? 0), 0);
  const modMax = (m) => m.stappen.length * 2;
  const op20 = (m) => Math.round((modScore(m) / modMax(m)) * 200) / 10;
  const telKlaar = (m) => m.stappen.filter((s) => st.stappen[s.id] && st.stappen[s.id].klaar).length;

  // ───────── Voorbeeld van het eindproduct ─────────
  function voorbeeldHTML(soort) {
    if (soort === "memorie") return `<details><summary><b>Zo ziet je memoriespel eruit</b></summary><div style="display:flex;gap:6px;align-items:stretch"><div style="background:#1e6b3a;color:#fff;font-weight:700;writing-mode:vertical-rl;transform:rotate(180deg);display:grid;place-items:center;padding:4px;border-radius:4px">KERSTMEMORIE</div><div class="memo">${MEMO.map((m) => `<div>${m.emoji}</div>`).join("")}${[...MEMO].reverse().map((m) => `<div class="w">${m.woord}</div>`).join("")}</div></div></details>`;
    if (soort === "uitnodiging") return `<details><summary><b>Zo ziet je uitnodiging eruit</b></summary><table style="border:2px solid #333;border-collapse:collapse;width:100%;max-width:560px;margin:8px 0;text-align:center"><tr><td rowspan="4" style="width:32%;font-size:3rem">🎄</td><td colspan="2" style="background:#8e1b10;color:#fff;font-size:1.4rem;font-weight:700;height:80px">Warme Kerst<br>Uitnodiging</td></tr><tr><td style="font-weight:700;height:40px">Wanneer?</td><td>vrijdag 18 december – 12.10 uur</td></tr><tr><td style="font-weight:700;height:40px">Waar?</td><td>refter – lokaal F0.21</td></tr><tr><td colspan="2" style="font-style:italic;height:40px">Breng een houdbaar product mee voor de voedselbank!</td></tr></table></details>`;
    if (soort === "infozuil") {
      const box = (x, y, w, t, k) => `<g><rect x="${x}" y="${y}" width="${w}" height="36" rx="8" fill="${k}" stroke="#2b2b33" stroke-opacity=".2"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" font-size="13" font-weight="600" fill="#2b2b33">${t}</text></g>`;
      const lijn = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#6b6b78" stroke-width="1.6" marker-end="url(#pr)"/>`;
      return `<details><summary><b>Zo werkt je infozuil</b></summary><svg class="schema" viewBox="0 0 760 230" role="img" aria-label="Schema van de infozuil">
        <defs><marker id="pr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#6b6b78"/></marker></defs>
        ${box(10, 97, 110, "1 Warme Kerst", "#fdebd9")}${box(170, 97, 110, "2 Menu", "#e4eef8")}
        ${box(340, 10, 150, "3 Wat geef je?", "#e3f4e8")}${box(340, 52, 150, "4 Waar breng je het?", "#e3f4e8")}${box(340, 94, 150, "5 Wanneer?", "#e3f4e8")}${box(340, 136, 150, "6 Waarom?", "#e3f4e8")}${box(340, 180, 150, "7 Quiz", "#fff6d6")}
        ${box(540, 150, 100, "8 Goed zo!", "#e3f4e8")}${box(540, 192, 100, "9 Oei!", "#fbe1de")}${box(660, 150, 95, "10 Bedankt!", "#fdebd9")}
        ${lijn(120, 115, 168, 115)}${[28, 70, 112, 154, 198].map((y) => lijn(280, 115, 338, y)).join("")}${lijn(490, 198, 538, 168)}${lijn(490, 198, 538, 210)}${lijn(640, 168, 658, 168)}
        <text x="415" y="226" font-size="11" fill="#6b6b78" text-anchor="middle">op elke infodia: knop Menu terug naar dia 2</text>
      </svg></details>`;
    }
    return "";
  }

  // ───────── Modulepagina ─────────
  function toonModule() {
    label.textContent = `${st.klas} · ${st.naam}`;
    const mod = MODULES.find((m) => m.id === st.module) || MODULES[0];
    if (!openStap || !mod.stappen.some((s) => s.id === openStap)) {
      const eerste = mod.stappen.find((s) => !(st.stappen[s.id] && st.stappen[s.id].klaar));
      openStap = eerste ? eerste.id : null;
    }
    const klaar = telKlaar(mod);
    const pct = Math.round((klaar / mod.stappen.length) * 100);
    const totaal = MODULES.reduce((t, m) => t + modScore(m), 0), max = MODULES.reduce((t, m) => t + modMax(m), 0);
    app.innerHTML = `
      <nav class="tabs" aria-label="Onderdelen">
        ${MODULES.map((m, i) => `<button data-mod="${m.id}" class="${m.id === mod.id ? "actief" : ""}">${i + 1}. ${esc(m.kort)} <span class="mini">${telKlaar(m)}/${m.stappen.length}</span></button>`).join("")}
      </nav>
      <div class="kaart">
        <h2>${esc(mod.titel)}</h2>
        <p>${esc(mod.intro)}</p>
        ${mod.voorbeeld ? voorbeeldHTML(mod.voorbeeld) : ""}
        <div class="voortgang" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div>
        <div class="voortgang-tekst">${klaar} van ${mod.stappen.length} stappen klaar · punten voor dit onderdeel: ${op20(mod)}/20</div>
      </div>
      ${mod.stappen.map((s) => stapHTML(s, mod)).join("")}
      <div class="kaart geen-print">
        <h3>Rapport</h3>
        <div class="module-score">${MODULES.map((m) => `<span>${esc(m.kort)}: <b>${op20(m)}/20</b></span>`).join("")}<span>Totaal: <b>${Math.round((totaal / max) * 100)}%</b></span></div>
        <p class="klein-tekst">Download op het einde van elke les je rapport en lever het in. Zo ziet je leerkracht je punten en kan je volgende keer verder werken, ook op een andere computer.</p>
        <div class="rapport-knoppen">
          <button id="download">Download mijn rapport</button>
          ${INLEVERLINK ? `<a class="knop" href="${esc(INLEVERLINK)}" target="_blank" rel="noopener">Rapport inleveren</a>` : ""}
          <button class="tweede" id="afmelden">Afmelden</button>
        </div>
      </div>`;
    app.querySelectorAll("[data-mod]").forEach((b) => (b.onclick = () => { st.module = b.dataset.mod; openStap = null; bewaar(); toonModule(); window.scrollTo(0, 0); }));
    app.querySelectorAll(".stap-kop").forEach((k) => (k.onclick = () => { const id = k.parentElement.dataset.id; openStap = openStap === id ? null : id; toonModule(); }));
    mod.stappen.forEach((s) => koppelStap(s, mod));
    document.getElementById("download").onclick = download;
    document.getElementById("afmelden").onclick = () => { if (confirm("Afmelden? Je werk blijft bewaard op deze computer. Download eerst je rapport als je op een andere computer verder wil werken.")) { st = null; sleutel = null; openStap = null; toonCode(); } };
    if (openStap) {
      const el = app.querySelector(`.stap[data-id="${CSS.escape(openStap)}"]`);
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function resultaatHTML(id) {
    const a = st.auto[id];
    if (!a) return "";
    return `<div class="resultaat r-${["nul", "een", "twee"][a.score]}"><b>Nagekeken: ${a.score}/2</b>${a.zelf ? " (zelfcontrole)" : ""}<ul>${a.fb.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>`;
  }

  function downloadsHTML(lijst) {
    return `<div class="downloads">${lijst.map((b, i) => `<button data-dl="${i}" class="${st.downloads[b.naam] ? "gedaan" : ""}">${st.downloads[b.naam] ? "✓" : "⬇️"} ${esc(b.naam)}</button>`).join("")}</div>`;
  }

  function stapHTML(s, mod) {
    const info = stapInfo(s.id);
    const isOpen = openStap === s.id;
    const a = st.auto[s.id];
    let extra = "";
    if (s.type === "download" || s.type === "prenten") extra = downloadsHTML(s.bestanden);
    if (s.type === "infoteksten") extra = INFODIAS.map((d, n) => `<div class="typtekst"><b>Dia ${n + 3}: ${esc(d.titel)}</b>${d.zinnen.map(esc).join("<br>")}<br><span class="klein-tekst">Prent: ${esc(d.prent)}</span></div>`).join("") + downloadsHTML(s.bestanden);
    if (s.type === "map") extra = inleverHTML(s, mod, `<label class="knop" for="map-${s.id}">📂 Kies mijn map Warme Kerst</label><input type="file" id="map-${s.id}" data-map webkitdirectory directory multiple hidden>`);
    if (s.type === "docx") extra = inleverHTML(s, mod, `<label class="knop" for="docx-${s.id}">📂 Kies mijn Word-bestand</label><input type="file" id="docx-${s.id}" data-docx accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>`);
    if (s.type === "pptx") extra = inleverHTML(s, mod, `<label class="knop" for="pptx-${s.id}">📂 Kies mijn PowerPoint-bestand</label><input type="file" id="pptx-${s.id}" data-pptx accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" hidden>`);
    return `
    <section class="kaart stap ${info.klaar ? "klaar" : ""} ${isOpen ? "open" : ""}" data-id="${s.id}">
      <div class="stap-kop" role="button" tabindex="0" aria-expanded="${isOpen}">
        <div class="stap-nr">${info.klaar ? "✓" : s.id}</div>
        <h3>${esc(s.titel)}</h3>
        ${s.nieuw ? '<span class="badge">Nieuw</span>' : ""}
        ${a ? `<span class="badge punt p${a.score}">${a.score}/2</span>` : info.klaar ? `<span class="badge ok">klaar ${tijd(info.klaar)}</span>` : ""}
      </div>
      <div class="stap-body">
        <ol class="uitleg">${s.uitleg.map((u, j) => (typeof u === "string" ? `<li>${u}</li>` : `<li>${u.t}${u.b && window.tekenBeeld ? window.tekenBeeld(u.b, s.id + "-" + (j + 1)) : ""}</li>`)).join("")}</ol>
        ${extra}
        ${s.tip ? `<div class="tip"><b>Tip:</b> ${s.tip}</div>` : ""}
        <div class="criterium"><b>Zo wordt dit nagekeken (2 punten):</b> ${esc(s.criterium)}</div>
        ${["map", "docx", "pptx"].includes(s.type) ? "" : resultaatHTML(s.id)}
        <div class="checks">
          <b>Controleer jezelf:</b>
          ${s.check.map((c, j) => `<label><input type="checkbox" data-check="${j}" ${info.checks[j] ? "checked" : ""} ${info.klaar ? "disabled" : ""}> <span>${esc(c)}</span></label>`).join("")}
        </div>
        ${info.klaar ? `<button class="tweede klein" data-heropen>Toch nog iets aanpassen</button>` : `<button data-klaar>Stap klaar</button> <span class="klein-tekst" data-hint></span>`}
      </div>
    </section>`;
  }

  function inleverHTML(s, mod, knop) {
    const c = st.controles[mod.id];
    const rij = (x) => { const a = st.auto[x.id]; if (!a) return ""; return `<tr><td><b>${x.id}</b> ${esc(x.titel)}</td><td class="sc p${a.score}">${a.score}/2</td><td>${a.fb.map(esc).join("<br>")}</td></tr>`; };
    return `<div class="inleveren">
      ${knop}
      <span class="klein-tekst" data-status></span>
      ${c ? `<p class="klein-tekst">Laatst nagekeken: ${tijd(c.datum)} · ${esc(c.bestand)}</p>
        <div class="tabel-scroll"><table class="score"><tr><th>Stap</th><th>Punten</th><th>Feedback</th></tr>${mod.stappen.map(rij).join("")}</table></div>` : ""}
    </div>`;
  }

  function scoorBijKlaar(s) {
    if (s.zelf) st.auto[s.id] = { score: 2, fb: ["Je hebt deze stap zelf afgevinkt."], zelf: true };
  }

  function bewaarUitslag(mod, res, bestand) {
    Object.entries(res).forEach(([id, x]) => (st.auto[id] = x));
    st.controles[mod.id] = { datum: new Date().toISOString(), bestand, score: modScore(mod) };
    bewaar(); toonModule();
  }

  function koppelStap(s, mod) {
    const el = app.querySelector(`.stap[data-id="${CSS.escape(s.id)}"]`);
    if (!el || !el.classList.contains("open")) return;
    const info = stapInfo(s.id);
    el.querySelectorAll("[data-check]").forEach((c) => (c.onchange = () => { info.checks[+c.dataset.check] = c.checked; bewaar(); }));
    el.querySelectorAll("[data-dl]").forEach((b) => (b.onclick = async () => { await downloadBestand(s.bestanden[+b.dataset.dl]); b.classList.add("gedaan"); b.textContent = "✓ " + s.bestanden[+b.dataset.dl].naam; }));
    const status = el.querySelector("[data-status]");
    const mapIn = el.querySelector("[data-map]");
    if (mapIn) mapIn.onchange = () => {
      const paden = [...mapIn.files].map((f) => f.webkitRelativePath || f.name).filter((p) => !/(^|\/)(desktop\.ini|thumbs\.db|\.ds_store)$/i.test(p));
      if (!paden.length) { status.textContent = "Ik zie geen bestanden. Kies de map Warme Kerst zelf (niet een lege map)."; return; }
      const res = NK.map(paden, st);
      bewaarUitslag(mod, res.stappen, `map ${res.hoofd} (${res.aantal} bestanden)`);
    };
    const docIn = el.querySelector("[data-docx]");
    if (docIn) docIn.onchange = async () => {
      const f = docIn.files[0]; if (!f) return;
      status.textContent = "Even geduld, de computer kijkt je document na …";
      try { const res = await NK.docx(await f.arrayBuffer(), f.name, st, mod.id); bewaarUitslag(mod, res.stappen, f.name); }
      catch (e) { status.textContent = "Dit bestand kan ik niet openen. Kies je .docx-bestand. Is het nog open in Word? Sluit Word en probeer opnieuw."; }
    };
    const pptIn = el.querySelector("[data-pptx]");
    if (pptIn) pptIn.onchange = async () => {
      const f = pptIn.files[0]; if (!f) return;
      status.textContent = "Even geduld, de computer kijkt je PowerPoint na …";
      try { const res = await NK.pptx(await f.arrayBuffer(), f.name, st); bewaarUitslag(mod, res.stappen, `${f.name} (${res.dias} dia's)`); }
      catch (e) { status.textContent = "Dit bestand kan ik niet openen. Kies je .pptx-bestand."; }
    };
    const knop = el.querySelector("[data-klaar]");
    if (knop) knop.onclick = () => {
      const hint = el.querySelector("[data-hint]");
      if (["map", "docx", "pptx"].includes(s.type) && !st.controles[mod.id]) { hint.textContent = "Laat eerst je werk nakijken met de knop hierboven."; return; }
      if (s.check.some((_, j) => !info.checks[j])) { hint.textContent = 'Vink eerst alles aan bij "Controleer jezelf".'; return; }
      scoorBijKlaar(s);
      info.klaar = new Date().toISOString();
      bewaar();
      const volgende = mod.stappen.find((x) => !(st.stappen[x.id] && st.stappen[x.id].klaar));
      openStap = volgende ? volgende.id : null;
      toonModule();
      if (!volgende) setTimeout(() => alert(`Dit onderdeel is klaar! Download nu je rapport en lever het in. Daarna ga je verder met het volgende onderdeel.`), 50);
    };
    const her = el.querySelector("[data-heropen]");
    if (her) her.onclick = () => { info.klaar = null; bewaar(); toonModule(); };
  }

  function download() {
    st.gedownload = new Date().toISOString();
    st.controlecode = NK.code(st);
    bewaar();
    const naam = `${st.klas}_Remediering_rapport_${st.naam}`.replace(/[^\wÀ-ÿ-]+/g, "_");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(st, null, 2)], { type: "application/json" }));
    a.download = naam + ".json";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  toonCode();
})();
