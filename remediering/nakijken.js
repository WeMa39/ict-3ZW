// Automatische nakijker voor de remediëring "Warme Kerst".
// 1) Windows Verkenner: controleert de namen van de mappen en bestanden die de leerling kiest.
// 2) Word: opent het .docx-bestand in de browser en controleert pagina-instelling en tabel.
// 3) PowerPoint: opent het .pptx-bestand en controleert dia's, koppelingen, audio en kiosk.
// Elke stap krijgt 0, 1 of 2 punten en een lijst met feedback.
// Er wordt niets verstuurd: alles gebeurt in de browser.
(function () {
  const NK = {};

  // ───────── Hulpjes ─────────
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘`´]/g, "'").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  const woorden = (t) => norm(t).replace(/[^a-z0-9' -]/g, " ").split(" ").filter(Boolean);
  const r = (score, fb) => ({ score, fb: fb || [] });
  const deel = (ok, totaal) => (ok >= totaal ? 2 : ok >= Math.ceil(totaal / 2) ? 1 : 0);
  const naamDelen = (naam) => woorden(naam).filter((w) => w.length > 1);
  const bevatNaam = (tekst, naam) => { const t = norm(tekst); const d = naamDelen(naam); return d.length > 0 && t.includes(d[0]) && (d.length < 2 || d.slice(1).some((x) => t.includes(x))); };
  const bevatVoornaam = (tekst, naam) => { const d = naamDelen(naam); return d.length > 0 && norm(tekst).includes(d[0]); };
  const lijkt = (a, b) => {
    const A = new Set(woorden(a)), B = new Set(woorden(b));
    if (!A.size || !B.size) return false;
    return [...B].filter((w) => A.has(w)).length / B.size >= 0.7;
  };
  const cm = (v, doel, marge) => v !== null && v !== undefined && Math.abs(v - doel) <= (marge ?? 0.12);
  const fmt = (v) => (v === null || v === undefined ? "?" : (Math.round(v * 100) / 100).toString().replace(".", ",")) + " cm";

  function naamCheck(bestand, st, deelNaam) {
    const bn = norm(bestand.replace(/\.(docx|pptx)$/i, ""));
    const kern = norm(deelNaam);
    const naamOk = bevatNaam(bn, st.naam);
    const klasOk = bn.startsWith(norm(st.klas));
    if (bn.includes(kern) && naamOk && klasOk) return r(2, ["Bestandsnaam is in orde."]);
    if (bn.includes(kern) && !naamOk) return r(1, [`In de bestandsnaam "${bestand}" vind ik de naam ${st.naam} niet. De afspraak is ${st.klas}_${deelNaam}_voornaam_achternaam.`]);
    if (bn.includes(kern)) return r(1, [`De bestandsnaam "${bestand}" begint niet met ${st.klas}. De afspraak is ${st.klas}_${deelNaam}_voornaam_achternaam.`]);
    return r(0, [`De bestandsnaam "${bestand}" volgt de afspraak niet: ${st.klas}_${deelNaam}_voornaam_achternaam.`]);
  }

  // ───────── 1) Windows Verkenner ─────────
  // paden: lijst van "Map/Submap/bestand.ext" zoals de browser ze geeft bij het kiezen van een map.
  NK.map = function (paden, st) {
    const R = {};
    const delen = paden.map((p) => p.split("/").filter(Boolean));
    const hoofd = delen[0] ? delen[0][0] : "";
    // bestanden per submap (genormaliseerd), alles onder de hoofdmap
    const inMap = {};
    const alle = [];
    delen.forEach((d) => {
      const sub = d.length > 2 ? norm(d[1]) : "";
      const bestand = norm(d[d.length - 1]);
      (inMap[sub] = inMap[sub] || []).push(bestand);
      alle.push({ sub, bestand, diep: d.length });
    });
    const heeft = (sub, naam) => (inMap[norm(sub)] || []).some((b) => b === norm(naam) || b === norm(naam) + "." + norm(naam).split(".").pop());
    const dubbeleExt = (sub, naam) => (inMap[norm(sub)] || []).some((b) => b === norm(naam) + "." + norm(naam).split(".").pop());

    // V2: hoofdmap en submappen
    {
      const fb = []; let ok = 0;
      const h = norm(hoofd);
      if (h.includes("warme kerst") && bevatNaam(h, st.naam)) ok++;
      else if (h.includes("warme kerst")) fb.push(`Je hoofdmap heet "${hoofd}", maar ik vind er de naam ${st.naam} niet in. De afspraak is ${st.klas}_Warme Kerst_voornaam_achternaam.`);
      else fb.push(`Je hoofdmap heet "${hoofd}". De afspraak is ${st.klas}_Warme Kerst_voornaam_achternaam. Kies je map, niet een submap.`);
      const subs = ["Affiches", "Foto's", "Lijsten", "Planning", "Brieven"];
      const mist = subs.filter((s) => !inMap[norm(s)]);
      if (!mist.length) ok++;
      else fb.push(`Ik vind deze mappen niet (of ze zijn leeg): ${mist.join(", ")}. Let op de schrijfwijze.`);
      R.V2 = r(ok, fb.length ? fb : ["Hoofdmap en 5 submappen in orde."]);
    }
    // V3: verplaatsen
    {
      const doelen = [["Affiches", "Affiche kerstactie.docx"], ["Affiches", "Flyer voedselbank.docx"], ["Lijsten", "Boodschappenlijst.txt"], ["Lijsten", "Takenlijst.txt"], ["Planning", "Planning december.txt"]];
      const fb = []; let ok = 0;
      doelen.forEach(([m, b]) => { if (heeft(m, b)) ok++; else fb.push(`${b} staat niet in de map ${m}.`); });
      const fotos = (inMap[norm("Foto's")] || []).filter((b) => b.endsWith(".png")).length;
      if (fotos >= 3) ok++; else fb.push(`In de map Foto's staan ${fotos} foto's, het moeten er 3 zijn.`);
      const losse = alle.filter((x) => x.diep === 2).map((x) => x.bestand);
      if (losse.length) fb.push(`Deze bestanden staan los in je hoofdmap, niet in een submap: ${losse.join(", ")}.`);
      R.V3 = r(deel(ok - (losse.length ? 1 : 0), 6), fb.length ? fb : ["Alle bestanden staan in de juiste map."]);
    }
    // V4: hernoemen
    {
      const namen = ["Kerstboom.png", "Kerstpakket.png", "Vrijwilligers.png"];
      const fb = []; let ok = 0;
      namen.forEach((n) => {
        if (heeft("Foto's", n)) { ok++; if (dubbeleExt("Foto's", n)) fb.push(`${n} heet eigenlijk ${n}.png: typ alleen de naam, zonder .png.`); }
        else fb.push(`Ik vind ${n} niet in de map Foto's.`);
      });
      const oud = (inMap[norm("Foto's")] || []).filter((b) => b.startsWith("img_"));
      if (oud.length) fb.push(`Deze foto's hebben nog hun oude naam: ${oud.join(", ")}.`);
      R.V4 = r(deel(ok, 3), fb.length ? fb : ["De 3 foto's hebben een duidelijke naam."]);
    }
    // V5: kopiëren
    {
      const a = heeft("Lijsten", "Takenlijst.txt"), b = heeft("Planning", "Takenlijst.txt");
      R.V5 = a && b ? r(2, ["Takenlijst.txt staat in Lijsten en in Planning."]) : r(a || b ? 1 : 0, [a ? "Takenlijst.txt staat niet in Planning. Kopieer en plak hem daar." : b ? "Takenlijst.txt staat niet meer in Lijsten. Je hebt geknipt in plaats van gekopieerd." : "Ik vind Takenlijst.txt niet."]);
    }
    // V6: verwijderen
    {
      const weg = ["Boodschappenlijst - kopie.txt", "WINACTIE gratis gsm.txt"];
      const nog = weg.filter((w) => alle.some((x) => x.bestand.startsWith(norm(w).replace(/\.txt$/, ""))));
      if (alle.length < 6) R.V6 = r(0, ["Er staan nog te weinig bestanden in je map. Doe eerst de vorige stappen."]);
      else R.V6 = r(2 - nog.length, nog.length ? nog.map((n) => `${n} staat nog in je map. Verwijder het.`) : ["De overbodige bestanden zijn weg."]);
    }
    // V7: terugzetten
    R.V7 = heeft("Planning", "Planning december.txt") ? r(2, ["Planning december.txt staat terug in Planning."]) : r(0, ["Planning december.txt staat niet in Planning. Zet het terug uit de Prullenbak."]);
    // V8: nieuw Word-document
    {
      const ok = heeft("Brieven", "Bedankbrief.docx");
      const ergens = alle.some((x) => x.bestand.startsWith("bedankbrief"));
      R.V8 = ok ? r(2, ["Bedankbrief.docx staat in Brieven."]) : ergens ? r(1, ["Bedankbrief staat niet in de map Brieven, of het is geen Word-document."]) : r(0, ["Ik vind geen Word-document Bedankbrief in de map Brieven."]);
    }
    R.V9 = r(2, ["Ingeleverd."]);
    return { stappen: R, hoofd, aantal: paden.length };
  };

  // ───────── XML-hulpjes ─────────
  const EMU_CM = 360000, TW_CM = 566.93;
  const xml = (s) => new DOMParser().parseFromString(s, "application/xml");
  const tags = (el, naam) => (el ? Array.from(el.getElementsByTagName(naam)) : []);
  const kind = (el, naam) => (el ? Array.from(el.children).find((c) => c.tagName === naam) : undefined);
  const kinderen = (el, naam) => (el ? Array.from(el.children).filter((c) => c.tagName === naam) : []);
  const att = (el, naam) => (el ? el.getAttribute(naam) : null);
  function pad(basis, doel) {
    if (doel.startsWith("/")) return doel.slice(1);
    const d = basis.split("/"); d.pop();
    for (const x of doel.split("/")) { if (x === "..") d.pop(); else if (x !== ".") d.push(x); }
    return d.join("/");
  }
  async function lees(zip, p) { const f = zip.file(p); return f ? f.async("string") : null; }
  async function rels(zip, p) {
    const map = {};
    const i = p.lastIndexOf("/");
    const s = await lees(zip, p.slice(0, i) + "/_rels/" + p.slice(i + 1) + ".rels");
    if (!s) return map;
    tags(xml(s), "Relationship").forEach((rel) => {
      map[rel.getAttribute("Id")] = { type: rel.getAttribute("Type") || "", doel: rel.getAttribute("TargetMode") === "External" ? rel.getAttribute("Target") : pad(p, rel.getAttribute("Target")) };
    });
    return map;
  }
  const relVanType = (m, deelNaam) => Object.values(m).find((x) => x.type.endsWith("/" + deelNaam));

  // Kleuren: helderheid 0 (zwart) tot 1 (wit)
  function helder(hex) {
    if (!hex || !/^[0-9a-f]{6}$/i.test(hex)) return null;
    const [R, G, B] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.299 * R + 0.587 * G + 0.114 * B;
  }
  const isRood = (hex) => { if (!/^[0-9a-f]{6}$/i.test(hex || "")) return false; const [R, G, B] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)); return R > G + 40 && R > B + 40; };
  const isGroen = (hex) => { if (!/^[0-9a-f]{6}$/i.test(hex || "")) return false; const [R, G, B] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)); return G > R + 20 && G >= B - 10; };

  // ───────── 2) Word openen ─────────
  const aan = (el) => !!el && !["0", "false", "off"].includes(att(el, "w:val") || "");
  async function openDocx(buf) {
    if (!window.JSZip) throw new Error("JSZip ontbreekt");
    const zip = await JSZip.loadAsync(buf);
    const docXml = await lees(zip, "word/document.xml");
    if (!docXml) throw new Error("Dit is geen Word-bestand.");
    const doc = xml(docXml);
    const body = tags(doc, "w:body")[0];
    // Standaardwaarden uit styles.xml
    const stylesXml = await lees(zip, "word/styles.xml");
    const styles = stylesXml ? xml(stylesXml) : null;
    let stdSz = 11;
    const dd = styles && tags(styles, "w:rPrDefault")[0];
    const ddSz = dd && tags(dd, "w:sz")[0];
    if (ddSz) stdSz = +att(ddSz, "w:val") / 2;
    const normalStyle = styles && tags(styles, "w:style").find((s) => att(s, "w:type") === "paragraph" && att(s, "w:default") === "1");
    const nSz = normalStyle && tags(normalStyle, "w:sz")[0];
    if (nSz) stdSz = +att(nSz, "w:val") / 2;
    const tabelStijlRanden = (id) => {
      const s = styles && tags(styles, "w:style").find((x) => att(x, "w:styleId") === id);
      return s ? kind(kind(s, "w:tblPr"), "w:tblBorders") : null;
    };

    // Pagina
    const sect = tags(body, "w:sectPr").pop();
    const pgSz = kind(sect, "w:pgSz"), pgMar = kind(sect, "w:pgMar");
    const pagina = {
      b: pgSz ? +att(pgSz, "w:w") / TW_CM : null, h: pgSz ? +att(pgSz, "w:h") / TW_CM : null,
      orient: att(pgSz, "w:orient") || "",
      boven: pgMar ? Math.abs(+att(pgMar, "w:top")) / TW_CM : null, onder: pgMar ? Math.abs(+att(pgMar, "w:bottom")) / TW_CM : null,
      links: pgMar ? +(att(pgMar, "w:left") ?? att(pgMar, "w:start")) / TW_CM : null, rechts: pgMar ? +(att(pgMar, "w:right") ?? att(pgMar, "w:end")) / TW_CM : null,
    };

    // Tabel (de eerste tabel op het hoogste niveau)
    const tbl = kinderen(body, "w:tbl")[0];
    let tabel = null;
    if (tbl) {
      const tblPr = kind(tbl, "w:tblPr");
      const kolommen = kinderen(kind(tbl, "w:tblGrid"), "w:gridCol").map((g) => +att(g, "w:w") / TW_CM);
      const stijlId = att(kind(tblPr, "w:tblStyle"), "w:val");
      const randen = {};
      const zet = (el) => { if (el) Array.from(el.children).forEach((c) => { const n = c.tagName.split(":")[1]; randen[n === "start" ? "left" : n === "end" ? "right" : n] = c; }); };
      zet(stijlId && tabelStijlRanden(stijlId));
      zet(kind(tblPr, "w:tblBorders"));
      const rijen = [];
      kinderen(tbl, "w:tr").forEach((tr, ri) => {
        const trPr = kind(tr, "w:trPr");
        const th = kind(trPr, "w:trHeight");
        const rij = { hoogte: th ? +att(th, "w:val") / TW_CM : null, hRule: att(th, "w:hRule") || "atLeast", cellen: [] };
        let col = 0;
        const gb = kind(trPr, "w:gridBefore"); if (gb) col += +att(gb, "w:val");
        kinderen(tr, "w:tc").forEach((tc) => {
          const tcPr = kind(tc, "w:tcPr");
          const span = +(att(kind(tcPr, "w:gridSpan"), "w:val") || 1);
          const vm = kind(tcPr, "w:vMerge");
          const vMerge = vm ? (att(vm, "w:val") === "restart" ? "restart" : "cont") : null;
          const shd = kind(tcPr, "w:shd");
          const fill = shd && att(shd, "w:fill") && att(shd, "w:fill") !== "auto" ? att(shd, "w:fill").toUpperCase() : null;
          const tcB = {};
          const tb = kind(tcPr, "w:tcBorders");
          if (tb) Array.from(tb.children).forEach((c) => { const n = c.tagName.split(":")[1]; tcB[n === "start" ? "left" : n === "end" ? "right" : n] = c; });
          const paras = kinderen(tc, "w:p").map((p) => {
            const pPr = kind(p, "w:pPr");
            const jc = att(kind(pPr, "w:jc"), "w:val") || "";
            const runs = tags(p, "w:r").map((rn) => {
              const rPr = kind(rn, "w:rPr");
              const sz = kind(rPr, "w:sz");
              return {
                t: tags(rn, "w:t").map((t) => t.textContent).join(""),
                b: aan(kind(rPr, "w:b")), i: aan(kind(rPr, "w:i")),
                sz: sz ? +att(sz, "w:val") / 2 : stdSz,
                kleur: (att(kind(rPr, "w:color"), "w:val") || "").toUpperCase(),
                beeld: tags(rn, "w:drawing").length > 0 || tags(rn, "w:pict").length > 0,
              };
            });
            return { jc, runs, tekst: runs.map((x) => x.t).join("") };
          });
          const beelden = tags(tc, "w:drawing").map((d) => {
            const ext = tags(d, "wp:extent")[0];
            return { b: ext ? +att(ext, "cx") / EMU_CM : null, h: ext ? +att(ext, "cy") / EMU_CM : null, anker: tags(d, "wp:anchor").length > 0 };
          });
          rij.cellen.push({
            c0: col, c1: col + span - 1, r0: ri, vMerge, fill,
            vAlign: att(kind(tcPr, "w:vAlign"), "w:val") || "top",
            richting: att(kind(tcPr, "w:textDirection"), "w:val") || "",
            randen: tcB, paras, beelden,
            tekst: paras.map((p) => p.tekst).join("\n").trim(),
          });
          col += span;
        });
        rij.kolommen = col;
        rijen.push(rij);
      });
      // Samengevoegde blokken (verticaal)
      rijen.forEach((rij, ri) => rij.cellen.forEach((c) => {
        c.r1 = ri;
        if (c.vMerge === "cont" && ri > 0) {
          const boven = rijen[ri - 1].cellen.find((x) => x.c0 === c.c0);
          c.blok = boven ? boven.blok || boven : null;
        }
        if (c.blok) { c.blok.r1 = ri; c.blok.deelCellen = (c.blok.deelCellen || [c.blok]).concat([c]); }
      }));
      tabel = { kolommen, rijen, randen, aantalKol: Math.max(kolommen.length, ...rijen.map((x) => x.kolommen)) };
    }
    return { pagina, tabel, stdSz };
  }

  // Een cel (of blok) op positie rij r, kolom c
  const celOp = (T, rIdx, c) => {
    const cel = T.rijen[rIdx] && T.rijen[rIdx].cellen.find((x) => x.c0 <= c && c <= x.c1);
    return cel ? cel.blok || cel : null;
  };
  const blokCellen = (blok) => blok.deelCellen || [blok];
  const blokTekst = (blok) => blokCellen(blok).map((c) => c.tekst).join("\n").trim();
  const blokParas = (blok) => blokCellen(blok).flatMap((c) => c.paras).filter((p) => p.tekst.trim() || p.runs.some((x) => x.beeld));
  const blokBeelden = (blok) => blokCellen(blok).flatMap((c) => c.beelden);
  const gecentreerdH = (blok) => { const ps = blokParas(blok); return ps.length > 0 && ps.every((p) => p.jc === "center"); };
  const gecentreerdV = (blok) => blok.vAlign === "center";
  const tekstRuns = (blok) => blokParas(blok).flatMap((p) => p.runs).filter((x) => x.t.trim());

  // Randen: is er een zichtbare lijn op een zijde van een cel?
  const RAND_UIT = ["nil", "none"];
  function rand(T, cel, zijde, rIdx) {
    const eigen = cel.randen[zijde];
    if (eigen) return eigen;
    const isRandBuiten = (zijde === "top" && rIdx === 0) || (zijde === "bottom" && rIdx === T.rijen.length - 1) || (zijde === "left" && cel.c0 === 0) || (zijde === "right" && cel.c1 === T.aantalKol - 1);
    if (isRandBuiten) return T.randen[zijde];
    return T.randen[zijde === "top" || zijde === "bottom" ? "insideH" : "insideV"];
  }
  const zichtbaar = (b) => !!b && !RAND_UIT.includes(att(b, "w:val") || "");
  const STIPPEL = ["dotted", "dashed", "dashSmallGap", "dotDash", "dotDotDash", "dashDotStroked"];
  // Alle randen van de tabel, per randsegment: { buiten: bool, rand: element }
  function randSegmenten(T) {
    const seg = [];
    T.rijen.forEach((rij, ri) => rij.cellen.forEach((cel) => {
      ["top", "bottom", "left", "right"].forEach((z) => {
        // Binnen een verticaal samengevoegd blok is er geen echte rand
        if (z === "bottom" && cel.vMerge && ri < T.rijen.length - 1) { const onder = T.rijen[ri + 1].cellen.find((x) => x.c0 === cel.c0); if (onder && onder.vMerge === "cont") return; }
        if (z === "top" && cel.vMerge === "cont") return;
        const buiten = (z === "top" && ri === 0) || (z === "bottom" && ri === T.rijen.length - 1) || (z === "left" && cel.c0 === 0) || (z === "right" && cel.c1 === T.aantalKol - 1);
        seg.push({ buiten, rand: rand(T, cel, z, ri), cel, z, ri });
      });
    }));
    return seg;
  }

  function kijkDocxNa(D, st, soort, bestandsnaam) {
    const R = {};
    const P = D.pagina, T = D.tabel;
    const geenTabel = (ids) => ids.forEach((id) => (R[id] = r(0, ["Ik vind nog geen tabel in je document."])));
    const margesOk = () => {
      const fb = []; let ok = 0;
      [["boven", P.boven], ["onder", P.onder], ["links", P.links], ["rechts", P.rechts]].forEach(([n, v]) => { if (cm(v, MARGES[n], 0.06)) ok++; else fb.push(`Marge ${n} is ${fmt(v)}, moet ${fmt(MARGES[n])} zijn.`); });
      return { ok, fb };
    };
    const liggend = P.orient === "landscape" || (P.b && P.h && P.b > P.h);

    if (soort === "A") {
      R.A1 = naamCheck(bestandsnaam, st, "Uitnodiging Warme Kerst");
      R.A2 = liggend ? r(2, ["Het blad staat liggend."]) : r(0, ["Het blad staat nog staand. Kies Indeling → Afdrukstand → Liggend."]);
      { const m = margesOk(); R.A3 = r(deel(m.ok, 4), m.fb.length ? m.fb : ["De marges zijn juist."]); }
      if (!T) { geenTabel(["A4", "A5", "A6", "A7", "A8", "A9", "A10"]); R.A11 = r(2, ["Ingeleverd."]); return R; }
      // A4
      {
        const fb = []; let ok = 0;
        if (T.aantalKol === 3 && T.rijen.length === 4) ok++; else fb.push(`Je tabel heeft ${T.aantalKol} kolommen en ${T.rijen.length} rijen, het moeten er 3 en 4 zijn.`);
        const doel = [8, 9, 8];
        const goed = doel.filter((d, i) => cm(T.kolommen[i], d)).length;
        if (goed === 3) ok++; else fb.push(`Kolombreedtes nu: ${T.kolommen.map(fmt).join(" – ")}. Moeten zijn: 8 – 9 – 8 cm.`);
        R.A4 = r(ok, fb.length ? fb : ["Tabel en kolombreedtes in orde."]);
      }
      // A5
      {
        const blok = celOp(T, 0, 0);
        const fb = []; let ok = 0;
        if (blok && blok.r1 - blok.r0 >= 3) ok++; else fb.push("De 4 cellen van kolom 1 zijn nog niet samengevoegd.");
        const bl = blok ? blokBeelden(blok) : [];
        if (bl.length && cm(bl[0].b, 7, 0.15)) ok++; else fb.push(bl.length ? `De prent is ${fmt(bl[0].b)} breed, dat moet 7 cm zijn.` : "Er staat nog geen prent in kolom 1.");
        if (bl.length && gecentreerdH(blok) && gecentreerdV(blok) && !bl[0].anker) ok++; else if (bl.length) fb.push("Zet de prent horizontaal én verticaal in het midden van de cel (Indeling van tabel → Uitlijning → Centreren).");
        R.A5 = r(deel(ok, 3), fb.length ? fb : ["Kolom 1 met prent in orde."]);
      }
      // A6
      {
        const blok = celOp(T, 0, 1);
        const fb = []; let ok = 0;
        if (blok && blok.c1 >= 2 && blok.c0 === 1) ok++; else fb.push("Voeg in rij 1 de cellen van kolom 2 en 3 samen.");
        const ps = blok ? blokParas(blok).map((p) => norm(p.tekst)) : [];
        const wk = ps.findIndex((p) => p.includes("warme kerst")), ui = ps.findIndex((p) => p.includes("uitnodiging"));
        if (wk >= 0 && ui > wk) ok++; else fb.push("Typ Warme Kerst en daaronder Uitnodiging in de titelcel (op 2 regels).");
        const runs = blok ? tekstRuns(blok) : [];
        if (runs.length && runs.every((x) => x.sz >= 28)) ok++; else fb.push(`Maak de titel minstens 28 pt${runs.length ? ` (nu ${Math.min(...runs.map((x) => x.sz))} pt)` : ""}.`);
        if (blok && gecentreerdH(blok) && gecentreerdV(blok)) ok++; else fb.push("Zet de titel horizontaal én verticaal in het midden.");
        if (cm(T.rijen[0].hoogte, 4, 0.1)) ok++; else fb.push(`Rij 1 is ${T.rijen[0].hoogte ? fmt(T.rijen[0].hoogte) : "nog niet ingesteld"}, moet 4 cm zijn.`);
        R.A6 = r(deel(ok, 5), fb.length ? fb : ["Titel in orde."]);
      }
      // A7
      {
        const fb = []; let ok = 0;
        const c = (ri, ci) => celOp(T, ri, ci);
        const vr2 = c(1, 1), an2 = c(1, 2), vr3 = c(2, 1), an3 = c(2, 2);
        const t = (b) => (b ? norm(blokTekst(b)) : "");
        if (t(vr2).includes("wanneer") && t(an2).includes("18 december") && t(vr3).includes("waar") && t(an3).includes("f0.21")) ok++;
        else fb.push("Controleer de teksten in rij 2 en 3: Wanneer? / vrijdag 18 december – 12.10 uur en Waar? / refter – lokaal F0.21.");
        const vet = [vr2, vr3].filter((b) => b && tekstRuns(b).length && tekstRuns(b).every((x) => x.b)).length;
        if (vet === 2) ok++; else fb.push("Maak Wanneer? en Waar? vet.");
        const h = [1, 2].filter((i) => T.rijen[i] && cm(T.rijen[i].hoogte, 2, 0.1)).length;
        if (h === 2) ok++; else fb.push("Zet de hoogte van rij 2 en 3 op 2 cm.");
        const midden = [vr2, an2, vr3, an3].filter((b) => b && gecentreerdV(b)).length;
        if (midden === 4) ok++; else fb.push("Zet de tekst in rij 2 en 3 verticaal in het midden.");
        R.A7 = r(deel(ok, 4), fb.length ? fb : ["Wanneer en waar: in orde."]);
      }
      // A8
      {
        const blok = celOp(T, 3, 1);
        const fb = []; let ok = 0;
        if (blok && blok.c0 === 1 && blok.c1 >= 2) ok++; else fb.push("Voeg in rij 4 de cellen van kolom 2 en 3 samen.");
        if (blok && norm(blokTekst(blok)).includes("houdbaar product")) ok++; else fb.push("Typ de zin: Breng een houdbaar product mee voor de voedselbank!");
        const runs = blok ? tekstRuns(blok) : [];
        if (runs.length && runs.every((x) => x.i)) ok++; else fb.push("Maak de zin cursief.");
        if (blok && gecentreerdH(blok) && gecentreerdV(blok)) ok++; else fb.push("Zet de zin horizontaal én verticaal in het midden.");
        R.A8 = r(deel(ok, 4), fb.length ? fb : ["De oproep is in orde."]);
      }
      // A9
      {
        const blok = celOp(T, 0, 1);
        const fb = []; let ok = 0;
        if (blok && blok.fill && isRood(blok.fill) && helder(blok.fill) < 0.6) ok++; else fb.push(blok && blok.fill ? "De opvulkleur van de titelcel is niet donkerrood." : "Geef de titelcel een donkerrode opvulkleur.");
        const runs = blok ? tekstRuns(blok) : [];
        if (runs.length && runs.every((x) => x.kleur === "FFFFFF")) ok++; else fb.push("Maak de titel wit.");
        R.A9 = r(ok, fb.length ? fb : ["Donkerrode titelcel met witte tekst."]);
      }
      // A10
      {
        const seg = randSegmenten(T);
        const buitenUit = seg.filter((s) => s.buiten && !zichtbaar(s.rand)).length;
        const binnenAan = seg.filter((s) => !s.buiten && zichtbaar(s.rand)).length;
        const fb = [];
        if (buitenUit) fb.push("Niet alle buitenranden zijn zichtbaar. Kies Randen → Buitenranden.");
        if (binnenAan) fb.push("Er staan nog lijnen binnenin de tabel. Kies eerst Randen → Geen rand en daarna Buitenranden.");
        R.A10 = r((buitenUit ? 0 : 1) + (binnenAan ? 0 : 1), fb.length ? fb : ["Alleen de buitenranden zijn zichtbaar."]);
      }
      R.A11 = r(2, ["Ingeleverd."]);
      return R;
    }

    // ── Memoriespel ──
    R.B1 = naamCheck(bestandsnaam, st, "Kerstmemorie");
    {
      const fb = []; let ok = 0;
      if (!liggend) ok++; else fb.push("Het blad moet staand staan.");
      if (P.b && P.h && cm(Math.min(P.b, P.h), 21, 0.2) && cm(Math.max(P.b, P.h), 29.7, 0.2)) ok++; else fb.push("Het papierformaat is geen A4.");
      const m = margesOk(); ok += m.ok; fb.push(...m.fb);
      R.B2 = r(deel(ok, 6), fb.length ? fb : ["Staand, A4 en de juiste marges."]);
    }
    if (!T) { geenTabel(["B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10"]); R.B11 = r(2, ["Ingeleverd."]); return R; }
    {
      const fb = []; let ok = 0;
      if (T.aantalKol === 5 && T.rijen.length === 4) ok++; else fb.push(`Je tabel heeft ${T.aantalKol} kolommen en ${T.rijen.length} rijen, het moeten er 5 en 4 zijn.`);
      const doel = [1.5, 3.5, 3.5, 3.5, 3.5];
      if (doel.every((d, i) => cm(T.kolommen[i], d))) ok++; else fb.push(`Kolombreedtes nu: ${T.kolommen.map(fmt).join(" – ")}. Moeten zijn: 1,5 – 3,5 – 3,5 – 3,5 – 3,5 cm.`);
      R.B3 = r(ok, fb.length ? fb : ["Tabel en kolombreedtes in orde."]);
    }
    {
      const goed = T.rijen.filter((x) => cm(x.hoogte, 3.5, 0.1)).length;
      R.B4 = r(deel(goed, 4), goed === 4 ? ["Alle rijen zijn 3,5 cm hoog."] : [`${4 - goed} rij(en) zijn nog niet 3,5 cm hoog.`]);
    }
    const titel = celOp(T, 0, 0);
    {
      const fb = []; let ok = 0;
      if (titel && titel.r1 - titel.r0 >= 3) ok++; else fb.push("Voeg de 4 cellen van kolom 1 samen.");
      if (titel && norm(blokTekst(titel)).replace(/\s/g, "").includes("kerstmemorie")) ok++; else fb.push("Typ KERSTMEMORIE in kolom 1.");
      if (titel && titel.richting === "btLr") ok++; else fb.push(titel && titel.richting ? "De tekst loopt van boven naar onder. Klik nog eens op Tekstrichting tot hij van onder naar boven loopt." : "Wijzig de tekstrichting: van onder naar boven.");
      const runs = titel ? tekstRuns(titel) : [];
      if (runs.length && runs.every((x) => x.b && Math.abs(x.sz - 20) < 0.6)) ok++; else fb.push("Maak KERSTMEMORIE vet en 20 pt.");
      if (titel && gecentreerdH(titel) && gecentreerdV(titel)) ok++; else fb.push("Zet KERSTMEMORIE horizontaal én verticaal in het midden.");
      R.B5 = r(deel(ok, 5), fb.length ? fb : ["De titel in kolom 1 is in orde."]);
    }
    const kaart = (ri, ci) => celOp(T, ri, ci);
    const prentKaarten = [0, 1].flatMap((ri) => [1, 2, 3, 4].map((ci) => kaart(ri, ci))).filter(Boolean);
    const woordKaarten = [2, 3].flatMap((ri) => [1, 2, 3, 4].map((ci) => kaart(ri, ci))).filter(Boolean);
    {
      const fb = []; let ok = 0;
      const met = prentKaarten.filter((k) => blokBeelden(k).length === 1).length;
      if (met === 8) ok++; else fb.push(`In ${met} van de 8 vakjes van rij 1 en 2 staat precies 1 prent.`);
      const hoog = prentKaarten.filter((k) => blokBeelden(k).length && cm(blokBeelden(k)[0].h, 2.5, 0.12)).length;
      if (hoog === 8) ok++; else fb.push(`${8 - hoog} prent(en) zijn niet 2,5 cm hoog.`);
      const mid = prentKaarten.filter((k) => blokBeelden(k).length && gecentreerdH(k) && gecentreerdV(k)).length;
      if (mid === 8) ok++; else fb.push(`${8 - mid} prent(en) staan niet horizontaal én verticaal in het midden.`);
      R.B6 = r(deel(ok, 3), fb.length ? fb : ["De 8 prenten zijn in orde."]);
    }
    {
      const fb = []; let ok = 0;
      const gevonden = woordKaarten.map((k) => norm(blokTekst(k)));
      const juist = MEMO.filter((m) => gevonden.includes(norm(m.woord))).length;
      if (juist === 8) ok++; else fb.push(`${juist} van de 8 woorden staan juist gespeld in rij 3 en 4. Kijk naar de lijst.`);
      const opmaak = woordKaarten.filter((k) => tekstRuns(k).length && tekstRuns(k).every((x) => x.b && Math.abs(x.sz - 15) < 0.6)).length;
      if (opmaak >= 8) ok++; else fb.push(`${8 - opmaak} woord(en) zijn nog niet vet en 15 pt.`);
      const mid = woordKaarten.filter((k) => gecentreerdH(k) && gecentreerdV(k)).length;
      if (mid >= 8) ok++; else fb.push(`${8 - mid} woord(en) staan niet horizontaal én verticaal in het midden.`);
      R.B7 = r(deel(ok, 3), fb.length ? fb : ["De 8 woorden zijn in orde."]);
    }
    {
      const fb = []; let ok = 0;
      if (titel && titel.fill && helder(titel.fill) < 0.6 && isGroen(titel.fill)) ok++; else fb.push("Geef kolom 1 een donkergroene opvulkleur.");
      const runs = titel ? tekstRuns(titel) : [];
      if (runs.length && runs.every((x) => x.kleur === "FFFFFF")) ok++; else fb.push("Maak KERSTMEMORIE wit.");
      const licht = (ks) => ks.length && ks.every((k) => k.fill && helder(k.fill) > 0.65 && k.fill !== "FFFFFF");
      const kleurA = prentKaarten[0] && prentKaarten[0].fill, kleurB = woordKaarten[0] && woordKaarten[0].fill;
      if (licht(prentKaarten) && prentKaarten.every((k) => k.fill === kleurA)) ok++; else fb.push("Geef alle prentkaartjes (rij 1 en 2) dezelfde lichte opvulkleur.");
      if (licht(woordKaarten) && woordKaarten.every((k) => k.fill === kleurB) && kleurA !== kleurB) ok++; else fb.push("Geef alle woordkaartjes (rij 3 en 4) dezelfde lichte opvulkleur, een andere dan de prentkaartjes.");
      R.B8 = r(deel(ok, 4), fb.length ? fb : ["De kleuren zijn in orde."]);
    }
    {
      const seg = randSegmenten(T);
      const binnen = seg.filter((s) => !s.buiten);
      const stip = binnen.filter((s) => zichtbaar(s.rand) && STIPPEL.includes(att(s.rand, "w:val"))).length;
      const dik = binnen.filter((s) => zichtbaar(s.rand) && Math.abs(+att(s.rand, "w:sz") - 12) <= 2).length;
      const fb = [];
      if (stip < binnen.length) fb.push("Niet alle binnenranden zijn stippellijnen.");
      if (dik < binnen.length) fb.push("Niet alle binnenranden zijn 1½ pt dik.");
      R.B9 = r((stip === binnen.length ? 1 : 0) + (dik === binnen.length ? 1 : 0), fb.length ? fb : ["Alle binnenranden zijn stippellijnen van 1½ pt."]);

      const buiten = seg.filter((s) => s.buiten);
      const doorlopend = buiten.filter((s) => zichtbaar(s.rand) && att(s.rand, "w:val") === "single").length;
      const dikB = buiten.filter((s) => zichtbaar(s.rand) && Math.abs(+att(s.rand, "w:sz") - 18) <= 2).length;
      const fb2 = [];
      if (doorlopend < buiten.length) fb2.push("Niet alle buitenranden zijn een doorlopende lijn.");
      if (dikB < buiten.length) fb2.push("Niet alle buitenranden zijn 2¼ pt dik.");
      R.B10 = r((doorlopend === buiten.length ? 1 : 0) + (dikB === buiten.length ? 1 : 0), fb2.length ? fb2 : ["De buitenrand is doorlopend en 2¼ pt."]);
    }
    R.B11 = r(2, ["Ingeleverd."]);
    return R;
  }

  NK.docx = async function (buf, bestandsnaam, st, soort) {
    const D = await openDocx(buf);
    return { stappen: kijkDocxNa(D, st, soort, bestandsnaam), tabel: D.tabel ? `${D.tabel.aantalKol}×${D.tabel.rijen.length}` : "geen" };
  };

  // ───────── 3) PowerPoint openen ─────────
  const ptekst = (el) => tags(el, "a:t").map((t) => t.textContent).join(" ").replace(/\s+/g, " ").trim();
  async function openPptx(buf) {
    if (!window.JSZip) throw new Error("JSZip ontbreekt");
    const zip = await JSZip.loadAsync(buf);
    const presXml = await lees(zip, "ppt/presentation.xml");
    if (!presXml) throw new Error("Dit is geen PowerPoint-bestand.");
    const pres = xml(presXml);
    const presRels = await rels(zip, "ppt/presentation.xml");
    const paden = tags(pres, "p:sldId").map((s) => presRels[s.getAttribute("r:id")]?.doel).filter(Boolean);
    const props = (await lees(zip, "ppt/presProps.xml")) || "";
    const kiosk = /<p:kiosk\b/.test(props);
    let themaNaam = "";
    const master = relVanType(presRels, "slideMaster");
    if (master) {
      const th = relVanType(await rels(zip, master.doel), "theme");
      const ts = th && (await lees(zip, th.doel));
      if (ts) themaNaam = xml(ts).documentElement.getAttribute("name") || "";
    }
    const dias = [];
    for (let i = 0; i < paden.length; i++) {
      const p = paden[i];
      const doc = xml(await lees(zip, p));
      const rm = await rels(zip, p);
      const layoutRel = relVanType(rm, "slideLayout");
      let layoutType = "";
      if (layoutRel) { const ls = await lees(zip, layoutRel.doel); if (ls) layoutType = xml(ls).documentElement.getAttribute("type") || ""; }
      const doelVan = (h) => {
        const act = h.getAttribute("action") || "";
        const rid = h.getAttribute("r:id");
        if (act.includes("hlinksldjump") && rid && rm[rid]) return paden.indexOf(rm[rid].doel);
        if (act.includes("jump=lastslideviewed")) return "laatst";
        if (act.includes("jump=nextslide")) return i + 1;
        if (act.includes("jump=previousslide")) return i - 1;
        if (act.includes("jump=firstslide")) return 0;
        if (act.includes("jump=lastslide")) return paden.length - 1;
        return null;
      };
      const vormen = [];
      let titel = "", ondertitel = "", body = [];
      const spTree = tags(doc, "p:spTree")[0];
      const verzamel = (el) => {
        if (el.tagName === "p:grpSp") { Array.from(el.children).forEach(verzamel); return; }
        if (el.tagName !== "p:sp" && el.tagName !== "p:pic") return;
        const ph = tags(el, "p:ph")[0];
        const phType = ph ? ph.getAttribute("type") || "body" : null;
        const v = {
          soort: el.tagName === "p:pic" ? "pic" : "sp",
          audio: tags(el, "a:audioFile").length > 0 || (tags(el, "p14:media").length > 0 && !tags(el, "a:videoFile").length),
          tekst: ptekst(el), links: tags(el, "a:hlinkClick").map(doelVan).filter((x) => x !== null), ph: phType,
          x: (() => { const o = tags(el, "a:off")[0]; return o ? +o.getAttribute("x") : 0; })(),
        };
        if (phType === "title" || phType === "ctrTitle") titel = v.tekst;
        else if (phType === "subTitle") ondertitel = v.tekst;
        else if (phType && v.soort === "sp") body = body.concat(tags(el, "a:p").map(ptekst).filter(Boolean));
        vormen.push(v);
      };
      if (spTree) Array.from(spTree.children).forEach(verzamel);
      const timing = tags(doc, "p:timing")[0];
      const autoAudio = tags(timing, "p:cmd").some((c) => /playFrom/.test(c.getAttribute("cmd") || "") && (() => {
        let e = c; while (e && e !== timing) { if (e.tagName === "p:cTn" && e.getAttribute("nodeType")) return e.getAttribute("nodeType") !== "clickEffect"; e = e.parentNode; } return false; })());
      const media = tags(timing, "p:cMediaNode");
      const verborgen = media.some((m) => m.getAttribute("showWhenStopped") === "0");
      const achtergrond = media.some((m) => +(m.getAttribute("numSld") || 1) > 1 || (tags(m, "p:cTn")[0] && tags(m, "p:cTn")[0].getAttribute("repeatCount") === "indefinite"));
      const tr = tags(doc, "p:transition")[0];
      const trSoort = tr ? (Array.from(tr.children).find((c) => !/sndAc|extLst/.test(c.tagName))?.tagName.split(":")[1] || "ja") : "";
      // Overgangen die alleen in mc:AlternateContent staan (nieuwere overgangen)
      const trAlt = !tr && tags(doc, "mc:AlternateContent").some((a) => tags(a, "p:transition").length);
      dias.push({ nr: i + 1, layoutType, titel, ondertitel, body, vormen, autoAudio, verborgen, achtergrond, overgang: trSoort || (trAlt ? "ja" : "") });
    }
    return { dias, kiosk, themaNaam };
  }

  function rolVan(d, i) {
    const t = norm(d.titel);
    if (t.includes("goed zo")) return "goed";
    if (t.startsWith("oei") || t.includes("probeer nog")) return "oei";
    if (t.includes("bedankt")) return "slot";
    if (t.includes("hoe help")) return "menu";
    if (t.includes("wat mag")) return "quiz";
    if (t.includes("wat geef")) return "info0";
    if (t.includes("waar breng")) return "info1";
    if (t.includes("wanneer")) return "info2";
    if (t.includes("waarom")) return "info3";
    if (i === 0 || t.includes("warme kerst")) return "titel";
    return "";
  }
  const knoppen = (d) => d.vormen.filter((v) => v.soort === "sp" && !["title", "ctrTitle", "subTitle"].includes(v.ph) && !v.audio);
  const prenten = (d) => d.vormen.filter((v) => v.soort === "pic" && !v.audio);

  function kijkPptxNa(P, st, bestandsnaam) {
    const R = {};
    const D = P.dias;
    D.forEach((d, i) => (d.rol = rolVan(d, i)));
    const vind = (rol) => D.find((d) => d.rol === rol);
    const idx = (d) => (d ? D.indexOf(d) : -1);
    const titel = D[0], menu = vind("menu"), quiz = vind("quiz"), goed = vind("goed"), oei = vind("oei"), slot = vind("slot");
    const infos = [0, 1, 2, 3].map((n) => vind("info" + n));

    {
      const n = naamCheck(bestandsnaam, st, "Infozuil Warme Kerst");
      const standaard = !P.themaNaam || /^office/i.test(P.themaNaam);
      const fb = n.fb.filter((x) => !x.includes("in orde"));
      if (standaard) fb.push("Je gebruikt nog het standaardontwerp. Kies een ontwerp bij Ontwerpen.");
      R.P1 = r(Math.max(0, n.score - (standaard ? 1 : 0)), fb.length ? fb : [`Bestandsnaam in orde, ontwerp: ${P.themaNaam}.`]);
    }
    {
      const fb = []; let ok = 0;
      if (titel && norm(titel.titel).includes("warme kerst")) ok++; else fb.push("Typ Warme Kerst als titel op dia 1.");
      if (titel && bevatVoornaam(titel.ondertitel + " " + titel.body.join(" ") + " " + titel.vormen.map((v) => v.tekst).join(" "), st.naam)) ok++; else fb.push("Zet je voornaam en achternaam op dia 1.");
      if (titel && knoppen(titel).some((v) => norm(v.tekst).includes("start"))) ok++; else fb.push("Maak een knop Start op dia 1.");
      R.P2 = r(deel(ok, 3), fb.length ? fb : ["Titeldia in orde."]);
    }
    const MENU = ["wat geef", "waar breng", "wanneer", "waarom", "quiz"];
    {
      if (!menu) R.P3 = r(0, ["Ik vind geen dia met de titel Hoe help jij?"]);
      else {
        const k = knoppen(menu).map((v) => norm(v.tekst));
        const gev = MENU.filter((m) => k.some((t) => t.includes(m))).length;
        const fb = [];
        if (idx(menu) !== 1) fb.push("Het menu moet dia 2 zijn.");
        if (gev < 5) fb.push(`Ik vind ${gev} van de 5 menuknoppen. Kijk of de tekst juist is.`);
        R.P3 = r(gev === 5 && idx(menu) === 1 ? 2 : gev >= 3 ? 1 : 0, fb.length ? fb : ["Menu met 5 knoppen in orde."]);
      }
    }
    {
      let ok = 0; const fb = [];
      INFODIAS.forEach((inf, n) => {
        const d = infos[n];
        if (!d) { fb.push(`Ik vind geen dia met de titel ${inf.titel}`); return; }
        const tekst = d.body.join(" ") + " " + knoppen(d).map((v) => v.tekst).join(" ");
        const zinnen = inf.zinnen.filter((z) => lijkt(tekst, z)).length;
        const g = [];
        if (zinnen < 2) g.push(`${2 - zinnen} zin(nen) ontbreken of bevatten fouten`);
        if (!prenten(d).length) g.push("er staat geen prent op");
        if (idx(d) !== 2 + n) g.push(`dit moet dia ${3 + n} zijn`);
        if (g.length) fb.push(`Dia "${inf.titel}": ${g.join(", ")}.`); else ok++;
      });
      R.P4 = r(deel(ok, 4), fb.length ? fb : ["De 4 infodia's zijn in orde."]);
    }
    {
      const fb = []; let ok = 0;
      if (quiz && prenten(quiz).length === 3) ok++; else fb.push(quiz ? `Op de quizdia staan ${prenten(quiz).length} prenten, het moeten er 3 zijn.` : "Ik vind geen quizdia met de titel Wat mag je meebrengen?");
      if (goed && oei && slot && idx(quiz) === 6 && idx(goed) === 7 && idx(oei) === 8 && idx(slot) === 9) ok++; else fb.push("De volgorde moet zijn: dia 7 quiz, dia 8 Goed zo!, dia 9 Oei, dia 10 Bedankt!");
      if (D.length === 10) ok++; else fb.push(`Je presentatie heeft ${D.length} dia's, het moeten er 10 zijn.`);
      R.P5 = r(deel(ok, 3), fb.length ? fb : ["Quiz- en slotdia's in orde."]);
    }
    {
      const fb = []; let ok = 0;
      if (titel && knoppen(titel).some((v) => v.links.includes(idx(menu) >= 0 ? idx(menu) : 1))) ok++; else fb.push("De Start-knop op dia 1 gaat niet naar het menu.");
      const doelen = [infos[0], infos[1], infos[2], infos[3], quiz];
      MENU.forEach((m, n) => {
        const k = menu && knoppen(menu).find((v) => norm(v.tekst).includes(m));
        if (k && doelen[n] && k.links.includes(idx(doelen[n]))) ok++;
        else fb.push(`De knop ${["Wat geef je?", "Waar breng je het?", "Wanneer?", "Waarom?", "Quiz"][n]} gaat niet naar de juiste dia.`);
      });
      R.P6 = r(deel(ok, 6), fb.length ? fb : ["Start-knop en menu zijn juist gekoppeld."]);
    }
    {
      const m = idx(menu) >= 0 ? idx(menu) : 1;
      const goedeTerug = infos.filter((d) => d && d.vormen.some((v) => v.links.includes(m))).length;
      R.P7 = r(deel(goedeTerug, 4), goedeTerug === 4 ? ["Op elke infodia gaat een knop terug naar het menu."] : [`Op ${4 - goedeTerug} infodia('s) staat nog geen knop die naar het menu gaat.`]);
    }
    {
      const fb = []; let ok = 0;
      if (quiz) {
        const pr = prenten(quiz);
        const naarGoed = pr.filter((p) => goed && p.links.includes(idx(goed))).length;
        const naarOei = pr.filter((p) => oei && p.links.includes(idx(oei))).length;
        if (naarGoed === 1) ok++; else fb.push(`Op de quizdia gaan ${naarGoed} prenten naar Goed zo! (dat moet er 1 zijn).`);
        if (naarOei === 2) ok++; else fb.push(`Op de quizdia gaan ${naarOei} prenten naar Oei (dat moeten er 2 zijn).`);
      } else fb.push("Er is geen quizdia.");
      if (goed && slot && goed.vormen.some((v) => v.links.includes(idx(slot)))) ok++; else fb.push("De knop Verder op Goed zo! gaat niet naar Bedankt!");
      if (oei && oei.vormen.some((v) => v.links.includes("laatst"))) ok++; else fb.push("De knop Nog eens op de Oei-dia gaat niet naar de Laatst weergegeven dia (Invoegen → Actie).");
      if (slot && slot.vormen.some((v) => v.links.includes(0))) ok++; else fb.push("De knop Opnieuw op Bedankt! gaat niet naar dia 1.");
      R.P8 = r(deel(ok, 5), fb.length ? fb : ["De quiz werkt."]);
    }
    {
      const d = titel;
      const audio = d && d.vormen.some((v) => v.audio);
      if (!audio) R.P9 = r(0, ["Op dia 1 staat geen muziek."]);
      else {
        const fb = []; let ok = 1;
        if (d.autoAudio) ok++; else fb.push("De muziek start niet vanzelf.");
        if (d.verborgen) ok++; else fb.push("Het luidsprekertje is zichtbaar tijdens de voorstelling.");
        if (d.achtergrond) ok++; else fb.push("De muziek speelt niet door op de volgende dia's. Klik op Afspelen op achtergrond.");
        R.P9 = r(deel(ok, 4), fb.length ? fb : ["De kerstmuziek speelt op de achtergrond."]);
      }
    }
    {
      const soorten = D.map((d) => d.overgang);
      const met = soorten.filter(Boolean).length;
      const zelfde = new Set(soorten.filter(Boolean)).size === 1;
      const fb = [];
      let ok = 0;
      if (D.length && met === D.length && zelfde) ok++; else fb.push(met < D.length ? `${D.length - met} dia('s) hebben nog geen overgang. Gebruik Op alles toepassen.` : "Niet alle dia's hebben dezelfde overgang.");
      if (P.kiosk) ok++; else fb.push("De kiosk-modus staat nog niet aan (Diavoorstelling instellen).");
      R.P10 = r(ok, fb.length ? fb : ["Overgangen en kiosk-modus in orde."]);
    }
    R.P11 = r(2, ["Ingeleverd."]);
    return R;
  }

  NK.pptx = async function (buf, bestandsnaam, st) {
    const P = await openPptx(buf);
    return { stappen: kijkPptxNa(P, st, bestandsnaam), dias: P.dias.length };
  };

  // Eenvoudige controlecode zodat een aangepast rapport opvalt.
  NK.code = function (obj) {
    const s = JSON.stringify(obj, (k, v) => (k === "controlecode" ? undefined : v));
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  };

  // ───────── Codes ─────────
  const normCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function sha(tekst) { return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tekst))); }
  const hex = (b) => Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
  NK.codeHash = async (code) => hex(await sha("ict3zw-remediering|" + normCode(code))).slice(0, 20);
  NK.ontcijfer = async function (b64, code) {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const out = new Uint8Array(bytes.length);
    let blok = null;
    for (let i = 0; i < bytes.length; i++) {
      if (i % 32 === 0) blok = await sha("sleutel|" + normCode(code) + "|" + i / 32);
      out[i] = bytes[i] ^ blok[i % 32];
    }
    return new TextDecoder().decode(out);
  };
  NK.zoekCode = async function (code) {
    const h = await NK.codeHash(code);
    const c = CODES.find((x) => x.h === h);
    if (!c) return null;
    if (c.lk) return { lk: true, h };
    return { h, naam: c.n ? await NK.ontcijfer(c.n, code) : "" };
  };

  window.NK = NK;
})();
