/* =====================================================================
   Creatives Meta Ads – Absender: Fachkräftekompass (anonym)
   node creatives/build.cjs

   Die Anzeigen nennen KEIN Unternehmen: kein Firmenname, kein Firmenlogo,
   keine Ortsangabe genauer als „Raum Pforzheim". Auf den Fotos sind die
   Firmen-Aufnäher entfernt (bilder/website-anonym/). Das Skript bricht ab,
   wenn ein Firmenhinweis im Creative steht.

   Zwei Designs × drei Formate:
     vollbild  – Mitarbeiter-Foto vollflächig, riesige Headline, Sticker
     jobkarte  – Foto + weiße Job-Karte mit Benefit-Liste und Button
   Formate:
     post   4:5    1080 × 1350   (Feed)
     story  9:16   1080 × 1920   (oben 270 px, unten 380 px frei von Inhalten)
     quer   1,91:1 1200 × 628 CSS-px, gerendert als 2400 × 1256
   Look: fast schwarzes Navy + Signalgelb + Weiß, Headlines in Anton.
   Absender-Badge „Fachkräftekompass": Platzhalter, bis ein Logo vorliegt
   (dann LOGO_FK setzen).
   Alle Aussagen zur Stelle stammen aus dem Auftrag.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const LOGO_FK = null;            // z. B. '../bilder/fachkraeftekompass-logo.png'
const ORT = 'Raum Pforzheim';
const FOTO = { m1: 'foto-mitarbeiter-1.jpg', m2: 'foto-mitarbeiter-2.jpg', halle: 'foto-halle.jpg' };
const VERBOTEN = [/BBZ/i, /Zerspanungstechnik/i, /K[öo]nigsbach/i, /Breitwiese/i, /Braun/i];

const C = { navy: '#0d1626', navy2: '#16243d', gelb: '#ffd400', weiss: '#ffffff', grau: '#8a93a3' };

const FORMATE = {
  post:  { w: 1080, h: 1350, dsf: 1, safeTop: 0,   safeBottom: 0,   label: '4x5'  },
  story: { w: 1080, h: 1920, dsf: 1, safeTop: 270, safeBottom: 380, label: '9x16' },
  quer:  { w: 1200, h: 628,  dsf: 2, safeTop: 0,   safeBottom: 0,   label: '1-91' },
};

const SVG = (d, sw = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  check:   SVG('<path d="M20 6 9 17l-5-5"/>', 3.6),
  arrow:   SVG('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 3.2),
  pin:     SVG('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', 2.6),
  rad:     SVG('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>', 2),
  geld:    SVG('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>', 2),
  kompass: SVG('<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>', 2.2),
};
function burst(n = 22, inner = 0.84) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : 1, a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(50 + 50 * r * Math.cos(a)).toFixed(2)}% ${(50 + 50 * r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
}
const JOB = 'Zerspanungsmechaniker Automatendrehtechnik (m/w/d)';

function base(f, s) {   // s = Skalierung für Absender
  return `
@font-face{font-family:"Anton";src:url("fonts/anton-latin.woff2") format("woff2")}
@font-face{font-family:"Mulish";src:url("fonts/mulish-latin.woff2") format("woff2");font-weight:200 1000}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:Mulish,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;background:${C.navy}}
.an{font-family:"Anton",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.01em}
.sender{position:absolute;display:flex;align-items:center;gap:${12 * s}px;background:#fff;color:${C.navy};border-radius:999px;padding:${10 * s}px ${26 * s}px ${10 * s}px ${10 * s}px;font-weight:900;font-size:${33 * s}px;line-height:1;box-shadow:0 14px 40px rgba(0,0,0,.35);z-index:6}
.sender i{display:grid;place-items:center;width:${58 * s}px;height:${58 * s}px;border-radius:50%;background:${C.gelb};color:${C.navy}}
.sender svg{width:${36 * s}px;height:${36 * s}px}
.sender img{display:block;height:${70 * s}px;width:auto}
.ort{position:absolute;display:flex;align-items:center;gap:.36em;background:${C.navy};font-weight:900;padding:.44em .8em .44em .58em;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35);z-index:6}
.ort svg{width:1.1em;height:1.1em;color:${C.gelb}}
.band{position:absolute;left:0;right:0;bottom:0;height:${f.safeBottom + 40}px;background:linear-gradient(180deg,${C.navy} 0%,rgba(13,22,38,.82) 40%,rgba(13,22,38,.66) 100%),url("../bilder/website-anonym/${FOTO.halle}") 50% 60%/cover no-repeat}
.burstw{position:absolute;filter:drop-shadow(0 16px 26px rgba(0,0,0,.45));z-index:7}
.burst{width:100%;height:100%;background:${C.gelb};clip-path:${burst()};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${C.navy}}
.burst b{font-family:"Anton";font-weight:400;line-height:.86}
.burst span{font-family:"Anton";text-transform:uppercase;line-height:1}
`;
}
const SENDER = () => LOGO_FK ? `<img src="${LOGO_FK}" alt="Fachkräftekompass">` : `<i>${I.kompass}</i><span>Fachkräftekompass</span>`;

/* ---------------- Design A – Vollbild ---------------- */
function vollbild(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { foto: '-449px 0px/auto 1178px', shade: `linear-gradient(180deg,rgba(13,22,38,.12) 0px,rgba(13,22,38,0) 160px,rgba(13,22,38,0) 410px,rgba(13,22,38,.62) 480px,rgba(13,22,38,.93) 610px,${C.navy} 760px)`,
             sender: 'left:48px;top:48px', ort: 'left:52px;top:150px;font-size:27px', ct: 'left:56px;right:56px;bottom:50px', s: 1,
             h1: 124, hl: 118, job: 30, st: 244, burst: 292, stb: 118, sts: 30, ssm: 28, plus: 29, cta: 44, ctaI: 76, gap: .9 },
    story: { foto: '-920px 0px/auto 1707px', shade: `linear-gradient(180deg,rgba(13,22,38,.12) 0px,rgba(13,22,38,0) 160px,rgba(13,22,38,0) 600px,rgba(13,22,38,.62) 680px,rgba(13,22,38,.93) 820px,${C.navy} 980px)`,
             sender: 'left:48px;top:290px', ort: 'left:52px;top:392px;font-size:27px', ct: 'left:56px;right:56px;bottom:420px', s: 1,
             h1: 124, hl: 118, job: 30, st: 244, burst: 292, stb: 118, sts: 30, ssm: 28, plus: 29, cta: 44, ctaI: 76, gap: .9, band: true },
    quer:  { foto: '140px 0px/auto 854px', shade: `linear-gradient(90deg,${C.navy} 0px,${C.navy} 470px,rgba(13,22,38,.82) 600px,rgba(13,22,38,0) 740px)`,
             sender: 'left:24px;top:22px', ort: 'right:24px;bottom:24px;font-size:15px', ct: 'left:30px;width:600px;bottom:24px', s: .52,
             h1: 70, hl: 66, job: 17, st: 128, burst: 152, stb: 62, sts: 16, ssm: 15, plus: 16, cta: 25, ctaI: 42, gap: .5 },
  }[fk];
  const g = L.gap;
  return `<style>${base(f, L.s)}
.foto{position:absolute;inset:0;background:url("../bilder/website-anonym/${FOTO.m1}") ${L.foto} no-repeat}
.shade{position:absolute;inset:0;background:${L.shade}}
.ct{position:absolute;${L.ct};display:flex;flex-direction:column;z-index:5}
h1{font-size:${L.h1}px;line-height:.92;white-space:nowrap;text-shadow:0 6px 30px rgba(0,0,0,.4)}
.hl{align-self:flex-start;margin-top:${12 * g}px;font-size:${L.hl}px;line-height:1;background:${C.gelb};color:${C.navy};padding:${8 * g}px ${24 * g}px ${10 * g}px;border-radius:${14 * g}px;transform:rotate(-2.5deg);transform-origin:left center;box-shadow:0 18px 40px rgba(0,0,0,.4)}
.job{align-self:flex-start;margin-top:${30 * g}px;background:#fff;color:${C.navy};font-weight:900;font-size:${L.job}px;line-height:1.15;padding:${12 * g}px ${20 * g}px;border-radius:${12 * g}px;white-space:nowrap}
.st{display:flex;align-items:center;justify-content:space-between;margin-top:${30 * g}px}
.s{width:${L.st}px;height:${L.st}px;border-radius:50%;background:#fff;color:${C.navy};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 0 0 ${8 * g}px rgba(255,212,0,.35),0 20px 40px rgba(0,0,0,.4)}
.s:nth-child(2){transform:rotate(4deg)}.s:nth-child(3){transform:rotate(-3deg)}
.s span{font-weight:900;font-size:${L.ssm}px;line-height:1.1}
.s svg{width:${L.st * .34}px;height:${L.st * .34}px;color:${C.navy};margin-bottom:${6 * g}px}
.burstw.inline{position:relative;width:${L.burst}px;height:${L.burst}px;transform:rotate(-9deg)}
.burst b{font-size:${L.stb}px}.burst span{font-size:${L.sts}px}
.plus{margin-top:${26 * g}px;font-weight:900;font-size:${L.plus}px;color:#e6e9ef}
.plus b{color:${C.gelb}}
.cta{margin-top:${26 * g}px;display:flex;align-items:center;justify-content:space-between;background:${C.gelb};color:${C.navy};border-radius:999px;padding:${18 * g}px ${18 * g}px ${18 * g}px ${46 * g}px;font-weight:900;font-size:${L.cta}px;box-shadow:0 0 0 ${10 * g}px rgba(255,212,0,.25),0 18px 40px rgba(0,0,0,.4)}
.cta i{display:grid;place-items:center;width:${L.ctaI}px;height:${L.ctaI}px;border-radius:50%;background:${C.navy};color:${C.gelb}}.cta svg{width:${L.ctaI * .55}px;height:${L.ctaI * .55}px}
</style><div class="c">
<div class="foto"></div><div class="shade"></div>${L.band ? '<div class="band"></div>' : ''}
<div class="sender" data-key style="${L.sender}">${SENDER()}</div>
<div class="ort" data-key style="${L.ort}">${I.pin}${ORT}</div>
<div class="ct" data-key>
  <h1 class="an">Langdreh-Profi</h1>
  <div class="hl an">gesucht!</div>
  <div class="job">${JOB}</div>
  <div class="st">
    <div class="burstw inline"><div class="burst"><b>30</b><span>Tage<br>Urlaub</span></div></div>
    <div class="s">${I.geld}<span>Urlaubs- &amp;<br>Weihnachts-<br>geld</span></div>
    <div class="s">${I.rad}<span>JobRad</span></div>
  </div>
  <div class="plus"><b>+</b> Betriebliche Altersvorsorge &nbsp;<b>+</b> Kostenlose Getränke</div>
  <div class="cta">Jetzt in 60 Sek. bewerben<i>${I.arrow}</i></div>
</div></div>`;
}

/* ---------------- Design C – Job-Karte ---------------- */
function jobkarte(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { foto: 'left:0;right:0;top:0;height:720px', fpos: '50% 16%/cover', card: 'left:40px;right:40px;bottom:40px',
             sender: 'left:44px;top:44px', ort: 'right:48px;top:58px;font-size:27px', burst: 'right:42px;top:322px;width:300px;height:300px', s: 1,
             pad: '60px 46px 44px', pill: 32, h1: 86, sub: 38, chk: 30, ci: 46, req: 25, cta: 46, rad: 38, g: 1 },
    story: { foto: 'left:0;right:0;top:0;height:1060px', fpos: '50% 20%/cover', card: 'left:40px;right:40px;bottom:400px',
             sender: 'left:44px;top:290px', ort: 'right:48px;top:304px;font-size:27px', burst: 'right:42px;top:534px;width:300px;height:300px', s: 1,
             pad: '60px 46px 44px', pill: 32, h1: 86, sub: 38, chk: 30, ci: 46, req: 25, cta: 46, rad: 38, g: 1, band: true },
    quer:  { foto: 'left:0;top:0;bottom:0;width:560px', fpos: '50% 18%/cover', card: 'left:500px;right:22px;top:40px;bottom:22px',
             sender: 'left:20px;top:20px', ort: 'left:22px;bottom:22px;font-size:15px', burst: 'left:330px;top:372px;width:184px;height:184px', s: .52,
             pad: '40px 30px 26px', pill: 18, h1: 58, sub: 24, chk: 24, ci: 36, req: 16, cta: 30, rad: 22, g: .8 },
  }[fk];
  const g = L.g;
  return `<style>${base(f, L.s)}
.foto{position:absolute;${L.foto};background:url("../bilder/website-anonym/${FOTO.m2}") ${L.fpos} no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,22,38,.15),rgba(13,22,38,0) 45%,rgba(13,22,38,.6))}
.card{position:absolute;${L.card};background:#fff;color:${C.navy};border-radius:${L.rad}px;padding:${L.pad};box-shadow:0 0 0 ${8 * g}px rgba(255,212,0,.35),0 30px 70px rgba(0,0,0,.5);display:flex;flex-direction:column;z-index:5}
.pill{position:absolute;left:${40 * g}px;top:${-30 * g}px;background:${C.gelb};color:${C.navy};font-size:${L.pill}px;padding:${10 * g}px ${24 * g}px;border-radius:${14 * g}px;transform:rotate(-3deg);box-shadow:0 14px 30px rgba(0,0,0,.35)}
h1{font-size:${L.h1}px;line-height:.95;color:${C.navy};white-space:nowrap}
.sub{font-weight:900;font-size:${L.sub}px;color:#2b3a55;margin-top:${8 * g}px}
.chk{display:grid;grid-template-columns:1fr 1fr;gap:${16 * g}px ${20 * g}px;margin-top:${26 * g}px;padding-top:${24 * g}px;border-top:${3 * g}px solid #e6e9ef}
.chk div{display:flex;align-items:center;gap:${14 * g}px;font-weight:900;font-size:${L.chk}px;line-height:1.12}
.chk i{flex:0 0 ${L.ci}px;height:${L.ci}px;border-radius:50%;display:grid;place-items:center;background:${C.navy};color:${C.gelb}}.chk svg{width:${L.ci * .6}px;height:${L.ci * .6}px}
.req{margin-top:${22 * g}px;font-weight:800;font-size:${L.req}px;color:#5b6475}
.cta{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:${18 * g}px;background:${C.gelb};color:${C.navy};border-radius:${22 * g}px;padding:${26 * g}px;font-weight:900;font-size:${L.cta}px;box-shadow:0 0 0 ${7 * g}px rgba(255,212,0,.3),0 14px 30px rgba(0,0,0,.25)}
.cta svg{width:${L.cta}px;height:${L.cta}px}
.ctaspace{height:${24 * g}px;flex:0 0 auto}
.burstw.k{transform:rotate(9deg)}
.burst b{font-size:${118 * g}px}.burst span{font-size:${34 * g}px}
${fk === 'quer' ? '.card{justify-content:center}.cta{margin-top:0}.ctaspace{height:22px}.chk{gap:18px 16px}.chk div{font-size:25px}.req{font-size:17px}' : ''}
</style><div class="c">
<div class="foto"></div>${L.band ? '<div class="band"></div>' : ''}
<div class="sender" data-key style="${L.sender}">${SENDER()}</div>
<div class="ort" data-key style="${L.ort}">${I.pin}${ORT}</div>
<div class="burstw k" data-key style="${L.burst}"><div class="burst"><b>30</b><span>Tage<br>Urlaub</span></div></div>
<div class="card" data-key>
  <span class="pill an">Wir suchen dich!</span>
  <h1 class="an">Zerspanungsmechaniker</h1>
  <div class="sub">Automatendrehtechnik (m/w/d)</div>
  <div class="chk">
    <div><i>${I.check}</i>Urlaubs- &amp; Weihnachtsgeld</div><div><i>${I.check}</i>JobRad</div>
    <div><i>${I.check}</i>Betriebliche Altersvorsorge</div><div><i>${I.check}</i>Kostenlose Getränke</div>
  </div>
  <div class="req">Voraussetzung: Erfahrung an CNC-Langdrehautomaten</div>
  <div class="ctaspace"></div>
  <div class="cta">Jetzt in 60 Sek. bewerben ${I.arrow}</div>
</div></div>`;
}

const DESIGNS = { vollbild, jobkarte };

(async () => {
  for (const f of Object.values(FOTO)) if (!fs.existsSync(path.join(DIR, '..', 'bilder/website-anonym', f))) throw new Error('Foto fehlt: ' + f);
  for (const old of fs.readdirSync(DIR)) if (/^(bbz|fk)-.*\.png$/.test(old)) fs.unlinkSync(path.join(DIR, old));

  const browser = await chromium.launch();
  const out = [];
  for (const [name, fn] of Object.entries(DESIGNS)) {
    for (const [fk, f] of Object.entries(FORMATE)) {
      const tmp = path.join(DIR, `_${name}-${fk}.html`);
      fs.writeFileSync(tmp, `<!doctype html><html lang="de"><head><meta charset="utf-8"></head><body>${fn(fk)}</body></html>`);
      const p = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: f.dsf });
      await p.goto('file://' + tmp, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      const res = await p.evaluate(({ W, H, sT, sB }) => {
        const bad = [];
        document.querySelectorAll('[data-key]').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.left < 12 || r.right > W - 12 || r.top < Math.max(12, sT) || r.bottom > H - Math.max(12, sB)) bad.push(`${el.className}: ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`);
        });
        const ct = document.querySelector('.ct, .card'); const cr = ct.getBoundingClientRect();
        ct.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > cr.right + 14 || r.left < cr.left - 60)) bad.push('ragt raus: ' + (el.className || el.tagName)); });
        /* Headline: ohne Toleranz innerhalb des Inhaltsbereichs */
        { const cs = getComputedStyle(ct), inner = cr.right - parseFloat(cs.paddingRight);
          ct.querySelectorAll('h1, .job').forEach(h => { if (h.getBoundingClientRect().right > inner + 1) bad.push('Headline zu breit: ' + h.className); }); }
        const bw = document.querySelector('.burstw.k');
        if (bw) { const br = bw.getBoundingClientRect();
          document.querySelectorAll('.card h1, .card .sub, .card .chk div, .card .req, .card .cta').forEach(t => { const r = t.getBoundingClientRect();
            const ix = Math.min(br.right, r.right) - Math.max(br.left, r.left), iy = Math.min(br.bottom, r.bottom) - Math.max(br.top, r.top);
            if (ix > 4 && iy > 4) bad.push('Stern verdeckt ' + t.className); }); }
        return { bad, text: document.body.innerText };
      }, { W: f.w, H: f.h, sT: f.safeTop, sB: f.safeBottom });
      /* Anonymität: kein Firmenhinweis im sichtbaren Text */
      for (const rx of VERBOTEN) if (rx.test(res.text)) res.bad.push('Firmenhinweis im Text: ' + rx);
      if (res.bad.length) throw new Error(`${name}-${fk}: ${res.bad.join(' | ')}`);
      const file = path.join(DIR, `fk-${name}-${fk}-${f.label}.png`);
      await p.screenshot({ path: file });
      out.push(`${path.basename(file)}  ${f.w * f.dsf}×${f.h * f.dsf}`);
      await p.close();
      fs.unlinkSync(tmp);
    }
  }
  await browser.close();
  console.log(out.join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
