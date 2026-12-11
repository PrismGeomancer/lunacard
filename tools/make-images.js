// Rebuilds assets/favicon-*.png, assets/og.png and logos/preview.png.
// Usage: node tools/make-images.js [logo.svg]     (needs playwright-core and an installed Chrome)
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright-core");
const root = path.join(__dirname, "..");
const uri = (f) => "data:image/svg+xml;base64," + fs.readFileSync(path.resolve(root, f)).toString("base64");
const logo = process.argv[2] || "luna-logo.svg";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  const shot = async (w, h, html, out) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<style>*{margin:0;box-sizing:border-box}body{overflow:hidden}</style>${html}`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); await new Promise((r) => setTimeout(r, 300)); });
    await page.screenshot({ path: path.join(root, out), omitBackground: true });
  };
  for (const s of [32, 180, 512]) await shot(s, s, `<img src="${uri(logo)}" width="${s}" height="${s}">`, `assets/favicon-${s}.png`);
  await shot(1200, 630, `<div style="width:1200px;height:630px;display:flex;align-items:center;gap:70px;padding:0 90px;background:radial-gradient(circle at 20% 40%,#1c2438,#07080d 70%);font-family:'Helvetica Neue',Arial,sans-serif;color:#f1ede4">
    <img src="${uri(logo)}" width="360" height="360">
    <div><div style="font-size:40px;font-weight:700;letter-spacing:8px;color:#f0d89a">LUNA</div>
    <div style="margin-top:20px;font-size:84px;font-weight:900;line-height:1;letter-spacing:-3px">Paid in gold,<br>every hour.</div>
    <div style="margin-top:28px;font-size:30px;color:#c9d2dc">Gold, silver, dollars and euros. Nothing to claim.</div></div></div>`, "assets/og.png");

  const names = [["round-2/a-carved-card", "A · Carved card", "The moon is cut out of the card"], ["round-2/b-carved-moon", "B · Carved moon", "The card is cut out of the moon"], ["round-2/c-punched", "C · Punched", "A crescent cut through the card"]];
  await shot(1260, 690, `<div style="width:1260px;height:690px;background:#14161d;display:flex;font-family:'Helvetica Neue',Arial,sans-serif;color:#f1ede4">${names.map(([f, n, d]) => {
    const u = uri(`logos/${f}.svg`);
    return `<div style="width:420px;padding:40px;text-align:center"><img src="${u}" width="340" height="340">
      <div style="margin-top:22px;font-size:26px;font-weight:700">${n}</div><div style="margin-top:6px;font-size:17px;color:#aab2be">${d}</div>
      <div style="margin-top:28px;display:flex;align-items:center;justify-content:center;gap:14px;background:#07080d;border-radius:16px;padding:18px"><img src="${u}" width="52" height="52"><b style="font-size:34px;letter-spacing:7px">LUNA</b></div>
      <div style="margin-top:24px;display:flex;justify-content:center;align-items:center;gap:20px"><img src="${u}" width="64" height="64"><img src="${u}" width="32" height="32"><img src="${u}" width="16" height="16"></div></div>`; }).join("")}</div>`, "logos/round-2/preview.png");
  await browser.close();
  console.log("done");
})();
