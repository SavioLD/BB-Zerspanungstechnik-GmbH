/* =====================================================================
   Creatives Meta Ads – BB Zerspanungstechnik
   node creatives/build.cjs
   Jedes Motiv stellt STELLE und BENEFITS sofort in den Fokus:
     Aufhänger → "Zerspanungsmechaniker" groß → "Automatendrehtechnik (m/w/d)"
     → fünf Benefit-Kacheln → Voraussetzung → CTA.
   Die Motive unterscheiden sich durch Foto und Aufhänger.
   CI wie die Karriereseite: Blau #0d418c / Navy #0a2a57 / Grau #808080,
   Tilt Warp + Mulish (lokal in creatives/fonts/).
   Fotos: bilder/website/ (Originale von bbz-technik.de)
   Logo:  bilder/bbz-logo.jpg – unverändert, nur in Originalgröße (kein
          Hochskalieren, kein Nachbau, kein Einfärben).
   Alle Aussagen stammen aus dem Auftrag oder von bbz-technik.de.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
/* safeTop/safeBottom: Story-/Reels-Zonen, in denen Meta eigene Elemente
   einblendet – dort steht kein Inhalt (nur Foto bzw. Textur). */
const FORMATE = {
  '4x5':  { w: 1080, h: 1350, fotoH: 450, panelTop: 370, logoTop: 52,  safeTop: 0,   safeBottom: 0   },
  '9x16': { w: 1080, h: 1920, fotoH: 640, panelTop: 540, logoTop: 290, safeTop: 270, safeBottom: 380 },
};
const PAD = 64;

const SVG = (d, sw = 2.2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  check:  SVG('<path d="M20 6 9 17l-5-5"/>', 3.4),
  arrow:  SVG('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 3),
  pin:    SVG('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', 2.6),
  urlaub: SVG('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
  geld:   SVG('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>'),
  rad:    SVG('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>'),
  bav:    SVG('<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>'),
  drink:  SVG('<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>'),
};

const MOTIVE = {
  'wir-suchen-dich': { foto: 'bbz-img231.jpg', pos: { '4x5': '74% 24%', '9x16': '74% 34%' }, hook: 'Wir suchen dich!' },
  'citizen-star':    { foto: 'bbz-img369.jpg', pos: { '4x5': '50% 42%', '9x16': '50% 48%' }, hook: 'Citizen. Star. Dein Revier?' },
  'langdreh-profis': { foto: 'bbz-img308.jpg', pos: { '4x5': '58% 30%', '9x16': '58% 34%' }, hook: 'Nur für Langdreh-Profis' },
};

function page(key, fk) {
  const f = FORMATE[fk], m = MOTIVE[key];
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:"Tilt Warp";src:url("fonts/tiltwarp-latin.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Mulish";src:url("fonts/mulish-latin.woff2") format("woff2");font-weight:200 1000}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden;background:#0a2a57}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:"Mulish",sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.foto{position:absolute;left:0;top:0;width:100%;height:${f.fotoH}px;background:url("../bilder/website/${m.foto}") ${m.pos[fk]}/cover no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,42,87,.12) 0%,rgba(10,42,87,0) 45%,rgba(10,42,87,.4) 100%)}
.panel{position:absolute;left:0;right:0;top:${f.panelTop}px;bottom:0;background:linear-gradient(170deg,#0d418c 0%,#0b3270 40%,#0a2a57 100%);clip-path:polygon(0 96px,100% 0,100% 100%,0 100%)}
.band{position:absolute;left:0;right:0;bottom:0;height:${f.safeBottom + 40}px;background:linear-gradient(180deg,#0a2a57 0%,rgba(10,42,87,.8) 40%,rgba(10,42,87,.64) 100%),url("../bilder/website/bbz-img369.jpg") 50% 60%/cover no-repeat}
.logo{position:absolute;left:${PAD - 14}px;top:${f.logoTop}px;background:#fff;border-radius:18px;padding:14px 18px;box-shadow:0 14px 40px rgba(5,22,48,.35)}
.logo img{display:block;height:95px;width:auto}
.ort{position:absolute;right:${PAD - 14}px;top:${f.logoTop + 30}px;display:flex;align-items:center;gap:10px;background:#0a2a57;color:#fff;font-weight:900;font-size:27px;padding:12px 22px 12px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(5,22,48,.35)}
.ort svg{width:30px;height:30px;color:#cfdcef}
.inner{position:absolute;left:${PAD}px;right:${PAD}px;top:${f.panelTop + 112}px;bottom:${f.safeBottom + 48}px;display:flex;flex-direction:column}
.hook{font-weight:900;font-size:38px;line-height:1.1;letter-spacing:.02em;text-transform:uppercase;color:#cfdcef}
/* "Zerspanungsmechaniker" ist in Tilt Warp 11,6 × Schriftgröße breit: 80px = 928px */
h1{font-family:"Tilt Warp",sans-serif;font-weight:400;font-size:80px;line-height:1;margin-top:12px;white-space:nowrap}
.hl{display:inline-block;margin-top:12px;background:#fff;color:#0d418c;font-family:"Tilt Warp",sans-serif;font-size:44px;line-height:1.1;padding:8px 18px 10px;border-radius:12px;align-self:flex-start}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:28px}
.tile{display:flex;align-items:center;gap:16px;background:#fff;color:#0a2a57;border-radius:18px;padding:16px 18px;min-height:96px;font-weight:900;font-size:29px;line-height:1.13;box-shadow:0 10px 26px rgba(5,22,48,.28)}
.tile .ic{flex:0 0 58px;height:58px;border-radius:14px;display:grid;place-items:center;background:#e8eef6;color:#0d418c}
.tile .ic svg{width:34px;height:34px}
.tile--big{grid-column:span 2;min-height:118px;font-family:"Tilt Warp",sans-serif;font-weight:400;font-size:62px;line-height:1;padding:18px 22px}
.tile--big .ic{flex-basis:76px;height:76px;background:#0d418c;color:#fff}
.tile--big .ic svg{width:44px;height:44px}
.req{display:flex;align-items:center;gap:14px;margin-top:22px;font-weight:800;font-size:27px;line-height:1.2;color:#e7edf6}
.req svg{flex:0 0 38px;width:38px;height:38px;padding:7px;border-radius:10px;background:#cfdcef;color:#0a2a57}
.cta{margin-top:auto;display:flex;align-items:center;gap:22px}
.btn{display:inline-flex;align-items:center;gap:18px;background:#fff;color:#0a2a57;font-weight:900;font-size:42px;padding:26px 30px 26px 44px;border-radius:999px;box-shadow:0 0 0 8px rgba(255,255,255,.18),0 18px 40px rgba(0,0,0,.32)}
.btn i{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#0d418c;color:#fff}
.btn svg{width:34px;height:34px}
.note{font-weight:800;font-size:25px;line-height:1.25;color:#cfdcef}
</style></head><body><div class="c">
  <div class="foto"></div>
  <div class="panel"></div>
  ${f.safeBottom ? '<div class="band"></div>' : ''}
  <div class="logo"><img src="../bilder/bbz-logo.jpg" alt=""></div>
  <div class="ort">${I.pin}Königsbach-Stein</div>
  <div class="inner">
    <div class="hook">${m.hook}</div>
    <h1>Zerspanungsmechaniker</h1>
    <div class="hl">Automatendrehtechnik (m/w/d)</div>
    <div class="grid">
      <div class="tile tile--big"><span class="ic">${I.urlaub}</span>30 Tage Urlaub</div>
      <div class="tile"><span class="ic">${I.geld}</span>Urlaubs- &amp; Weihnachtsgeld</div>
      <div class="tile"><span class="ic">${I.rad}</span>JobRad</div>
      <div class="tile"><span class="ic">${I.bav}</span>Betriebliche Altersvorsorge</div>
      <div class="tile"><span class="ic">${I.drink}</span>Kostenlose Getränke</div>
    </div>
    <div class="req">${I.check}<span>Voraussetzung: Erfahrung an CNC-Langdrehautomaten</span></div>
    <div class="cta"><span class="btn">Jetzt bewerben<i>${I.arrow}</i></span><span class="note">In 60 Sekunden.<br>Ohne Lebenslauf.</span></div>
  </div>
</div></body></html>`;
}

(async () => {
  for (const f of ['bilder/bbz-logo.jpg', 'bilder/website/bbz-img369.jpg', ...Object.values(MOTIVE).map(m => 'bilder/website/' + m.foto)]) {
    if (!fs.existsSync(path.join(DIR, '..', f))) throw new Error('Datei fehlt: ' + f);
  }
  /* alte Ausgaben entfernen, damit keine veralteten Motive im Ordner liegen */
  for (const old of fs.readdirSync(DIR)) if (/^bbz-.*\.png$/.test(old)) fs.unlinkSync(path.join(DIR, old));

  const browser = await chromium.launch();
  const out = [];
  for (const key of Object.keys(MOTIVE)) {
    for (const fk of Object.keys(FORMATE)) {
      const f = FORMATE[fk];
      const tmp = path.join(DIR, `_${key}-${fk}.html`);
      fs.writeFileSync(tmp, page(key, fk));
      const p = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 1 });
      await p.goto('file://' + tmp, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      /* Kontrolle: kein Text über den Rand, nichts in den Story-Zonen, nichts überlappt */
      const box = await p.evaluate(() => {
        const kids = [...document.querySelectorAll('.inner > *')].map(e => e.getBoundingClientRect());
        let overlap = false;
        for (let i = 1; i < kids.length; i++) if (kids[i].top < kids[i - 1].bottom - 1) overlap = true;
        const h1 = document.querySelector('h1');
        return { top: Math.min(...kids.map(k => k.top)), bottom: Math.max(...kids.map(k => k.bottom)), right: Math.max(...kids.map(k => k.right), h1.getBoundingClientRect().right), overlap,
                 tilesWrapOk: [...document.querySelectorAll('.tile')].every(t => t.scrollHeight <= t.clientHeight + 1) };
      });
      const limitBottom = f.h - f.safeBottom - 40;
      if (box.bottom > limitBottom || box.right > f.w - PAD + 1 || box.overlap || !box.tilesWrapOk) throw new Error(`${key}-${fk}: Layout-Problem ${JSON.stringify(box)}`);
      const file = path.join(DIR, `bbz-${key}-${fk}.png`);
      await p.screenshot({ path: file });
      out.push(`${path.basename(file)}  (Inhalt ${Math.round(box.top)}–${Math.round(box.bottom)} px, Grenze ${limitBottom})`);
      await p.close();
      fs.unlinkSync(tmp);
    }
  }
  await browser.close();
  console.log(out.join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
