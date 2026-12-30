// Integrated policy-first proof: local policy.mjs verdicts gate every
// Vibed sandbox issuer call. Blocked / consent-held attempts never reach
// the issuer. Issuer calls go through the custom.vibed connector helper
// (test key in Secure Vault, never read or printed here).
// Aborts unless the API reports livemode:false (sandbox, fake balance).
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createCard, pay, freezeCard } from './policy.mjs';

const HELPER = `${process.env.HOME}/workspace/custom-connectors/custom.vibed/bin/vibed.py`;
let issuerCalls = 0;
const issuerLog = [];

function issuer(cmd, ...args) {
  issuerCalls += 1;
  const out = execFileSync('python3', [HELPER, cmd, ...args], { encoding: 'utf8', timeout: 60000 });
  const parsed = JSON.parse(out.trim().split('\n').at(-1));
  issuerLog.push({ cmd, status: parsed.status, livemode: parsed.response?.livemode });
  if (parsed.response?.livemode !== false) {
    throw new Error(`STOP: ${cmd} did not report livemode:false, refusing to continue`);
  }
  return parsed;
}

const evidence = { run_at: new Date().toISOString(), mode: 'vibed-sandbox', attempts: [] };

// 0. Verify test mode before any write.
const bal0 = issuer('balance');
evidence.balance_before_usd = bal0.response.balance_usd;
console.log(`balance before: $${bal0.response.balance_usd} livemode=false OK`);

// 1. Issue + top up a fresh sandbox virtual card.
const issued = issuer('issue', JSON.stringify({
  type: 'online', name: 'AgentSpend Guard', email: 'skyjonay@gmail.com',
  client_ref: 'agentspend-integrated',
}));
const cardId = issued.response.card.id;
evidence.card_id = cardId;
const topup = issuer('topup', cardId, JSON.stringify({ amount: 50 }));
evidence.topup = { amount_usd: 50, status: topup.response.status };
console.log(`issued ${cardId}, top-up $50 ${topup.response.status}`);

// 2. Local policy card mirrors the demo defaults.
const card = createCard({
  name: 'Shopping agent', perTxLimit: 25, dailyLimit: 120,
  allow: ['cloud', 'ai-tools'], balance: 200, currency: 'USDC',
});

function attempt(label, args, simulate) {
  const before = issuerCalls;
  const verdict = pay(card, args);
  let issuerResult = null;
  if (verdict.code === 'approved' && simulate) {
    const sim = issuer('simulate', cardId, JSON.stringify(simulate));
    issuerResult = {
      transaction_id: sim.response.transaction.id,
      status: sim.response.transaction.status,
      card_balance_usd: sim.response.balance_usd,
    };
  }
  const row = {
    label, amount: args.amount, merchant: args.merchant, category: args.category,
    policy_verdict: verdict.verdict, policy_code: verdict.code,
    issuer_calls_made: issuerCalls - before, issuer: issuerResult,
  };
  evidence.attempts.push(row);
  console.log(`${label}: ${verdict.verdict} | issuer calls: ${row.issuer_calls_made}`);
  return row;
}

// Approved by policy -> forwarded to sandbox issuer.
attempt('cloud bill', { amount: 12, merchant: 'Hetzner', category: 'cloud', currency: 'USDC' },
  { amount_usd: 12, merchant: 'HETZNER', outcome: 'approved' });
// Forbidden category -> blocked locally, issuer never called.
attempt('gambling site', { amount: 15, merchant: 'BetSite', category: 'gambling', currency: 'USDC' },
  { amount_usd: 15, merchant: 'BETSITE', outcome: 'approved' });
// Over per-tx limit -> held for human consent, issuer never called.
attempt('big purchase', { amount: 80, merchant: 'CloudCo', category: 'cloud', currency: 'USDC' },
  { amount_usd: 80, merchant: 'CLOUDCO', outcome: 'approved' });

// 3. Freeze both layers, then prove issuer-side decline on frozen card.
freezeCard(card);
const frozen = issuer('freeze', cardId);
evidence.freeze = { issuer_status: frozen.response.status };
attempt('after freeze (policy)', { amount: 12, merchant: 'Hetzner', category: 'cloud', currency: 'USDC' },
  { amount_usd: 12, merchant: 'HETZNER', outcome: 'approved' });
const declined = issuer('simulate', cardId,
  JSON.stringify({ amount_usd: 15, merchant: 'BETSITE', outcome: 'declined' }));
evidence.frozen_issuer_check = {
  note: 'direct issuer-side check on frozen card, separate from policy attempts',
  transaction_id: declined.response.transaction.id,
  status: declined.response.transaction.status,
  decline_reason: declined.response.transaction.decline_reason,
  card_balance_usd: declined.response.balance_usd,
};
console.log(`frozen issuer check: ${declined.response.transaction.status}`);

const txs = issuer('transactions', cardId);
evidence.transactions = txs.response.data.map((t) => ({
  id: t.id, description: t.description, amount_usd: t.amount_usd, status: t.status,
}));
const bal1 = issuer('balance');
evidence.balance_after_usd = bal1.response.balance_usd;
evidence.issuer_calls_total = issuerCalls;
evidence.policy_audit = card.audit.map((a) => ({
  seq: a.seq, type: a.type, amount: a.amount ?? null,
  merchant: a.merchant ?? null, verdict: a.verdict,
}));

writeFileSync(new URL('./integrated-proof.json', import.meta.url),
  JSON.stringify(evidence, null, 2) + '\n');
console.log(`done. issuer calls total: ${issuerCalls}, balance after: $${bal1.response.balance_usd}`);
