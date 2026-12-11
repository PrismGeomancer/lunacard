// Renders the 1500x500 X/Twitter headers into twitter/. Usage: node tools/make-headers.js
// The avatar covers the bottom-left corner, so no text or logo goes there.
const path = require("path");
const { chromium } = require("playwright-core");
const root = path.join(__dirname, "..");
const BG = "#07080d", CREAM = "#f1ede4";
const grad = (id, a = "#fbe7a6", b = "#bf8c28") =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="64" y1="96" x2="448" y2="416"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// logo C shapes, in the logo's own 512 grid
const moon = (hole, back) => `<circle cx="320" cy="256" r="86" fill="${hole}"/><circle cx="354" cy="232" r="72" fill="${back}"/>`;
const defs = `${grad("g")}
  <mask id="card" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect x="64" y="132" width="384" height="248" rx="40" fill="#fff"/>${moon("#000", "#fff")}<rect x="112" y="235" width="56" height="42" rx="10" fill="#000"/></mask>
  <mask id="cres" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${moon("#fff", "#000")}</mask>`;
const mark = (x, y, w, fill = "url(#g)") => `<g transform="translate(${x} ${y}) scale(${w / 384}) translate(-64 -132)"><rect width="512" height="512" fill="${fill}" mask="url(#card)"/></g>`;
const crescent = (cx, cy, size, fill = "url(#g)", rot = 0) => `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${size / 172}) translate(-311 -256)"><rect width="512" height="512" fill="${fill}" mask="url(#cres)"/></g>`;
const text = (s, x, y, size, { w = 800, fill = CREAM, anchor = "start", space = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="Inter Tight" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${space}">${s}</text>`;

// 1. repeating card pattern, quiet in the middle
function pattern() {
  let tiles = "";
  for (let r = -3; r < 11; r++) for (let c = -3; c < 14; c++) {
    const x = c * 150 + (r % 2 ? 75 : 0), y = r * 90;
    tiles += (r + c) % 2 ? mark(x, y, 96) : `<rect x="${x + 1}" y="${y + 1}" width="94" height="60" rx="10" fill="none" stroke="url(#g)" stroke-width="1.5"/>${crescent(x + 48, y + 31, 30)}`;
  }
  return `<radialGradient id="clear" cx="50%" cy="50%" r="50%" gradientTransform="translate(.5 .5) scale(1.25 1.5) translate(-.5 -.5)"><stop offset=".3" stop-color="${BG}"/><stop offset=".55" stop-color="${BG}" stop-opacity=".82"/><stop offset=".9" stop-color="${BG}" stop-opacity="0"/></radialGradient>
  <rect width="1500" height="500" fill="${BG}"/><g transform="rotate(-12 750 250)" opacity=".55">${tiles}</g><rect width="1500" height="500" fill="url(#clear)"/>
  ${mark(505, 150, 168)}${text("LUNA", 710, 228, 94, { w: 900, space: 8 })}${text("Paid in gold, every hour.", 712, 278, 33, { w: 600, fill: "#f0d89a" })}`;
}
// 2. fine engraved lines, like a banknote
function engraved() {
  let waves = "", rose = "", ticks = "";
  for (let i = 0; i < 34; i++) {
    let d = "";
    for (let x = 0; x <= 1500; x += 6) {
      const y = 405 + Math.sin(x / 130 + i * 0.19) * (34 + 22 * Math.sin(x / 410 + i * 0.09)) + (i - 17) * 3.4;
      d += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    waves += `<path d="${d}"/>`;
  }
  for (let i = 0; i < 36; i++) rose += `<ellipse cx="1160" cy="250" rx="290" ry="112" transform="rotate(${i * 5} 1160 250)"/>`;
  for (let i = 0; i < 120; i++) ticks += `<path transform="rotate(${i * 3} 1160 250)" d="M1160 ${i % 5 ? 76 : 70}V86"/>`;
  return `<rect width="1500" height="500" fill="#090c16"/>
  <g fill="none" stroke="url(#gw)" stroke-width="1" opacity=".42">${waves}</g>
  <g fill="none" stroke="url(#gw)" stroke-width=".8" opacity=".4">${rose}</g>
  <circle cx="1160" cy="250" r="150" fill="#090c16"/><g stroke="url(#gw)" stroke-width="2">${ticks}</g>
  <circle cx="1160" cy="250" r="150" fill="none" stroke="url(#gw)" stroke-width="2"/>
  ${mark(1060, 185, 200)}
  ${text("Paid in gold,", 110, 140, 78, { w: 900, space: -2 })}${text("every hour.", 110, 218, 78, { w: 900, space: -2, fill: "#f0d89a" })}
  ${text("Gold, silver, dollars and euros. Nothing to claim.", 113, 274, 27, { w: 500, fill: "#c9d2dc" })}`;
}
// 3. inverted: dark on gold, moon phases and chips in a grid
function gold() {
  let grid = "";
  for (let r = 0; r < 9; r++) for (let c = 0; c < 26; c++) {
    const x = 30 + c * 60, y = 22 + r * 58, k = (c + r * 2) % 4;
    const o = Math.max(0, Math.min(1, (x - 600) / 650)) * 0.5;
    if (!o || Math.hypot(x - 1180, y - 250) < 205) continue;
    grid += `<g opacity="${o.toFixed(2)}">${k === 0 ? crescent(x, y, 26, BG) : k === 2 ? `<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="5" fill="${BG}"/>` : `<circle cx="${x}" cy="${y}" r="3.5" fill="${BG}"/>`}</g>`;
  }
  return `<linearGradient id="bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1500" y2="500"><stop offset="0" stop-color="#fcebb0"/><stop offset=".55" stop-color="#e3b752"/><stop offset="1" stop-color="#b58220"/></linearGradient>
  <rect width="1500" height="500" fill="url(#bg)"/>${grid}
  ${crescent(1180, 250, 300, BG)}
  ${text("LUNA", 108, 178, 124, { w: 900, fill: BG, space: 6 })}${text("Paid in gold, every hour.", 112, 238, 40, { w: 700, fill: BG })}
  <rect x="114" y="266" width="58" height="42" rx="10" fill="${BG}"/>`;
}

// ---------- asset patterns: gold, silver, dollars (USDC), euros (EURC) ----------
// generic coins and bars drawn here, not the issuers' logos
const METALS = { au: ["#fff0b8", "#d9a93c", "#8a6111", "#3a2804", "Au"], ag: ["#ffffff", "#c3cdd8", "#6f7a88", "#1d242d", "Ag"],
  usd: ["#7fb8f5", "#2f79c9", "#17487f", "#ffffff", "$"], eur: ["#9ea6f2", "#4a52b8", "#252a6e", "#ffffff", "€"] };
const coinDefs = Object.entries(METALS).map(([k, [a, b, c]]) => `<linearGradient id="m-${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("");
const coin = (k, x, y, r) => { const [a, , , ink, sym] = METALS[k]; return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#m-${k})"/><circle r="${r * 0.78}" fill="none" stroke="${a}" stroke-width="${r * 0.05}" opacity=".7"/>${text(sym, 0, r * 0.3, r * 0.84, { w: 800, fill: ink, anchor: "middle" })}</g>`; };
const bar = (k, x, y, w) => { const [a, , , ink, sym] = METALS[k]; return `<g transform="translate(${x} ${y}) scale(${w / 100})"><path d="M-36 -24H36L50 24H-50Z" fill="url(#m-${k})" stroke="url(#m-${k})" stroke-width="6" stroke-linejoin="round"/><path d="M-30 -17H30L40 17H-40Z" fill="none" stroke="${a}" stroke-width="2" opacity=".7"/>${text(sym, 0, 9, 26, { w: 800, fill: ink, anchor: "middle" })}</g>`; };
const lockup = () => `${mark(505, 150, 168)}${text("LUNA", 710, 228, 94, { w: 900, space: 8 })}${text("Paid in gold, every hour.", 712, 278, 33, { w: 600, fill: "#f0d89a" })}`;
const clearing = `<radialGradient id="clear2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(785 215) scale(560 270)"><stop offset=".45" stop-color="${BG}"/><stop offset=".65" stop-color="${BG}" stop-opacity=".85"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient><rect width="1500" height="500" fill="url(#clear2)"/>`;
// 4. tidy diagonal repeat of coins and bars
function assetGrid() {
  let t = "";
  const kinds = ["au", "usd", "ag", "eur"];
  for (let r = -4; r < 11; r++) for (let c = -3; c < 17; c++) {
    const x = c * 112 + (r % 2 ? 56 : 0), y = r * 90, k = kinds[(((c + 2 * r) % 4) + 4) % 4];
    t += (k === "au" || k === "ag") && r % 2 ? bar(k, x, y, 78) : coin(k, x, y, 33);
  }
  return `<rect width="1500" height="500" fill="${BG}"/><g transform="rotate(-12 750 250)" opacity=".85">${t}</g>${clearing}${lockup()}`;
}
// 5. loose coins and bars at three depths
function assetFloat() {
  const items = [ // kind, shape, x, y, size, tilt, depth (0 near, 1 mid, 2 far)
    ["au","c",150,120,82,-12,0],["usd","c",350,70,40,10,1],["ag","b",330,235,128,-16,0],["eur","c",95,300,34,0,2],["au","b",500,60,70,14,2],
    ["ag","c",470,400,52,8,1],["au","c",640,440,30,0,2],["usd","c",830,70,28,-8,2],["eur","c",900,420,46,-14,1],["au","b",1180,105,150,12,0],
    ["usd","c",1350,300,86,14,0],["ag","c",1050,395,52,-6,1],["eur","c",1420,80,42,0,1],["au","c",1180,430,48,10,1],["ag","b",1035,60,62,-20,2],["au","c",260,440,44,16,1]];
  const art = items.sort((a, b) => b[6] - a[6]).map(([k, s, x, y, z, a, d]) =>
    `<g opacity="${[1, 0.7, 0.35][d]}" ${d === 2 ? 'filter="url(#soft)"' : ""} transform="rotate(${a} ${x} ${y})">${s === "c" ? coin(k, x, y, z) : bar(k, x, y, z)}</g>`).join("");
  return `<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><radialGradient id="sky" cx=".52" cy=".42" r=".75"><stop offset="0" stop-color="#1c2438"/><stop offset="1" stop-color="${BG}"/></radialGradient>
  <rect width="1500" height="500" fill="url(#sky)"/>${art}${lockup()}`;
}
// 6. engraved gold line pattern of the four assets
function assetLines() {
  let t = "";
  const syms = ["Au", "$", "Ag", "€"];
  for (let r = -4; r < 11; r++) for (let c = -3; c < 17; c++) {
    const x = c * 100 + (r % 2 ? 50 : 0), y = r * 84, i = (((c + 2 * r) % 4) + 4) % 4;
    t += `<g transform="translate(${x} ${y})" fill="none" stroke="url(#gw)" stroke-width="1.6">${i % 2 ? '<circle r="31"/><circle r="25" stroke-dasharray="2 4"/>' : '<path d="M-27 -21H27L37 21H-37Z" stroke-linejoin="round"/>'}</g>${text(syms[i], x, y + 8, 23, { w: 700, fill: "url(#gw)", anchor: "middle" })}`;
  }
  return `<rect width="1500" height="500" fill="${BG}"/><g transform="rotate(-12 750 250)" opacity=".6">${t}</g>${clearing}${lockup()}`;
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1500, height: 500 } });
  for (const [name, art] of [["header-1-pattern", pattern()], ["header-2-engraved", engraved()], ["header-3-gold", gold()], ["header-4-assets-grid", assetGrid()], ["header-5-assets-float", assetFloat()], ["header-6-assets-lines", assetLines()]]) {
    const wave = `<linearGradient id="gw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1500" y2="500"><stop offset="0" stop-color="#bf8c28"/><stop offset=".6" stop-color="#fbe7a6"/><stop offset="1" stop-color="#bf8c28"/></linearGradient>`;
    await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&display=block" rel="stylesheet"><style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="1500" height="500" viewBox="0 0 1500 500"><defs>${defs}${wave}${coinDefs}</defs>${art}</svg>`, { waitUntil: "networkidle" });
    await page.evaluate(async () => { await Promise.all([500, 600, 700, 900].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))); await document.fonts.ready; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(root, "twitter", name + ".png") });
  }
  await browser.close();
  console.log("done");
})();
