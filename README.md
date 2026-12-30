# AgentSpend Guard (applied as KartuAgen) — Vibed $25,000 Hackathon

**Concept:** Agent-guarded virtual cards for Indonesian freelancers and AI agents, built on Vibed's white-label Cards API. Policy layer on top: per-transaction limit, cumulative daily limit, category + merchant allowlists, human consent over limit, freeze, audit log. Planned fee 1% on top-ups (within Vibed's 0-3% band) so it keeps earning after the hackathon.

**Track:** Cards (primary), Bring users to Solana (secondary angle: IDR earners onboarding to USDC cards).

**Status:** Application submitted 27 Dec 2026 (solo, Indonesia, white-label Cards API; launch token declared as intention only — no token launched, no fee paid, no signing, no KYC done). Applications close 31 Dec 2026; build + voting until 7 Jan 2027; sandbox test key self-serve from developer dashboard.

## Run the demo (offline, zero dependencies)

Static version (the live-product link for submission — any static host, e.g. GitHub Pages):

```bash
python3 -m http.server 4173   # then open http://localhost:4173/index.html
```

Or the bundled zero-dependency server:

```bash
node server.mjs        # then open http://localhost:4173
node --test            # 54/54 tests
```

`index.html` is the exact page `server.mjs` renders (a test keeps them in sync); it imports `./policy.mjs` relatively, so both files must be deployed side by side. Note: opening `index.html` via `file://` may be blocked by browser module CORS rules — serve it over HTTP(S) instead.

The demo is **SANDBOX/MOCK**: no real money, no real card numbers, no deposit. The browser demo itself makes no Vibed API call; the real Vibed sandbox proof runs are documented in SANDBOX-EVIDENCE.md and INTEGRATED-PROOF.md. Create a guarded card, fire agent payment presets (cloud bill, AI credits, gambling, over-limit, wrong currency), approve consent as owner, freeze the card, and read the audit log. The "Run 60-second demo script" button plays the whole story. The page imports the exact `policy.mjs` the tests cover and makes zero external requests.

## Files

- `policy.mjs` — policy engine: per-tx consent gate, cumulative daily limit (Jakarta-midnight reset), forbidden categories, category/merchant allowlists, freeze, currency check, velocity limit, idempotency, integer-cent money, audit log.
- `adapter.mjs` — Vibed Cards sandbox client mapped to the verified docs (2026-12-30): policy-first gate (blocked/consent verdicts never reach the network), mock mode with zero network without a key, refuses any key not starting `vbd_test_`, unique Idempotency-Key per POST, key-redacted errors. Real sandbox proof runs completed 2026-12-30, see SANDBOX-EVIDENCE.md and INTEGRATED-PROOF.md.
- `prove-integrated.mjs` + `integrated-proof.json` + `INTEGRATED-PROOF.md` — connected policy-first proof run 2026-12-30: approved attempt forwarded to Vibed sandbox, gambling/consent/frozen attempts made zero issuer calls.
- `prove-sandbox.mjs` — one-command judge proof once a test key exists (issue → topup → policy-approved simulate → policy block with zero network → freeze → simulate declined); refuses to run without a key.
- `INTEGRATION.md` — exact steps when the test key arrives, proof sequence, and honest claim wording before/after integration is proven.
- `index.html` — static deployable demo page (same UI as `server.mjs`, imports `./policy.mjs`, zero external requests); deploy next to `policy.mjs` on any static host.
- `server.mjs` — zero-dependency demo server + one-page UI (source of `index.html`).
- `policy.test.mjs`, `demo.test.mjs`, `adapter.test.mjs` — 54 tests, all green (adapter tests use mock fetch, no network).
- `PITCH.md` — problem, solution, why Solana/Vibed, architecture, security, roadmap, AI-assisted disclosure.
- `DEMO-SCRIPT.md` — 60–90s presenter script + click map.
- `CRITIC.md` — honest audit, critic scores before/after, ranked weaknesses.

## Verified official facts (2026-12-27, rules lane re-verifying)

- $25,000 USDC on Solana, 4 tracks: Cards, Social trading, Bring users to Solana, Community choice. Split per track not published on the page read.
- Applications close 31 December (X post @vibedcards); building + community voting until 7 January.
- Apply free, form only needs email; solo or team up to 5.
- Every project built on a Solana token: launch on Vibed launchpad (launch fee in USDC) or bring existing token (free). Mint can be added later.
- Cards API sandbox keys test without real money.
- Winners pass a basic identity check before payout. Indonesia is not explicitly excluded on pages read, but eligibility is not explicitly confirmed either.
- Judging: real users/usage, product quality, depth of Vibed use, Solana use, originality. Community choice = votes from Vibed accounts.

## Status

Submitted to the Vibed hackathon (#17), editable until 7 Jan 2027 UTC. Real Vibed sandbox proof completed 2026-12-30: test virtual card issued, $50 top-up, $12 approved purchase, freeze, $15 declined, all livemode false (SANDBOX-EVIDENCE.md). Integrated policy-first proof also completed 2026-12-30: policy-approved $12 forwarded to sandbox issuer, gambling $15 blocked, $80 consent-held, and post-freeze attempt each made zero issuer calls (INTEGRATED-PROOF.md). Live demo: https://raw.githack.com/Mrgon134/agentspend-guard/main/index.html
2. Public deploy of the demo + recorded video + real sandbox testers/votes before 7 Jan.
3. Token decision and any fee/signing: bowo's call only, nothing launched or paid.
4. Winner identity check at payout: bowo's step.

**Risk flags:** anonymous team, card-issuing partner unnamed (third-party investigation, unverified by us), no-KYC card model. Sandbox only until legitimacy clearer; never deposit real funds to test.

**Odds (honest):** application in + working tested demo raises this from policy toy to credible entry; cash still needs sandbox integration + real users/votes. See CRITIC.md for scored weaknesses.
