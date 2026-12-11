# LUNA: improvements for the existing site

You are working on `index.html` (single-file site) and `luna-logo.svg` for LUNA, a Solana coin whose creator-fee pot is swapped every hour into tokenized gold, silver, USDC and EURC and sent to holder wallets by bag size. Nothing to claim. The holder's connected wallet is shown as their "LUNA card".

## Ground rules (do not break)
- Keep the existing structure, section ids (`hero`, `sectionPin`, `control`, `faq`, `cta`), the pinned card scanner, the hero scene (fixed 880x640, scaled by `fit()`), the bento grid and the super-footer.
- All links, addresses and numbers come from the `CONFIG` object at the top of the script. Empty values hide their element. Add every new setting there.
- Truth rules: never promise price, returns or profit. Never call LUNA a bank, account, debit card, savings product or guaranteed hedge. The card is the user's wallet shown as a card. Show only what is read live from chain or an API, or set in CONFIG. Illustrative content stays labelled "Example" until real data replaces it.
- Wallet connection stays read-only: connect gives the address, never ask for a signature or a transaction.
- Static hosting only (GitHub Pages, can be served from a subpath). No backend, no API keys in the page.

## 1. Robustness (do first)
1. Self-host GSAP 3.12.5, ScrollTrigger and three.js r128 in `/vendor`, with the CDN as fallback. If GSAP or THREE fails to load, the page must still render and scroll normally (guard every `gsap.*`, `ScrollTrigger.*` and `new ParticleSystem` call).
2. Add `CONFIG.rpc` fallback list (try the next RPC on 429/5xx). Cache RPC results for 30 s in memory.
3. Fill `CONFIG.mix[].mint` for gold and silver only after verifying the mint addresses on Solscan/Jupiter. Leave them empty if unsure.

## 2. Real data instead of examples
4. **Drop log.** Add `CONFIG.payoutWallet`. When set, read its recent transactions (`getSignaturesForAddress` + `getTransaction` jsonParsed, max 25) and show real outgoing transfers of the mix tokens in the "One drop" ledger: wallet (shortened), amount + symbol, time, Solscan link. Group by hour as rounds. Replace the "Example round" label with "Live" only in that case. Keep the example rows and label when `payoutWallet` is empty.
5. **Totals box** under the ledger: total sent per asset, number of rounds, wallets paid (all computed from the fetched transactions; say "last N rounds" if not the full history).
6. **Live bar under the hero** (from DexScreener `latest/dex/tokens/{mint}`): price, market cap, 24h volume and, if `CONFIG.feeRate > 0`, "pot building this hour ≈ $X" (labelled as an estimate). Hide the bar before launch.

## 3. The LUNA card
7. Use the Wallet Standard (`@wallet-standard/app`, bundled into `/vendor`) to list installed wallets and show a small picker when more than one is found. Keep the injected-provider fallback.
8. On mobile with no wallet injected, show "Open in Phantom" / "Open in Solflare" deep links (their browse URLs with this page's URL).
9. Card front: total value in USD of the gold, silver, USDC and EURC held (prices from Jupiter's public price API, keyless), plus an "Eligible" or "Below minimum" badge from `CONFIG.minHold`.
10. Card back (click or tap to flip, 3D, respects reduced motion): drops this wallet received from `payoutWallet` (count, last drop time, total per asset).
11. Pointer tilt and a holographic sheen on the card (reuse the hero tilt logic). Card theme switches to silver if the wallet holds more silver than gold.
12. "Share my card" button: render the card to a 1200x630 PNG on a canvas (wallet shortened, no full address unless the user ticks a box) and download it. Never upload anything.

## 4. Design and motion
13. A 4 s intro (skippable, skipped on repeat visits via localStorage in try/catch, skipped under reduced motion): night sky, the moon rises, a few gold and silver coins drop through the scanner line, the LUNA wordmark resolves.
14. Hero headline: the word "gold." cycles through gold. / silver. / dollars. / euros. every 2.5 s with a short blur swap. Each word uses its own gradient (gold, silver, green, blue). Width must not jump: reserve the longest word's width.
15. The hero coins that drop into the water line should land in time with the checklist step "Sent to wallets".
16. Countdown: at :00 play a short "drop" moment (beam flash, the coins fall, the eyebrow says "Drop going out") then restart.
17. OG image (1200x630 PNG) and favicon PNGs (32, 180, 512) generated from `luna-logo.svg`; add the meta tags.

## 5. Copy additions
18. A short "Why metal" strip between the scanner and the vault, three items: "Doesn't trade like memecoins", "Lands in your wallet", "Yours to keep or sell". One sentence each, no performance claims.
19. A "Rules" grid of big numbers in the vault: `60 min` between drops, `0` claims, `4` assets, `{feeSplit}%` to holders, `{minHold}` minimum bag. All values from CONFIG; hide any tile whose value is empty.

## 6. Quality
20. Test at 320, 375, 768, 1024 and 1440 px; no horizontal scroll. Test with reduced motion on.
21. Keyboard: every control reachable, visible focus, card flip on Enter/Space, `aria-live` on the card reader log.
22. Lighthouse: performance 85+ on desktop, accessibility 95+. Pause all RAF loops and intervals when their section is off screen or the tab is hidden.
23. Grep the final file for `nova|guarantee|profit|returns|100x|airdrop|reward|bank account|debit` and fix or justify every hit.

When you're done, give a short summary: what was verified against live chain/API data, what was only tested with mocks, and every CONFIG value I still need to fill in.
