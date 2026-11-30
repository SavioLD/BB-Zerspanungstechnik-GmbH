/* =====================================================================
   Creatives Meta Ads – BB Zerspanungstechnik
   node creatives/build.cjs

   Zwei Designs × drei Formate:
     vollbild  – Mitarbeiter-Foto vollflächig, riesige Headline, Sticker
     jobkarte  – Foto + weiße Job-Karte mit Benefit-Liste und Button
   Formate:
     post   4:5    1080 × 1350   (Feed)
     story  9:16   1080 × 1920   (Stories/Reels – oben 270 px, unten 380 px
                                  frei von Inhalten, dort nur Foto/Textur)
     quer   1,91:1 1200 × 628 CSS-px, gerendert in doppelter Auflösung
                                 (2400 × 1256)
   CI wie die Karriereseite: Blau #0d418c / Navy #0a2a57 / Grau #808080,
   dazu ein kräftigeres Blau #1a62d6 nur für Blickfänge. Tilt Warp + Mulish.
   Fotos: bilder/website/ (Originale von bbz-technik.de)
   Logo:  bilder/bbz-logo.jpg – unverändert und nie hochskaliert (im
          Querformat 47,5 CSS-px hoch = 95 Pixel = Originalgröße).
   Alle Aussagen stammen aus dem Auftrag oder von bbz-technik.de.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const FORMATE = {
  post:  { w: 1080, h: 1350, dsf: 1, safeTop: 0,   safeBottom: 0,   label: '4x5'  },
  story: { w: 1080, h: 1920, dsf: 1, safeTop: 270, safeBottom: 380, label: '9x16' },
  quer:  { w: 1200, h: 628,  dsf: 2, safeTop: 0,   safeBottom: 0,   label: '1-91' },
};

const SVG = (d, sw = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  check: SVG('<path d="M20 6 9 17l-5-5"/>', 3.6),
  arrow: SVG('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 3),
  pin:   SVG('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', 2.6),
  rad:   SVG('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>', 2),
  geld:  SVG('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>', 2),
};
/* Stern-Sticker: Polygon mit n Zacken */
function burst(n = 22, inner = 0.84) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : 1, a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(50 + 50 * r * Math.cos(a)).toFixed(2)}% ${(50 + 50 * r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
}
const BURST = burst();
const JOB = 'Zerspanungsmechaniker Automatendrehtechnik (m/w/d)';

function base(f) {
  return `
@font-face{font-family:"Tilt Warp";src:url("fonts/tiltwarp-latin.woff2") format("woff2")}
@font-face{font-family:"Mulish";src:url("fonts/mulish-latin.woff2") format("woff2");font-weight:200 1000}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:Mulish,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;background:#0a2a57}
.tw{font-family:"Tilt Warp",sans-serif;font-weight:400}
.abs{position:absolute}
.logo{position:absolute;background:#fff;border-radius:${f.dsf > 1 ? 9 : 18}px;padding:${f.dsf > 1 ? '7px 9px' : '14px 18px'};box-shadow:0 14px 40px rgba(5,22,48,.35);z-index:6}
.logo img{display:block;height:${f.dsf > 1 ? 47.5 : 95}px;width:auto}
.ort{position:absolute;display:flex;align-items:center;gap:.36em;background:#0a2a57;font-weight:900;padding:.44em .8em .44em .58em;border-radius:999px;box-shadow:0 10px 30px rgba(5,22,48,.35);z-index:6}
.ort svg{width:1.1em;height:1.1em;color:#cfdcef}
.band{position:absolute;left:0;right:0;bottom:0;height:${f.safeBottom + 40}px;background:linear-gradient(180deg,#0a2a57 0%,rgba(10,42,87,.8) 40%,rgba(10,42,87,.64) 100%),url("../bilder/website/bbz-img369.jpg") 50% 60%/cover no-repeat}
/* Stern-Sticker – Schatten über filter, weil clip-path box-shadow abschneidet */
.burstw{position:absolute;filter:drop-shadow(0 16px 26px rgba(0,0,0,.38));z-index:7}
.burst{width:100%;height:100%;background:#fff;clip-path:${BURST};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#0a2a57}
.burst b{font-family:"Tilt Warp";font-weight:400;line-height:.86;color:#1a62d6}
.burst span{font-weight:900;line-height:1.05}
`;
}

/* ------------------------------------------------------------------
   Design A – Vollbild
   ------------------------------------------------------------------ */
function vollbild(fk) {
  const f = FORMATE[fk];
  const L = {
    /* Foto-Ausschnitte: Kopf im Original bei x 1260–1780 / y 40–620 px.
       Er steht in jedem Format komplett über dem Textblock; der Verlauf
       beginnt erst unter dem Kinn. */
    post:  { foto: '-449px 0px/auto 1178px', shade: 'linear-gradient(180deg,rgba(10,42,87,.10) 0px,rgba(10,42,87,0) 140px,rgba(10,42,87,0) 410px,rgba(10,42,87,.6) 480px,rgba(10,42,87,.92) 610px,#0a2a57 760px)',
             logo: 'left:52px;top:52px', ort: 'left:52px;top:196px;font-size:27px', ct: 'left:60px;right:60px;bottom:52px',
             h1: 106, hl: 106, job: 30, st: 248, burst: 290, stb: 104, sts: 28, plus: 29, cta: 43, ctaI: 74, gap: .9 },
    story: { foto: '-920px 0px/auto 1707px', shade: 'linear-gradient(180deg,rgba(10,42,87,.10) 0px,rgba(10,42,87,0) 160px,rgba(10,42,87,0) 600px,rgba(10,42,87,.6) 680px,rgba(10,42,87,.92) 820px,#0a2a57 980px)',
             logo: 'left:52px;top:290px', ort: 'left:52px;top:434px;font-size:27px', ct: 'left:60px;right:60px;bottom:420px',
             h1: 106, hl: 106, job: 30, st: 248, burst: 290, stb: 104, sts: 28, plus: 29, cta: 43, ctaI: 74, gap: .9, band: true },
    quer:  { foto: '140px 0px/auto 854px', shade: 'linear-gradient(90deg,#0a2a57 0px,#0a2a57 470px,rgba(10,42,87,.8) 600px,rgba(10,42,87,0) 740px)',
             logo: 'left:26px;top:24px', ort: 'right:24px;bottom:24px;font-size:15px', ct: 'left:32px;width:600px;bottom:26px',
             h1: 64, hl: 64, job: 17, st: 132, burst: 156, stb: 56, sts: 15, plus: 16, cta: 25, ctaI: 42, gap: .5 },
  }[fk];
  const g = L.gap;
  return `<style>${base(f)}
.foto{position:absolute;inset:0;background:url("../bilder/website/bbz-img231.jpg") ${L.foto} no-repeat}
.shade{position:absolute;inset:0;background:${L.shade}}
.ct{position:absolute;${L.ct};display:flex;flex-direction:column;z-index:5}
h1{font-size:${L.h1}px;line-height:.96;text-shadow:0 6px 30px rgba(0,0,0,.35)}
.hl{align-self:flex-start;margin-top:${10 * g}px;font-size:${L.hl}px;line-height:1;background:#1a62d6;color:#fff;padding:${6 * g}px ${22 * g}px ${12 * g}px;border-radius:${16 * g}px;transform:rotate(-2.5deg);transform-origin:left center;box-shadow:0 0 0 ${6 * g}px #fff,0 18px 40px rgba(0,0,0,.35)}
.job{align-self:flex-start;margin-top:${30 * g}px;background:#fff;color:#0a2a57;font-weight:900;font-size:${L.job}px;line-height:1.15;padding:${12 * g}px ${20 * g}px;border-radius:${12 * g}px;white-space:nowrap}
.st{display:flex;align-items:center;justify-content:space-between;margin-top:${30 * g}px}
.s{width:${L.st}px;height:${L.st}px;border-radius:50%;background:#fff;color:#0a2a57;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 0 0 ${8 * g}px rgba(255,255,255,.25),0 20px 40px rgba(0,0,0,.35)}
.s:nth-child(2){transform:rotate(4deg)}.s:nth-child(3){transform:rotate(-3deg)}
.s span{font-weight:900;font-size:${L.sts}px;line-height:1.1}
.s svg{width:${L.st * .34}px;height:${L.st * .34}px;color:#1a62d6;margin-bottom:${6 * g}px}
.burstw.inline{position:relative;width:${L.burst}px;height:${L.burst}px;transform:rotate(-9deg)}
.burst b{font-size:${L.stb}px}.burst span{font-size:${L.sts + 2 * g}px}
.plus{margin-top:${26 * g}px;font-weight:900;font-size:${L.plus}px;color:#cfdcef}
.cta{margin-top:${26 * g}px;display:flex;align-items:center;justify-content:space-between;background:#fff;color:#0a2a57;border-radius:999px;padding:${18 * g}px ${18 * g}px ${18 * g}px ${46 * g}px;font-weight:900;font-size:${L.cta}px;box-shadow:0 0 0 ${10 * g}px rgba(255,255,255,.22),0 18px 40px rgba(0,0,0,.3)}
.cta i{display:grid;place-items:center;width:${L.ctaI}px;height:${L.ctaI}px;border-radius:50%;background:#1a62d6;color:#fff}.cta svg{width:${L.ctaI * .55}px;height:${L.ctaI * .55}px}
</style><div class="c">
<div class="foto"></div><div class="shade"></div>${L.band ? '<div class="band"></div>' : ''}
<div class="logo" data-key style="${L.logo}"><img src="../bilder/bbz-logo.jpg" alt=""></div>
<div class="ort" data-key style="${L.ort}">${I.pin}Königsbach-Stein</div>
<div class="ct" data-key>
  <h1 class="tw">Langdreh-Profi</h1>
  <div class="hl tw">gesucht!</div>
  <div class="job">${JOB}</div>
  <div class="st">
    <div class="burstw inline"><div class="burst"><b>30</b><span>Tage<br>Urlaub</span></div></div>
    <div class="s">${I.geld}<span>Urlaubs- &amp;<br>Weihnachts-<br>geld</span></div>
    <div class="s">${I.rad}<span>JobRad</span></div>
  </div>
  <div class="plus">+ Betriebliche Altersvorsorge &nbsp;+ Kostenlose Getränke</div>
  <div class="cta">Jetzt in 60 Sek. bewerben<i>${I.arrow}</i></div>
</div></div>`;
}

/* ------------------------------------------------------------------
   Design C – Job-Karte
   ------------------------------------------------------------------ */
function jobkarte(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { foto: 'left:0;right:0;top:0;height:720px', fpos: '50% 16%/cover', card: 'left:40px;right:40px;bottom:40px',
             logo: 'left:52px;top:52px', ort: 'right:52px;top:80px;font-size:27px', burst: 'right:34px;top:330px;width:300px;height:300px',
             pad: '58px 46px 44px', pill: 30, h1: 78, sub: 41, chk: 30, ci: 46, req: 25, cta: 44, rad: 38, g: 1 },
    story: { foto: 'left:0;right:0;top:0;height:1060px', fpos: '50% 20%/cover', card: 'left:40px;right:40px;bottom:400px',
             logo: 'left:52px;top:290px', ort: 'right:52px;top:318px;font-size:27px', burst: 'right:34px;top:560px;width:300px;height:300px',
             pad: '58px 46px 44px', pill: 30, h1: 78, sub: 41, chk: 30, ci: 46, req: 25, cta: 44, rad: 38, g: 1, band: true },
    quer:  { foto: 'left:0;top:0;bottom:0;width:560px', fpos: '50% 18%/cover', card: 'left:500px;right:22px;top:40px;bottom:22px',
             logo: 'left:22px;top:22px', ort: 'left:22px;bottom:22px;font-size:15px', burst: 'left:338px;top:380px;width:178px;height:178px',
             pad: '40px 30px 26px', pill: 18, h1: 50, sub: 29, chk: 23, ci: 36, req: 16, cta: 30, rad: 22, g: .8 },
  }[fk];
  const g = L.g;
  return `<style>${base(f)}
.c{background:#0d418c}
.foto{position:absolute;${L.foto};background:url("../bilder/website/bbz-img429.jpg") ${L.fpos} no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,42,87,.12),rgba(10,42,87,0) 50%,rgba(13,65,140,.55))}
.card{position:absolute;${L.card};background:#fff;color:#0a2a57;border-radius:${L.rad}px;padding:${L.pad};box-shadow:0 0 0 ${8 * g}px rgba(255,255,255,.25),0 30px 70px rgba(5,22,48,.45);display:flex;flex-direction:column;z-index:5}
.pill{position:absolute;left:${40 * g}px;top:${-28 * g}px;background:#1a62d6;color:#fff;font-weight:900;font-size:${L.pill}px;letter-spacing:.06em;text-transform:uppercase;padding:${12 * g}px ${24 * g}px;border-radius:${14 * g}px;transform:rotate(-3deg);box-shadow:0 0 0 ${5 * g}px #fff,0 14px 30px rgba(13,65,140,.4)}
h1{font-size:${L.h1}px;line-height:1;color:#0a2a57;white-space:nowrap}
.sub{font-family:"Tilt Warp";font-size:${L.sub}px;color:#1a62d6;margin-top:${6 * g}px}
.chk{display:grid;grid-template-columns:1fr 1fr;gap:${16 * g}px ${20 * g}px;margin-top:${26 * g}px;padding-top:${24 * g}px;border-top:${3 * g}px solid #e3e8ef}
.chk div{display:flex;align-items:center;gap:${14 * g}px;font-weight:900;font-size:${L.chk}px;line-height:1.12}
.chk i{flex:0 0 ${L.ci}px;height:${L.ci}px;border-radius:50%;display:grid;place-items:center;background:#1a62d6;color:#fff}.chk svg{width:${L.ci * .6}px;height:${L.ci * .6}px}
.req{margin-top:${22 * g}px;font-weight:800;font-size:${L.req}px;color:#6a7482}
.cta{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:${18 * g}px;background:#1a62d6;color:#fff;border-radius:${22 * g}px;padding:${26 * g}px;font-weight:900;font-size:${L.cta}px;box-shadow:0 0 0 ${7 * g}px rgba(26,98,214,.22),0 14px 30px rgba(13,65,140,.35)}
.cta svg{width:${L.cta}px;height:${L.cta}px}
.ctaspace{height:${24 * g}px;flex:0 0 auto}
.burstw.k{transform:rotate(9deg)}
${fk === 'quer' ? '.card{justify-content:center}.cta{margin-top:0}.ctaspace{height:22px}.chk{gap:18px 16px}.chk div{font-size:25px}.req{font-size:17px}' : ''}
.burst b{font-size:${110 * g}px}.burst span{font-size:${32 * g}px}
</style><div class="c">
<div class="foto"></div>${L.band ? '<div class="band"></div>' : ''}
<div class="logo" data-key style="${L.logo}"><img src="../bilder/bbz-logo.jpg" alt=""></div>
<div class="ort" data-key style="${L.ort}">${I.pin}Königsbach-Stein</div>
<div class="burstw k" data-key style="${L.burst}"><div class="burst"><b>30</b><span>Tage<br>Urlaub</span></div></div>
<div class="card" data-key>
  <span class="pill">Wir stellen ein!</span>
  <h1 class="tw">Zerspanungsmechaniker</h1>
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
  for (const f of ['bilder/bbz-logo.jpg', 'bilder/website/bbz-img231.jpg', 'bilder/website/bbz-img429.jpg', 'bilder/website/bbz-img369.jpg']) {
    if (!fs.existsSync(path.join(DIR, '..', f))) throw new Error('Datei fehlt: ' + f);
  }
  for (const old of fs.readdirSync(DIR)) if (/^bbz-.*\.png$/.test(old)) fs.unlinkSync(path.join(DIR, old));

  const browser = await chromium.launch();
  const out = [];
  for (const [name, fn] of Object.entries(DESIGNS)) {
    for (const [fk, f] of Object.entries(FORMATE)) {
      const tmp = path.join(DIR, `_${name}-${fk}.html`);
      fs.writeFileSync(tmp, `<!doctype html><html lang="de"><head><meta charset="utf-8"></head><body>${fn(fk)}</body></html>`);
      const p = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: f.dsf });
      await p.goto('file://' + tmp, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      /* Kontrolle: alle Inhalts-Elemente im Bild (Rand ≥ 12 px) und bei
         Story außerhalb der Sicherheitszonen; nichts darf umbrechen, was
         nowrap ist; Text darf seinen Container nicht sprengen. */
      const res = await p.evaluate(({ W, H, sT, sB }) => {
        const bad = [];
        document.querySelectorAll('[data-key]').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.left < 12 || r.right > W - 12 || r.top < Math.max(12, sT) || r.bottom > H - Math.max(12, sB)) bad.push(`${el.className}: ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`);
        });
        document.querySelectorAll('.ct *, .card *').forEach(el => { if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') bad.push('overflow ' + el.className); });
        const ct = document.querySelector('.ct, .card'); const cr = ct.getBoundingClientRect();
        ct.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > cr.right + 14 || r.left < cr.left - 60)) bad.push('ragt raus: ' + (el.className || el.tagName)); });
        const bw = document.querySelector('.burstw.k');
        if (bw) { const br = bw.getBoundingClientRect();
          document.querySelectorAll('.card h1, .card .sub, .card .chk div, .card .req, .card .cta').forEach(t => { const r = t.getBoundingClientRect();
            const ix = Math.min(br.right, r.right) - Math.max(br.left, r.left), iy = Math.min(br.bottom, r.bottom) - Math.max(br.top, r.top);
            if (ix > 4 && iy > 4) bad.push('Stern verdeckt ' + t.className); }); }
        return bad;
      }, { W: f.w, H: f.h, sT: f.safeTop, sB: f.safeBottom });
      if (res.length) throw new Error(`${name}-${fk}: ${res.join(' | ')}`);
      const file = path.join(DIR, `bbz-${name}-${fk}-${f.label}.png`);
      await p.screenshot({ path: file });
      const top = await p.evaluate(() => Math.round(document.querySelector('.ct, .card').getBoundingClientRect().top));
      out.push(`${path.basename(file)}  ${f.w * f.dsf}×${f.h * f.dsf}  (Textblock ab y=${top})`);
      await p.close();
      fs.unlinkSync(tmp);
    }
  }
  await browser.close();
  console.log(out.join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
