/* =====================================================================
   Creatives Meta Ads – BB Zerspanungstechnik
   node creatives/build.cjs
   Baut jedes Motiv in jedem Format aus HTML/CSS (CI der Karriereseite:
   Blau #0d418c / Navy #0a2a57 / Grau #808080, Tilt Warp + Mulish) und
   rendert es mit Chromium als PNG nach creatives/.
   Fotos: bilder/website/ (Originale von bbz-technik.de)
   Logo:  bilder/bbz-logo.jpg – unverändert, nur in Originalgröße (kein
          Hochskalieren, kein Nachbau, kein Einfärben).
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const FORMATE = {
  '4x5':  { w: 1080, h: 1350, fotoH: 560,  panelTop: 480,  logoTop: 56,  pad: 72, safeTop: 0,   safeBottom: 0   },
  '9x16': { w: 1080, h: 1920, fotoH: 700,  panelTop: 580,  logoTop: 290, pad: 72, safeTop: 270, safeBottom: 380 },
};

const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
const JOB = 'Zerspanungsmechaniker Automatendrehtechnik (m/w/d)';
const CTA = 'Jetzt in 60 Sek. bewerben';

/* Alle Aussagen stammen aus dem Auftrag oder von bbz-technik.de. */
const MOTIVE = {
  benefits: {
    foto: 'bbz-img231.jpg', pos: { '4x5': '72% 22%', '9x16': '74% 40%' },
    html: () => `
      <div class="eyebrow">Wir stellen ein · Königsbach-Stein</div>
      <h1><span class="hl">30 Tage</span><br>Urlaub.</h1>
      <div class="sub">+ Urlaubs- &amp; Weihnachtsgeld</div>
      <div class="chips"><span>JobRad</span><span>Betriebliche Altersvorsorge</span><span>Kostenlose Getränke</span></div>
      <div class="job">${JOB}</div>`,
  },
  berufsbild: {
    foto: 'bbz-img369.jpg', pos: { '4x5': '50% 45%', '9x16': '50% 50%' },
    html: () => `
      <div class="eyebrow">Königsbach-Stein</div>
      <h1>Langdreh-Profi<br>gesucht.</h1>
      <div class="sub"><span class="hl hl--sm">Citizen. Star. Dein Revier?</span></div>
      <div class="job">${JOB}</div>
      <div class="tasks">Programmieren · Einrichten · Bedienen</div>
      <div class="req">${CHECK}<span>Voraussetzung: Erfahrung an CNC-Langdrehautomaten</span></div>`,
  },
  qualifier: {
    foto: 'bbz-img308.jpg', pos: { '4x5': '58% 36%', '9x16': '56% 40%' },
    html: () => `
      <div class="eyebrow">Nur für Langdreh-Profis · Königsbach-Stein</div>
      <h1 class="h1--sm">Erfahrung an<br>CNC-Langdrehern?</h1>
      <div class="sub">Dann haben wir was für dich:</div>
      <ul class="list">
        <li>${CHECK}30 Tage Urlaub</li>
        <li>${CHECK}Urlaubs- &amp; Weihnachtsgeld</li>
        <li>${CHECK}JobRad</li>
        <li>${CHECK}Betriebliche Altersvorsorge</li>
        <li>${CHECK}Kostenlose Getränke</li>
      </ul>
      <div class="job job--sm">${JOB}</div>`,
  },
};

function page(motiv, fk) {
  const f = FORMATE[fk], m = MOTIVE[motiv];
  const is916 = fk === '9x16';
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:"Tilt Warp";src:url("fonts/tiltwarp-latin.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Mulish";src:url("fonts/mulish-latin.woff2") format("woff2");font-weight:200 1000}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden;background:#0a2a57}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:"Mulish",sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.foto{position:absolute;left:0;top:0;width:100%;height:${f.fotoH}px;background:url("../bilder/website/${m.foto}") ${m.pos[fk]}/cover no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,42,87,.10) 0%,rgba(10,42,87,0) 40%,rgba(10,42,87,.35) 100%)}
.panel{position:absolute;left:0;right:0;top:${f.panelTop}px;bottom:0;background:linear-gradient(165deg,#0d418c 0%,#0b3270 45%,#0a2a57 100%);clip-path:polygon(0 110px,100% 0,100% 100%,0 100%)}
.panel::before{content:"";position:absolute;left:${f.pad}px;top:132px;width:84px;height:8px;border-radius:4px;background:#808080}
.inner{position:absolute;left:${f.pad}px;right:${f.pad}px;top:${f.panelTop + 160}px;bottom:${f.safeBottom + 52}px;display:flex;flex-direction:column}
.band{position:absolute;left:0;right:0;bottom:0;height:${f.safeBottom + 60}px;background:linear-gradient(180deg,#0a2a57 0%,rgba(10,42,87,.78) 45%,rgba(10,42,87,.62) 100%),url("../bilder/website/bbz-img369.jpg") 50% 60%/cover no-repeat}
.logo{position:absolute;left:${f.pad - 16}px;top:${f.logoTop}px;background:#fff;border-radius:18px;padding:14px 18px;box-shadow:0 14px 40px rgba(5,22,48,.35)}
.logo img{display:block;height:95px;width:auto}
.eyebrow{font-weight:900;font-size:27px;letter-spacing:.12em;text-transform:uppercase;color:#cfdcef;margin-bottom:16px}
h1{font-family:"Tilt Warp",sans-serif;font-weight:400;font-size:112px;line-height:1.02;letter-spacing:0}
h1.h1--sm{font-size:92px}
.hl{background:#fff;color:#0d418c;padding:0 18px;border-radius:14px;box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.15}
.hl--sm{padding:4px 16px;border-radius:10px}
.sub{font-weight:900;font-size:${is916 ? 46 : 42}px;line-height:1.2;margin-top:20px;color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.chips span{font-weight:800;font-size:28px;padding:10px 20px;border-radius:999px;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.35)}
.job{font-weight:800;font-size:30px;line-height:1.3;color:#cfdcef;margin-top:26px}
.job--sm{font-size:26px;margin-top:20px}
.tasks{font-weight:900;font-size:36px;margin-top:14px}
.req{display:flex;align-items:center;gap:14px;margin-top:22px;font-weight:800;font-size:28px;line-height:1.25}
.req svg,.list svg{flex:0 0 40px;width:40px;height:40px;padding:7px;border-radius:10px;background:#fff;color:#0d418c}
.list{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;margin-top:22px}
.list li{display:flex;align-items:center;gap:14px;font-weight:900;font-size:29px;line-height:1.2}
.cta{margin-top:auto;display:flex;align-items:center;gap:22px}
.btn{display:inline-flex;align-items:center;gap:16px;background:#fff;color:#0a2a57;font-weight:900;font-size:${is916 ? 42 : 38}px;padding:${is916 ? '30px 46px' : '26px 40px'};border-radius:999px;box-shadow:0 18px 40px rgba(0,0,0,.30)}
.btn svg{width:42px;height:42px}
.note{font-weight:800;font-size:24px;line-height:1.3;color:#cfdcef}
</style></head><body><div class="c">
  <div class="foto"></div>
  <div class="panel"></div>
  ${is916 ? '<div class="band"></div>' : ''}
  <div class="logo"><img src="../bilder/bbz-logo.jpg" alt=""></div>
  <div class="inner">
    ${m.html()}
    <div class="cta"><span class="btn">${CTA}${ARROW}</span><span class="note">Ohne<br>Lebenslauf</span></div>
  </div>
</div></body></html>`;
}

(async () => {
  for (const f of ['bilder/bbz-logo.jpg', ...Object.values(MOTIVE).map(m => 'bilder/website/' + m.foto)]) {
    if (!fs.existsSync(path.join(DIR, '..', f))) throw new Error('Datei fehlt: ' + f);
  }
  const browser = await chromium.launch();
  const out = [];
  for (const motiv of Object.keys(MOTIVE)) {
    for (const fk of Object.keys(FORMATE)) {
      const f = FORMATE[fk];
      const tmp = path.join(DIR, `_${motiv}-${fk}.html`);
      fs.writeFileSync(tmp, page(motiv, fk));
      const p = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 1 });
      await p.goto('file://' + tmp, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      /* Kontrolle: Text darf nicht aus dem Bild laufen, bei 9:16 nicht in die Story-Sicherheitszonen */
      const box = await p.evaluate(() => { const r = document.querySelector('.inner').getBoundingClientRect(); const kids = [...document.querySelectorAll('.inner > *')].map(e => e.getBoundingClientRect()); return { top: Math.min(...kids.map(k => k.top)), bottom: Math.max(...kids.map(k => k.bottom)), right: Math.max(...kids.map(k => k.right)), sw: document.querySelector('.inner').scrollWidth, cw: r.width }; });
      if (box.bottom > f.h - f.safeBottom - 40 || box.right > f.w - 40 || box.sw > box.cw + 1) throw new Error(`${motiv}-${fk}: Text läuft über (${JSON.stringify(box)})`);
      const file = path.join(DIR, `bbz-${motiv}-${fk}.png`);
      await p.screenshot({ path: file });
      out.push(path.basename(file) + `  (Text ${Math.round(box.top)}–${Math.round(box.bottom)} px)`);
      await p.close();
      fs.unlinkSync(tmp);
    }
  }
  await browser.close();
  console.log(out.join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
