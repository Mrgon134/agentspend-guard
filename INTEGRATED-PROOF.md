# Integrated policy-first proof — AgentSpend Guard

Run 2026-12-30 13:07 WIB (06:07 UTC). One connected flow: the local
`policy.mjs` engine evaluates every attempt first, and only an approved
verdict is forwarded to the real Vibed sandbox issuer API
(`livemode: false` verified on every response, fake balance, no real
money, no real card). Script: `prove-integrated.mjs`. Raw redacted
evidence: `integrated-proof.json`.

## Sequence and issuer-call accounting

| Attempt | Policy verdict | Issuer calls |
|---|---|---|
| Issue sandbox virtual card `card_test_online_eae3qn70ks` + $50 top-up | setup | 2 |
| Cloud bill $12, Hetzner, cloud | approved | 1 simulate, tx `tx_test_r6v5pvhmi6` success, card balance $38 |
| Gambling site $15, BetSite, gambling | blocked: category forbidden | **0** |
| Big purchase $80, CloudCo, cloud | consent_required: over limit | **0** |
| Freeze (policy + issuer) | info | 1 freeze, issuer status frozen |
| Cloud bill $12 after freeze | blocked: card frozen | **0** |
| Direct issuer-side check on frozen card, $15 | n/a, separate check | 1 simulate, tx `tx_test_5mzxjlht4g` declined |

Balance before $937.95 fake, after $875.90 fake (card issue + top-up
charges in sandbox pricing). Transactions on the card: top-up +$50,
HETZNER -$12 success, BETSITE -$15 declined. The gambling and
consent-held attempts produced no issuer transaction at all, which is
the point: a blocked agent never reaches the card network.

## Honest scope

This proves the policy layer and the Vibed sandbox issuer work as one
gated flow. It does not prove live cards, real users, or real money:
the browser demo is still labelled sandbox/mock and makes no API call
itself, and every amount above is fake sandbox balance.
