/* =====================================================================
   Creatives Meta Ads – Absender: Fachkräfte Kompass (anonym)
   node creatives/build.cjs

   CI von der-fachkraefte-kompass.com (assets/marke.css):
     Nachtblau #0F1B2D · Akzent #2B59C3 · Hellblau #7FA2F0 / #9DB8F5 ·
     Akzent-hell #EAF0FB · Fläche #F6F7F9 · Text-2 #4A5568
     Schrift Plus Jakarta Sans (Display 700/800, Tracking −0,02 em)
     Logo: bilder/fachkraefte-kompass-logo-hell.svg / -dunkel.svg
           (unverändert aus dem Seitenkopf übernommen)
     Markenelement: Orbit-Linien wie im Hero der Website

   Anonym: kein Firmenname, kein Firmenlogo, Ort nur „Raum Pforzheim",
   Firmen-Aufnäher auf den Fotos entfernt (bilder/website-anonym/).
   Das Skript bricht ab bei Firmenhinweisen, Textüberlauf, Inhalt in den
   Story-Sicherheitszonen oder zu breiten Headlines.

   Designs: vollbild (dunkel, Foto vollflächig) · jobkarte („Neuer Treffer")
   Formate: post 4:5 1080×1350 · story 9:16 1080×1920 · quer 1,91:1 2400×1256
   Alle Aussagen zur Stelle stammen aus dem Auftrag.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const ORT = 'Raum Pforzheim';
const FOTO = { m1: 'foto-mitarbeiter-1.jpg', m2: 'foto-mitarbeiter-2.jpg', halle: 'foto-halle.jpg' };
const LOGO = { hell: '../bilder/fachkraefte-kompass-logo-hell.svg', dunkel: '../bilder/fachkraefte-kompass-logo-dunkel.svg' };
const VERBOTEN = [/BBZ/i, /Zerspanungstechnik/i, /K[öo]nigsbach/i, /Breitwiese/i, /Braun/i];
const C = { nacht: '#0F1B2D', nacht2: '#18273F', akzent: '#2B59C3', akzentT: '#234BA8', hb: '#7FA2F0', hb2: '#9DB8F5', hell: '#EAF0FB', flaeche: '#F6F7F9', t2: '#4A5568', t2d: '#A3AEBF' };

const FORMATE = {
  post:  { w: 1080, h: 1350, dsf: 1, safeTop: 0,   safeBottom: 0,   label: '4x5'  },
  story: { w: 1080, h: 1920, dsf: 1, safeTop: 270, safeBottom: 380, label: '9x16' },
  quer:  { w: 1200, h: 628,  dsf: 2, safeTop: 0,   safeBottom: 0,   label: '1-91' },
};

const SVG = (d, sw = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  check:  SVG('<path d="M20 6 9 17l-5-5"/>', 3),
  arrow:  SVG('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 2.6),
  pin:    SVG('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
  urlaub: SVG('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
  geld:   SVG('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>'),
  rad:    SVG('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>'),
  bav:    SVG('<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>'),
  drink:  SVG('<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>'),
};
const BENEFITS = [
  [I.urlaub, '30 Tage Urlaub'], [I.geld, 'Urlaubs- &amp; Weihnachtsgeld'], [I.rad, 'JobRad'],
  [I.bav, 'Betriebliche Altersvorsorge'], [I.drink, 'Kostenlose Getränke'],
];
const JOB = 'Zerspanungsmechaniker Automatendrehtechnik (m/w/d)';
/* Die Schriftdatei setzt Punkte mit zu viel Vorbreite – in Headline/Button heranrücken */
const PT = t => t.replace(/\./g, '<span class="pt">.</span>');
/* Orbit-Linien wie im Hero der Website (Kreise r 170/270/375 + Punkt) */
const ORBIT = (cls, style) => `<svg class="${cls}" style="${style}" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle cx="591" cy="209" r="10" fill="${C.hb}"/><circle cx="139" cy="470" r="6" fill="currentColor"/></svg>`;

function base(f) {
  return `
@font-face{font-family:"PJS";src:url("fonts/plus-jakarta-sans-var.woff2") format("woff2");font-weight:400 800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:PJS,system-ui,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;background:${C.nacht}}
.logo{position:absolute;display:block;z-index:6;width:auto}
.pt{margin-left:-.16em}
.orbit{position:absolute;color:#fff;opacity:.2;z-index:2;pointer-events:none}
.band{position:absolute;left:0;right:0;bottom:0;height:${f.safeBottom + 40}px;background:linear-gradient(180deg,${C.nacht} 0%,rgba(15,27,45,.84) 40%,rgba(15,27,45,.7) 100%),url("../bilder/website-anonym/${FOTO.halle}") 50% 60%/cover no-repeat;z-index:1}
`;
}

/* ---------------- Design A – Vollbild (dunkel) ---------------- */
function vollbild(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { foto: '-449px 0px/auto 1178px', shade: `linear-gradient(180deg,rgba(15,27,45,.55) 0px,rgba(15,27,45,0) 170px,rgba(15,27,45,0) 380px,rgba(15,27,45,.7) 470px,rgba(15,27,45,.95) 590px,${C.nacht} 720px)`,
             logo: 'left:56px;top:54px;height:40px', orbit: 'left:250px;top:-150px;width:700px;height:700px', ct: 'left:56px;right:56px;bottom:52px',
             eb: 24, h1: 96, job: 27, tile: 27, ti: 30, tpad: '18px 20px', cta: 38, req: 23, gap: 1 },
    story: { foto: '-790px 0px/auto 1707px', shade: `linear-gradient(180deg,rgba(15,27,45,.55) 0px,rgba(15,27,45,0) 380px,rgba(15,27,45,0) 590px,rgba(15,27,45,.7) 680px,rgba(15,27,45,.95) 800px,${C.nacht} 940px)`,
             logo: 'left:56px;top:292px;height:40px', orbit: 'left:180px;top:20px;width:860px;height:860px', ct: 'left:56px;right:56px;bottom:420px',
             eb: 24, h1: 96, job: 27, tile: 27, ti: 30, tpad: '18px 20px', cta: 38, req: 23, gap: 1, band: true },
    quer:  { foto: '140px 0px/auto 854px', shade: `linear-gradient(90deg,${C.nacht} 0px,${C.nacht} 480px,rgba(15,27,45,.85) 600px,rgba(15,27,45,0) 740px)`,
             logo: 'left:30px;top:26px;height:22px', orbit: 'left:690px;top:-120px;width:520px;height:520px', ct: 'left:30px;width:600px;bottom:24px',
             eb: 13, h1: 50, job: 15, tile: 15, ti: 17, tpad: '9px 11px', cta: 21, req: 12.5, gap: .54 },
  }[fk];
  const g = L.gap;
  return `<style>${base(f)}
.foto{position:absolute;inset:0;background:url("../bilder/website-anonym/${FOTO.m1}") ${L.foto} no-repeat}
.shade{position:absolute;inset:0;background:${L.shade};z-index:1}
.ct{position:absolute;${L.ct};display:flex;flex-direction:column;z-index:5}
.eb{font-weight:700;font-size:${L.eb}px;letter-spacing:.14em;text-transform:uppercase;color:${C.hb2};display:flex;align-items:center;gap:${12 * g}px}
.eb i{width:${10 * g}px;height:${10 * g}px;border-radius:50%;background:${C.hb};box-shadow:0 0 0 ${5 * g}px rgba(127,162,240,.25)}
h1{font-weight:800;font-size:${L.h1}px;line-height:1.02;letter-spacing:-.035em;margin-top:${14 * g}px}
h1 .hl{display:block;color:${C.hb2}}
.job{align-self:flex-start;margin-top:${22 * g}px;font-weight:700;font-size:${L.job}px;line-height:1.2;color:#fff;background:rgba(255,255,255,.1);border:${1.5 * g}px solid rgba(255,255,255,.22);padding:${12 * g}px ${18 * g}px;border-radius:${12 * g}px;white-space:nowrap}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:${12 * g}px;margin-top:${26 * g}px}
.tile{display:flex;align-items:center;gap:${14 * g}px;background:rgba(255,255,255,.08);border:${1.5 * g}px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);border-radius:${16 * g}px;padding:${L.tpad};font-weight:700;font-size:${L.tile}px;line-height:1.15;min-height:${78 * g}px}
.tile svg{flex:0 0 ${L.ti}px;width:${L.ti}px;height:${L.ti}px;color:${C.hb2}}
.tile.top{background:${C.akzent};border-color:${C.akzent};font-weight:800}
.tile.top svg{color:#fff}
.tile.voll{grid-column:span 2}
.req{display:flex;align-items:center;gap:${10 * g}px;margin-top:${18 * g}px;font-weight:600;font-size:${L.req}px;color:${C.t2d}}
.req svg{width:${L.req * 1.1}px;height:${L.req * 1.1}px;color:${C.hb2}}
.cta{margin-top:${22 * g}px;display:flex;align-items:center;justify-content:center;gap:${16 * g}px;background:${C.akzent};color:#fff;border-radius:${16 * g}px;padding:${26 * g}px;font-weight:800;font-size:${L.cta}px;letter-spacing:-.01em;box-shadow:0 ${18 * g}px ${44 * g}px rgba(43,89,195,.5)}
.cta svg{width:${L.cta}px;height:${L.cta}px}
.mini{margin-top:${12 * g}px;text-align:center;font-weight:600;font-size:${L.req}px;color:${C.t2d}}
</style><div class="c">
<div class="foto"></div><div class="shade"></div>${L.band ? '<div class="band"></div>' : ''}
${ORBIT('orbit', L.orbit)}
<img class="logo" data-key src="${LOGO.hell}" style="${L.logo}" alt="Fachkräfte Kompass">
<div class="ct" data-key>
  <div class="eb"><i></i>Jobangebot · ${ORT}</div>
  <h1>Langdreh-Profi?<span class="hl">${PT('Wir haben den Job.')}</span></h1>
  <div class="job">${JOB}</div>
  <div class="grid">
    ${BENEFITS.map(([ic, t], i) => `<div class="tile${i === 0 ? ' top' : ''}${i === 4 ? ' voll' : ''}">${ic}<span>${t}</span></div>`).join('')}
  </div>
  <div class="req">${I.check}<span>Voraussetzung: Erfahrung an CNC-Langdrehautomaten</span></div>
  <div class="cta"><span>${PT('Jetzt in 60 Sek. bewerben')}</span>${I.arrow}</div>
  <div class="mini">Ohne Lebenslauf · Ohne Anschreiben</div>
</div></div>`;
}

/* ---------------- Design C – Job-Karte („Neuer Treffer") ---------------- */
function jobkarte(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { foto: 'left:0;right:0;top:0;height:640px', fpos: '50% 15%/cover', card: 'left:40px;right:40px;bottom:40px',
             logo: 'left:52px;top:50px;height:40px', orbit: 'left:-260px;top:520px;width:900px;height:900px',
             pad: '40px 46px 44px', chip: 24, h1: 72, sub: 34, li: 27, lic: 40, req: 22, cta: 38, rad: 30, g: 1 },
    story: { foto: 'left:0;right:0;top:0;height:1000px', fpos: '18% 18%/cover', card: 'left:40px;right:40px;bottom:400px',
             logo: 'left:52px;top:292px;height:40px', orbit: 'left:-300px;top:820px;width:1000px;height:1000px',
             pad: '40px 46px 44px', chip: 24, h1: 72, sub: 34, li: 27, lic: 40, req: 22, cta: 38, rad: 30, g: 1, band: true },
    quer:  { foto: 'left:0;top:0;bottom:0;width:560px', fpos: '50% 18%/cover', card: 'left:510px;right:22px;top:22px;bottom:22px',
             logo: 'left:24px;top:24px;height:22px', orbit: 'left:820px;top:-200px;width:600px;height:600px',
             pad: '26px 30px 26px', chip: 15, h1: 46, sub: 23, li: 19, lic: 29, req: 14.5, cta: 23, rad: 20, g: .7 },
  }[fk];
  const g = L.g;
  return `<style>${base(f)}
.foto{position:absolute;${L.foto};background:url("../bilder/website-anonym/${FOTO.m2}") ${L.fpos} no-repeat;z-index:1}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,27,45,.6) 0%,rgba(15,27,45,0) 26%,rgba(15,27,45,0) 60%,rgba(15,27,45,.85) 100%)}
${fk === 'quer' ? `.foto::after{background:linear-gradient(90deg,rgba(15,27,45,0) 70%,rgba(15,27,45,.9) 100%),linear-gradient(180deg,rgba(15,27,45,.55) 0%,rgba(15,27,45,0) 25%)}` : ''}
.card{position:absolute;${L.card};background:#fff;color:${C.nacht};border-radius:${L.rad}px;padding:${L.pad};box-shadow:0 ${30 * g}px ${80 * g}px rgba(0,0,0,.45);display:flex;flex-direction:column;z-index:5}
.top{display:flex;align-items:center;justify-content:space-between;gap:${12 * g}px}
.chip{display:inline-flex;align-items:center;gap:${10 * g}px;background:${C.hell};color:${C.akzentT};font-weight:800;font-size:${L.chip}px;padding:${9 * g}px ${16 * g}px;border-radius:999px}
.chip i{width:${11 * g}px;height:${11 * g}px;border-radius:50%;background:${C.akzent};box-shadow:0 0 0 ${5 * g}px rgba(43,89,195,.18)}
.ort{display:inline-flex;align-items:center;gap:${7 * g}px;font-weight:700;font-size:${L.chip}px;color:${C.t2}}
.ort svg{width:${L.chip * 1.15}px;height:${L.chip * 1.15}px;color:${C.akzent}}
h1{font-weight:800;font-size:${L.h1}px;line-height:1.02;letter-spacing:-.035em;margin-top:${20 * g}px;white-space:nowrap}
.sub{font-weight:700;font-size:${L.sub}px;color:${C.akzent};margin-top:${6 * g}px;letter-spacing:-.01em}
.list{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:${14 * g}px ${22 * g}px;margin-top:${24 * g}px;padding-top:${24 * g}px;border-top:${2 * g}px solid #E3E7EE}
.list li{display:flex;align-items:center;gap:${13 * g}px;font-weight:700;font-size:${L.li}px;line-height:1.15}
.list i{flex:0 0 ${L.lic}px;height:${L.lic}px;border-radius:50%;display:grid;place-items:center;background:${C.hell};color:${C.akzent}}
.list i svg{width:${L.lic * .55}px;height:${L.lic * .55}px}
.list li.top1{font-weight:800}
.list li.top1 i{background:${C.akzent};color:#fff}
.req{margin-top:${20 * g}px;font-weight:600;font-size:${L.req}px;color:${C.t2}}
.cta{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:${16 * g}px;background:${C.akzent};color:#fff;border-radius:${16 * g}px;padding:${26 * g}px;font-weight:800;font-size:${L.cta}px;letter-spacing:-.01em;box-shadow:0 ${14 * g}px ${34 * g}px rgba(43,89,195,.35)}
.cta svg{width:${L.cta}px;height:${L.cta}px}
.ctaspace{flex:0 0 ${22 * g}px}
.mini{margin-top:${12 * g}px;text-align:center;font-weight:600;font-size:${L.req}px;color:${C.t2}}
${fk === 'quer' ? '.card{justify-content:center}.cta{margin-top:0}' : ''}
</style><div class="c">
${ORBIT('orbit', L.orbit)}
<div class="foto"></div>${L.band ? '<div class="band"></div>' : ''}
<img class="logo" data-key src="${LOGO.hell}" style="${L.logo}" alt="Fachkräfte Kompass">
<div class="card" data-key>
  <div class="top"><span class="chip"><i></i>Neuer Treffer</span><span class="ort">${I.pin}${ORT}</span></div>
  <h1>Zerspanungsmechaniker</h1>
  <div class="sub">Automatendrehtechnik (m/w/d)</div>
  <ul class="list">
    ${BENEFITS.map(([, t], i) => `<li class="${i === 0 ? 'top1' : ''}"><i>${I.check}</i><span>${t}</span></li>`).join('')}
  </ul>
  <div class="req">Voraussetzung: Erfahrung an CNC-Langdrehautomaten</div>
  <div class="ctaspace"></div>
  <div class="cta"><span>${PT('Jetzt in 60 Sek. bewerben')}</span>${I.arrow}</div>
  <div class="mini">Ohne Lebenslauf · Ohne Anschreiben</div>
</div></div>`;
}

const DESIGNS = { vollbild, jobkarte };

(async () => {
  for (const f of Object.values(FOTO)) if (!fs.existsSync(path.join(DIR, '..', 'bilder/website-anonym', f))) throw new Error('Foto fehlt: ' + f);
  for (const f of Object.values(LOGO)) if (!fs.existsSync(path.join(DIR, f))) throw new Error('Logo fehlt: ' + f);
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
        const cs = getComputedStyle(ct), inner = cr.right - parseFloat(cs.paddingRight);
        ct.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.right > inner + 1) bad.push('ragt raus: ' + (el.className || el.tagName)); });
        ct.querySelectorAll('.tile, .list li').forEach(el => { if (el.scrollHeight > el.clientHeight + 1) bad.push('Kachel läuft über'); });
        const kids = [...ct.children].map(e => e.getBoundingClientRect());
        if (kids.length && Math.max(...kids.map(k => k.bottom)) > cr.bottom + 1) bad.push('Inhalt höher als Block');
        return { bad, text: document.body.innerText };
      }, { W: f.w, H: f.h, sT: f.safeTop, sB: f.safeBottom });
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
