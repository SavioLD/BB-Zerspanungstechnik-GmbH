/* =====================================================================
   Creatives Meta Ads – Absender: Fachkräfte Kompass (anonym)
   node creatives/build.cjs

   CI von der-fachkraefte-kompass.com: Nachtblau #0F1B2D · Akzent #2B59C3 ·
   Hellblau #7FA2F0/#9DB8F5/#EAF0FB · Plus Jakarta Sans · Orbit-Linien ·
   Logo bilder/fachkraefte-kompass-logo-hell.svg (unverändert).

   Designs (Pop-Look: freigestellter Mitarbeiter vor riesiger Typo):
     pop      – leuchtendes Akzentblau, „LANGDREHER GESUCHT!", Benefit-Pills
     dreissig – Nachtblau, gigantische blaue „30" + „TAGE URLAUB."
   Formate: post 4:5 1080×1350 · story 9:16 1080×1920 · quer 1,91:1 2400×1256

   Anonym: kein Firmenname/-logo, Ort nur „Raum Pforzheim", Aufnäher
   entfernt, Personen freigestellt (bilder/freigestellt/).
   Das Skript bricht ab bei Firmenhinweisen, Inhalt außerhalb des Bildes
   oder in den Story-Sicherheitszonen.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const ORT = 'Raum Pforzheim';
const P1 = '../bilder/freigestellt/mitarbeiter-1-buste.png';   // Brustbild, Blick nach unten
const P2 = '../bilder/freigestellt/mitarbeiter-2.png';         // lächelnd, rechte Kante läuft aus dem Bild
const LOGO = '../bilder/fachkraefte-kompass-logo-hell.svg';
const VERBOTEN = [/BBZ/i, /Zerspanungstechnik/i, /K[öo]nigsbach/i, /Breitwiese/i, /Braun/i];

const FORMATE = {
  post:  { w: 1080, h: 1350, dsf: 1, safeTop: 0,   safeBottom: 0,   label: '4x5'  },
  story: { w: 1080, h: 1920, dsf: 1, safeTop: 270, safeBottom: 380, label: '9x16' },
  quer:  { w: 1200, h: 628,  dsf: 2, safeTop: 0,   safeBottom: 0,   label: '1-91' },
};

const SV = (d, sw = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const AR = SV('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 2.8);
const CK = SV('<path d="M20 6 9 17l-5-5"/>', 3.2);
const PIN = SV('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>');
const ORB = st => `<svg class="orb" style="${st}" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle cx="591" cy="209" r="11" fill="#fff"/></svg>`;
const JOB = 'Zerspanungsmechaniker Automatendrehtechnik (m/w/d)';
const REQ = 'Erfahrung an CNC-Langdrehautomaten vorausgesetzt';
const CTA = 'Jetzt in 60 Sek<span class="pt">.</span> bewerben';

const base = f => `@font-face{font-family:PJS;src:url("fonts/plus-jakarta-sans-var.woff2") format("woff2");font-weight:400 800}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${f.w}px;height:${f.h}px;overflow:hidden}
.c{position:relative;width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:PJS,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.pt{margin-left:-.16em}.logo{position:absolute;z-index:9}.orb{position:absolute;opacity:.2;z-index:1}
.k{position:absolute}`;

/* ---------------- pop ---------------- */
function pop(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { logo: 'left:56px;top:52px;height:40px', ort: 'right:56px;top:56px;font-size:24px', orb: 'right:-260px;top:120px;width:1000px;height:1000px',
             big: 'left:48px;right:40px;top:140px;font-size:160px', person: 'right:-70px;bottom:0;height:1000px',
             left: 'left:56px;top:540px;width:520px', pill: 34, pillXL: 46, pi: 48, more: 27, gap: 16,
             bottom: 'left:0;right:0;bottom:0;padding:120px 56px 50px', job: 32, req: 23, cta: 40, ctaPad: 26 },
    story: { logo: 'left:56px;top:290px;height:40px', ort: 'right:56px;top:294px;font-size:24px', orb: 'right:-300px;top:520px;width:1100px;height:1100px',
             big: 'left:48px;right:40px;top:400px;font-size:160px', person: 'right:-90px;bottom:0;height:1210px',
             left: 'left:56px;top:860px;width:520px', pill: 34, pillXL: 46, pi: 48, more: 27, gap: 16,
             bottom: 'left:0;right:0;bottom:0;padding:200px 56px 420px', job: 32, req: 23, cta: 40, ctaPad: 26 },
    quer:  { logo: 'left:28px;top:24px;height:22px', ort: 'left:28px;top:58px;font-size:13px', orb: 'right:-120px;top:20px;width:620px;height:620px',
             big: 'left:26px;width:700px;top:92px;font-size:84px', person: 'right:-40px;bottom:0;height:610px',
             left: 'left:28px;top:300px;width:640px;flex-direction:row;flex-wrap:wrap', pill: 17, pillXL: 21, pi: 26, more: 14, gap: 9,
             bottom: 'left:0;width:700px;bottom:0;padding:20px 28px 24px', job: 16, req: 12, cta: 21, ctaPad: 14 },
  }[fk];
  const s = f.dsf > 1 ? .5 : 1;
  return `<style>${base(f)}
.c{background:radial-gradient(120% 90% at 72% 42%,#3a6fe0 0%,#2B59C3 55%,#1f469f 100%)}
.ort{position:absolute;${L.ort};display:flex;align-items:center;gap:.35em;font-weight:700;padding:.4em .75em;border:${2 * s}px solid rgba(255,255,255,.55);border-radius:999px;z-index:9}.ort svg{width:1em;height:1em}
.big{position:absolute;${L.big};font-weight:800;line-height:.86;letter-spacing:-.05em;text-transform:uppercase;z-index:2;white-space:nowrap}
.big .b2{color:#0F1B2D}
.person{position:absolute;${L.person};z-index:3;filter:drop-shadow(0 ${30 * s}px ${60 * s}px rgba(0,0,0,.35))}
.left{position:absolute;${L.left};display:flex;flex-direction:column;gap:${L.gap}px;z-index:5}
.pill{display:flex;align-items:center;gap:${16 * s}px;background:#fff;color:#0F1B2D;font-weight:800;font-size:${L.pill}px;line-height:1.1;padding:${18 * s}px ${26 * s}px ${18 * s}px ${18 * s}px;border-radius:${20 * s}px;box-shadow:0 ${18 * s}px ${40 * s}px rgba(10,20,60,.35);align-self:flex-start}
.pill i{display:grid;place-items:center;width:${L.pi}px;height:${L.pi}px;border-radius:50%;background:#2B59C3;color:#fff;flex:0 0 ${L.pi}px}.pill svg{width:${L.pi * .58}px;height:${L.pi * .58}px}
.pill.xl{font-size:${L.pillXL}px;background:#0F1B2D;color:#fff}.pill.xl i{background:#fff;color:#2B59C3}
.more{font-weight:700;font-size:${L.more}px;color:#EAF0FB;align-self:flex-start;margin-left:${6 * s}px}
.bottom{position:absolute;${L.bottom};background:${fk === 'quer' ? 'none' : 'linear-gradient(180deg,rgba(15,27,45,0) 0%,rgba(15,27,45,.86) 40%,#0F1B2D 100%)'};z-index:6}
.job{font-weight:800;font-size:${L.job}px;letter-spacing:-.01em}.req{font-weight:600;font-size:${L.req}px;color:#A3AEBF;margin-top:${6 * s}px}
.cta{margin-top:${20 * s}px;display:flex;align-items:center;justify-content:center;gap:${16 * s}px;background:#fff;color:#0F1B2D;border-radius:${18 * s}px;padding:${L.ctaPad}px;font-weight:800;font-size:${L.cta}px;box-shadow:0 0 0 ${8 * s}px rgba(255,255,255,.18)}.cta svg{width:${L.cta}px;height:${L.cta}px;color:#2B59C3}
</style><div class="c">${ORB(L.orb)}
<img class="logo k" data-key src="${LOGO}" style="${L.logo}" alt="Fachkräfte Kompass"><div class="ort" data-key>${PIN}${ORT}</div>
<div class="big" data-key>Langdreher<br><span class="b2">gesucht!</span></div>
<img class="person" src="${P2}" alt="">
<div class="left" data-key><div class="pill xl"><i>${CK}</i>30 Tage Urlaub</div><div class="pill"><i>${CK}</i>Urlaubs- &amp; Weihnachtsgeld</div><div class="pill"><i>${CK}</i>JobRad</div><div class="more">+ Altersvorsorge &nbsp;+ Gratis-Getränke</div></div>
<div class="bottom"><div class="inner" data-key><div class="job">${JOB}</div><div class="req">${REQ}</div><div class="cta"><span>${CTA}</span>${AR}</div></div></div></div>`;
}

/* ---------------- dreissig ---------------- */
function dreissig(fk) {
  const f = FORMATE[fk];
  const L = {
    post:  { logo: 'left:56px;top:52px;height:40px', n30: 'left:-30px;top:40px;font-size:860px', person: 'right:-40px;top:250px;height:700px',
             chip: 'left:56px;top:150px;font-size:30px', tu: 'left:56px;top:700px;font-size:122px', list: 'left:56px;top:942px;width:968px', li: 29,
             job: 'left:56px;right:56px;top:1098px;font-size:27px', cta: 'left:56px;right:56px;bottom:52px;font-size:42px;padding:28px' },
    story: { logo: 'left:56px;top:290px;height:40px', n30: 'left:-40px;top:300px;font-size:900px', person: 'right:-40px;top:470px;height:720px',
             chip: 'left:56px;top:360px;font-size:30px', tu: 'left:56px;top:896px;font-size:122px', list: 'left:56px;top:1140px;width:968px', li: 29,
             job: 'left:56px;right:56px;top:1290px;font-size:25px', cta: 'left:56px;right:56px;bottom:420px;font-size:40px;padding:24px' },
    quer:  { logo: 'left:28px;top:24px;height:22px', n30: 'left:-20px;top:30px;font-size:500px', person: 'left:250px;bottom:0;height:470px',
             chip: 'left:640px;top:56px;font-size:15px', tu: 'left:30px;top:410px;font-size:72px', list: 'left:640px;top:110px;width:540px', li: 16,
             job: 'left:640px;right:28px;top:212px;font-size:18px', cta: 'left:640px;right:28px;bottom:28px;font-size:23px;padding:16px' },
  }[fk];
  const s = f.dsf > 1 ? .5 : 1;
  return `<style>${base(f)}
.c{background:radial-gradient(110% 80% at 30% 35%,#18273F 0%,#0F1B2D 60%,#0a1322 100%)}
.n30{position:absolute;${L.n30};font-weight:800;line-height:.8;letter-spacing:-.08em;color:#2B59C3;z-index:1}
.person{position:absolute;${L.person};z-index:3;filter:drop-shadow(0 ${30 * s}px ${60 * s}px rgba(0,0,0,.5));-webkit-mask-image:linear-gradient(180deg,#000 72%,transparent 98%);mask-image:linear-gradient(180deg,#000 72%,transparent 98%)}
.tu{position:absolute;${L.tu};font-weight:800;line-height:.9;letter-spacing:-.045em;text-transform:uppercase;z-index:4;text-shadow:0 ${10 * s}px ${40 * s}px rgba(0,0,0,.45)}
.chip{position:absolute;${L.chip};display:inline-flex;align-items:center;gap:.4em;background:#fff;color:#0F1B2D;font-weight:800;padding:.4em .75em;border-radius:999px;z-index:5}.chip i{width:.4em;height:.4em;border-radius:50%;background:#2B59C3;box-shadow:0 0 0 .16em rgba(43,89,195,.25)}
.list{position:absolute;${L.list};display:flex;flex-wrap:wrap;gap:${12 * s}px;z-index:5}
.list span{font-weight:800;font-size:${L.li}px;padding:.42em .7em;border-radius:${14 * s}px;background:rgba(255,255,255,.1);border:${2 * s}px solid rgba(255,255,255,.2)}
.job{position:absolute;${L.job};font-weight:700;color:#C9D3E3;line-height:1.3;z-index:5}
.cta{position:absolute;${L.cta};display:flex;align-items:center;justify-content:center;gap:.4em;background:#2B59C3;color:#fff;border-radius:${18 * s}px;font-weight:800;box-shadow:0 0 0 ${8 * s}px rgba(43,89,195,.25),0 ${20 * s}px ${50 * s}px rgba(43,89,195,.5);z-index:5}.cta svg{width:1em;height:1em}
</style><div class="c">
<div class="n30">30</div>
<img class="logo k" data-key src="${LOGO}" style="${L.logo}" alt="Fachkräfte Kompass">
<div class="chip" data-key><i></i>Langdreher gesucht · ${ORT}</div>
<img class="person" src="${P1}" alt="">
<div class="tu" data-key>Tage<br>Urlaub<span class="pt">.</span></div>
<div class="list" data-key><span>+ Urlaubs- &amp; Weihnachtsgeld</span><span>+ JobRad</span><span>+ Altersvorsorge</span><span>+ Gratis-Getränke</span></div>
<div class="job" data-key>${JOB} · ${REQ}</div>
<div class="cta" data-key><span>${CTA}</span>${AR}</div></div>`;
}

const DESIGNS = { pop, dreissig };

(async () => {
  for (const f of [P1, P2, LOGO]) if (!fs.existsSync(path.join(DIR, f))) throw new Error('Datei fehlt: ' + f);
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
          const m = el.classList.contains('big') || el.classList.contains('tu') ? 8 : 12;
          if (r.left < m || r.right > W - m || r.top < Math.max(m, sT) || r.bottom > H - Math.max(m, sB)) bad.push(`${el.className}: ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`);
          el.querySelectorAll('*').forEach(c => { const q = c.getBoundingClientRect(); if (q.width && (q.right > W - 8 || q.bottom > H - Math.max(8, sB))) bad.push('ragt raus: ' + (c.className || c.tagName)); });
        });
        /* Inhaltsblöcke dürfen sich nicht überlappen (außer Deko/Typo hinter der Person) */
        const blocks = [...document.querySelectorAll('.left,.inner,.chip,.list,.job,.cta,.ort,.logo')].map(e => [e.className, e.getBoundingClientRect()]);
        for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
          const [a, A] = blocks[i], [b, B] = blocks[j];
          if (A.left < B.right - 2 && B.left < A.right - 2 && A.top < B.bottom - 2 && B.top < A.bottom - 2 && !(a === 'inner' || b === 'inner') ) bad.push(`überlappt: ${a} / ${b}`);
        }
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
