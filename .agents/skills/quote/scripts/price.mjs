#!/usr/bin/env node
/* ==========================================================================
   price.mjs: deterministic costing for the quote skill.
   Usage:  node price.mjs <costing.json> [--out <costing.md>] [--json]

   Reads a costing input, prints the internal costing as markdown (or writes
   it with --out), and exits 1 with every problem listed when the input is
   invalid. --json prints the computed figures instead. Dependency-free.

   Input (money in the quote currency, effort in hours):
   {
     "client": "Client name",                   optional, used in the heading
     "currency": "PHP",                         required, ISO 4217 code
     "locale": "en-PH",                         optional, default "en-US"
     "rate": 1500,                              required, > 0
     "rateUnit": "hour",                        "hour" (default) or "day"
     "hoursPerDay": 8,                          used when rateUnit is "day"
     "overheads": [                             optional, % of estimated effort
       { "name": "QA and testing", "pct": 20 },
       { "name": "Project management", "pct": 10 }
     ],
     "contingencyPct": 15,                      optional, default 0
     "roundTo": 1000,                           optional, phase and add-on prices
                                                round UP to this, default 1
     "discount": { "pct": 5 },                  optional, or { "amount": 10000 }
     "tax": { "label": "VAT", "pct": 12 },      optional, added on top
     "team": { "people": 2, "hoursPerWeek": 30 },  optional, for the timeline
     "phases": [                                required, at least one
       { "name": "Foundation", "items": [
         { "name": "Authentication", "o": 10, "m": 18, "p": 30, "note": "optional" },
         { "name": "Mock-up and discovery", "fixed": 25000 },
         { "name": "Credit: mock-up fee paid", "fixed": -25000 }
       ] }
     ],
     "addons": [ { "name": "Native apps", "o": 80, "m": 120, "p": 180 } ],
     "recurring": [ { "name": "Hosting", "amount": 3500, "per": "month" } ],
     "milestones": [ { "name": "Deposit on signing", "pct": 30 } ]   must sum to 100
   }

   An estimated item has o <= m <= p hours (optimistic, likely, pessimistic)
   and may override "rate" (same unit as the top-level rate). Expected hours
   use the PERT mean (o + 4m + p) / 6. A fixed item is a set amount that skips
   overheads, contingency, and rounding; it may be negative for a credit.
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const sum = (list, pick) => list.reduce((total, x) => total + pick(x), 0);

export function price(input) {
  const problems = [];
  const need = (ok, message) => { if (!ok) problems.push(message); return ok; };
  const cfg = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  need(cfg === input, 'the costing must be a JSON object');

  const currency = typeof cfg.currency === 'string' ? cfg.currency.toUpperCase() : '';
  const locale = typeof cfg.locale === 'string' && cfg.locale ? cfg.locale : 'en-US';
  let money;
  try {
    money = new Intl.NumberFormat(locale, { style: 'currency', currency });
  } catch {
    need(false, `currency "${cfg.currency}" with locale "${locale}" is not a valid ISO 4217 currency`);
    money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  }
  const digits = money.resolvedOptions().maximumFractionDigits;
  const unit = 10 ** digits;
  const roundMoney = (x) => Math.round((x + Number.EPSILON) * unit) / unit;

  const rateUnit = cfg.rateUnit ?? 'hour';
  need(rateUnit === 'hour' || rateUnit === 'day', 'rateUnit must be "hour" or "day"');
  const hoursPerDay = cfg.hoursPerDay ?? 8;
  need(isNum(hoursPerDay) && hoursPerDay > 0, 'hoursPerDay must be a number above 0');
  need(isNum(cfg.rate) && cfg.rate > 0, 'rate must be a number above 0 (never invent one: ask the user)');
  const toHourly = (r) => (rateUnit === 'day' ? r / hoursPerDay : r);

  const overheads = Array.isArray(cfg.overheads) ? cfg.overheads : [];
  need(cfg.overheads === undefined || Array.isArray(cfg.overheads), 'overheads must be a list');
  overheads.forEach((o, i) => {
    need(typeof o?.name === 'string' && o.name.trim(), `overheads[${i}] needs a name`);
    need(isNum(o?.pct) && o.pct >= 0 && o.pct <= 100, `overheads[${i}].pct must be 0 to 100`);
  });
  const contingencyPct = cfg.contingencyPct ?? 0;
  need(isNum(contingencyPct) && contingencyPct >= 0 && contingencyPct <= 100, 'contingencyPct must be 0 to 100');
  const roundTo = cfg.roundTo ?? 1;
  need(isNum(roundTo) && roundTo > 0, 'roundTo must be a number above 0');

  const checkEstimate = (item, where) => {
    if (!need(item && typeof item === 'object', `${where} must be an object`)) return 'bad';
    need(typeof item.name === 'string' && item.name.trim(), `${where} needs a name`);
    if (item.fixed !== undefined) {
      need(isNum(item.fixed), `${where}.fixed must be a number`);
      need(item.o === undefined && item.m === undefined && item.p === undefined, `${where} is fixed, so it cannot also have o/m/p hours`);
      return 'fixed';
    }
    const ok = need(isNum(item.o) && isNum(item.m) && isNum(item.p), `${where} needs numeric o, m, and p hours (or a fixed amount)`);
    if (ok) need(item.o >= 0 && item.o <= item.m && item.m <= item.p && item.p > 0, `${where} must satisfy 0 <= o <= m <= p and p > 0`);
    if (item.rate !== undefined) need(isNum(item.rate) && item.rate > 0, `${where}.rate must be a number above 0`);
    return 'estimate';
  };

  const phasesIn = Array.isArray(cfg.phases) ? cfg.phases : [];
  need(phasesIn.length > 0, 'phases must list at least one phase');
  phasesIn.forEach((ph, i) => {
    need(typeof ph?.name === 'string' && ph.name.trim(), `phases[${i}] needs a name`);
    need(Array.isArray(ph?.items) && ph.items.length > 0, `phases[${i}] needs at least one item`);
    (Array.isArray(ph?.items) ? ph.items : []).forEach((it, j) => checkEstimate(it, `phases[${i}].items[${j}]`));
  });
  const addonsIn = Array.isArray(cfg.addons) ? cfg.addons : [];
  addonsIn.forEach((a, i) => need(checkEstimate(a, `addons[${i}]`) === 'estimate', `addons[${i}] must be estimated in o/m/p hours`));
  const recurring = Array.isArray(cfg.recurring) ? cfg.recurring : [];
  recurring.forEach((r, i) => {
    need(typeof r?.name === 'string' && r.name.trim(), `recurring[${i}] needs a name`);
    need(isNum(r?.amount) && r.amount >= 0, `recurring[${i}].amount must be 0 or more`);
    need(r?.per === undefined || typeof r.per === 'string', `recurring[${i}].per must be text such as "month"`);
  });
  const milestones = Array.isArray(cfg.milestones) ? cfg.milestones : [];
  milestones.forEach((m, i) => {
    need(typeof m?.name === 'string' && m.name.trim(), `milestones[${i}] needs a name`);
    need(isNum(m?.pct) && m.pct > 0, `milestones[${i}].pct must be above 0`);
  });
  if (milestones.length) {
    const total = sum(milestones, (m) => (isNum(m?.pct) ? m.pct : 0));
    need(Math.abs(total - 100) < 1e-6, `milestone percentages add up to ${total}, not 100`);
  }
  const discount = cfg.discount;
  if (discount !== undefined) {
    const hasPct = isNum(discount?.pct), hasAmount = isNum(discount?.amount);
    need(hasPct !== hasAmount, 'discount needs exactly one of pct or amount');
    if (hasPct) need(discount.pct >= 0 && discount.pct < 100, 'discount.pct must be 0 to below 100');
    if (hasAmount) need(discount.amount >= 0, 'discount.amount must be 0 or more');
  }
  const tax = cfg.tax;
  if (tax !== undefined) {
    need(isNum(tax?.pct) && tax.pct >= 0 && tax.pct <= 100, 'tax.pct must be 0 to 100');
    need(tax?.label === undefined || typeof tax.label === 'string', 'tax.label must be text');
  }
  const team = cfg.team;
  if (team !== undefined) {
    need(isNum(team?.people) && team.people > 0, 'team.people must be above 0');
    need(isNum(team?.hoursPerWeek) && team.hoursPerWeek > 0, 'team.hoursPerWeek must be above 0');
  }

  if (problems.length) return { ok: false, problems };

  /* ---------- figures ---------- */
  const ovhPct = sum(overheads, (o) => o.pct);
  const ovhFactor = 1 + ovhPct / 100;
  const contFactor = 1 + contingencyPct / 100;
  const load = ovhFactor * contFactor;
  const ceilTo = (x) => Math.ceil(roundMoney(x) / roundTo - 1e-9) * roundTo;

  const estimate = (it) => {
    const hourly = toHourly(it.rate ?? cfg.rate);
    const e = (it.o + 4 * it.m + it.p) / 6;
    return { name: it.name, note: it.note ?? '', o: it.o, m: it.m, p: it.p, e, hourly,
      costO: it.o * hourly, costE: e * hourly, costP: it.p * hourly };
  };

  const phases = phasesIn.map((ph) => {
    const items = ph.items.map((it) => (it.fixed !== undefined ? { name: it.name, note: it.note ?? '', fixed: it.fixed } : estimate(it)));
    const est = items.filter((it) => it.fixed === undefined);
    const fixed = sum(items.filter((it) => it.fixed !== undefined), (it) => it.fixed);
    const costE = sum(est, (it) => it.costE);
    return {
      name: ph.name, items, fixed,
      o: sum(est, (it) => it.o), m: sum(est, (it) => it.m), p: sum(est, (it) => it.p), e: sum(est, (it) => it.e),
      costO: sum(est, (it) => it.costO), costE, costP: sum(est, (it) => it.costP),
      price: roundMoney((costE > 0 ? ceilTo(costE * load) : 0) + fixed),
    };
  });

  const estCost = sum(phases, (p) => p.costE);
  const fixedTotal = roundMoney(sum(phases, (p) => p.fixed));
  const subtotal = roundMoney(sum(phases, (p) => p.price));
  const hoursE = sum(phases, (p) => p.e);
  const overheadLines = overheads.map((o) => ({ name: o.name, pct: o.pct, hours: hoursE * o.pct / 100, amount: roundMoney(estCost * o.pct / 100) }));
  const contingency = { pct: contingencyPct, hours: hoursE * ovhFactor * (contFactor - 1), amount: roundMoney(estCost * ovhFactor * (contFactor - 1)) };
  const rounding = roundMoney(subtotal - roundMoney(estCost) - sum(overheadLines, (o) => o.amount) - contingency.amount - fixedTotal);

  const problemsAfter = [];
  if (subtotal <= 0) problemsAfter.push('the subtotal is zero or negative; check fixed credits');
  const discountAmount = discount === undefined ? 0 : roundMoney(isNum(discount.pct) ? subtotal * discount.pct / 100 : discount.amount);
  if (discountAmount > subtotal) problemsAfter.push('the discount is larger than the subtotal');
  if (problemsAfter.length) return { ok: false, problems: problemsAfter };

  const taxable = roundMoney(subtotal - discountAmount);
  const taxAmount = tax === undefined ? 0 : roundMoney(taxable * tax.pct / 100);
  const total = roundMoney(taxable + taxAmount);

  let allocated = 0;
  const schedule = milestones.map((m, i) => {
    const amount = i === milestones.length - 1 ? roundMoney(total - allocated) : roundMoney(total * m.pct / 100);
    allocated = roundMoney(allocated + amount);
    return { name: m.name, pct: m.pct, amount };
  });

  const addons = addonsIn.map((a) => {
    const est = estimate(a);
    return { ...est, price: ceilTo(est.costE * load) };
  });

  const loadedHours = hoursE * load;
  const pessimisticHours = sum(phases, (p) => p.p) * ovhFactor;
  const capacity = team ? team.people * team.hoursPerWeek : 0;
  const timeline = team ? {
    people: team.people, hoursPerWeek: team.hoursPerWeek,
    weeks: Math.ceil(loadedHours / capacity - 1e-9),
    weeksPessimistic: Math.ceil(pessimisticHours / capacity - 1e-9),
  } : null;

  return {
    ok: true,
    client: typeof cfg.client === 'string' ? cfg.client : '',
    currency, locale, digits,
    rate: cfg.rate, rateUnit, hoursPerDay, roundTo,
    overheads: overheadLines, contingency, fixedTotal, rounding,
    estimated: { hours: hoursE, o: sum(phases, (p) => p.o), p: sum(phases, (p) => p.p), amount: roundMoney(estCost) },
    range: {
      low: roundMoney(sum(phases, (p) => p.costO) * ovhFactor + fixedTotal),
      likely: roundMoney(estCost * ovhFactor + fixedTotal),
      high: roundMoney(sum(phases, (p) => p.costP) * ovhFactor + fixedTotal),
    },
    loadedHours, phases, subtotal,
    discount: discount === undefined ? null : { pct: discount.pct ?? null, amount: discountAmount },
    tax: tax === undefined ? null : { label: tax.label || 'Tax', pct: tax.pct, amount: taxAmount },
    total, schedule, addons,
    recurring: recurring.map((r) => ({ name: r.name, amount: r.amount, per: r.per || 'month' })),
    timeline,
  };
}

/* ---------- markdown ---------- */
export function toMarkdown(r, today = new Date().toISOString().slice(0, 10)) {
  const fmt = new Intl.NumberFormat(r.locale, { style: 'currency', currency: r.currency });
  const $ = (x) => fmt.format(x);
  const h = (x) => (Math.round(x * 10) / 10).toLocaleString(r.locale, { maximumFractionDigits: 1 });
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const pct = (x) => `${Math.round(x * 100) / 100}%`;
  const out = [];
  const add = (...lines) => out.push(...lines);

  add(`# Internal costing${r.client ? `: ${cell(r.client)}` : ''}`, '',
    `> Internal working document. Do not send to the client. Generated by \`price.mjs\` on ${today};`,
    '> change `costing.json` and rerun instead of editing these figures.', '');

  add('## Basis', '', '| Setting | Value |', '| --- | --- |',
    `| Rate | ${$(r.rate)} per ${r.rateUnit}${r.rateUnit === 'day' ? ` (${r.hoursPerDay} h)` : ''} |`,
    `| Overheads | ${r.overheads.length ? r.overheads.map((o) => `${cell(o.name)} ${pct(o.pct)}`).join(' · ') : 'None'} |`,
    `| Contingency | ${pct(r.contingency.pct)} |`,
    `| Rounding | Phase and add-on prices round up to ${$(r.roundTo)} |`,
    `| Tax | ${r.tax ? `${cell(r.tax.label)} ${pct(r.tax.pct)}, added on top` : 'None'} |`);
  if (r.timeline) add(`| Team | ${r.timeline.people} × ${r.timeline.hoursPerWeek} h/week |`);
  add('');

  add('## Effort by phase', '');
  r.phases.forEach((ph, i) => {
    add(`### ${i + 1}. ${cell(ph.name)}`, '', '| Item | O | M | P | Expected h | Cost |', '| --- | ---: | ---: | ---: | ---: | ---: |');
    for (const it of ph.items) {
      const name = cell(it.name) + (it.note ? ` — ${cell(it.note)}` : '');
      if (it.fixed !== undefined) add(`| ${name} | — | — | — | fixed | ${$(it.fixed)} |`);
      else add(`| ${name} | ${h(it.o)} | ${h(it.m)} | ${h(it.p)} | ${h(it.e)} | ${$(it.costE)} |`);
    }
    add(`| **Phase effort** | ${h(ph.o)} | ${h(ph.m)} | ${h(ph.p)} | ${h(ph.e)} | ${$(ph.costE + ph.fixed)} |`,
      `| **Client price** (loaded, rounded) | | | | | **${$(ph.price)}** |`, '');
  });

  add('## How the price is built', '', '| Line | Hours | Amount |', '| --- | ---: | ---: |',
    `| Estimated effort (PERT) | ${h(r.estimated.hours)} | ${$(r.estimated.amount)} |`);
  for (const o of r.overheads) add(`| ${cell(o.name)} (${pct(o.pct)}) | ${h(o.hours)} | ${$(o.amount)} |`);
  add(`| Contingency (${pct(r.contingency.pct)}) | ${h(r.contingency.hours)} | ${$(r.contingency.amount)} |`);
  if (r.fixedTotal) add(`| Fixed items | — | ${$(r.fixedTotal)} |`);
  add(`| Rounding up | — | ${$(r.rounding)} |`,
    `| **Price before discount and tax** | **${h(r.loadedHours)}** | **${$(r.subtotal)}** |`, '',
    `Effort range with overheads, before contingency: ${$(r.range.low)} (optimistic) · ${$(r.range.likely)} (likely) · ${$(r.range.high)} (pessimistic).`);
  if (r.range.likely > 0 && r.range.high > 0) {
    add(`The price sits ${pct(((r.subtotal - r.range.likely) / r.range.likely) * 100)} above the likely case` +
      `${r.subtotal < r.range.high ? ` and ${pct(((r.range.high - r.subtotal) / r.range.high) * 100)} below the pessimistic case` : ', at or above the pessimistic case'}.`);
  }
  add('');

  add('## Client figures', '', 'Copy these exact figures into `quote.md`.', '', '| Phase | Price |', '| --- | ---: |');
  r.phases.forEach((ph, i) => add(`| ${i + 1}. ${cell(ph.name)} | ${$(ph.price)} |`));
  add(`| **Subtotal** | **${$(r.subtotal)}** |`);
  if (r.discount) add(`| Discount${r.discount.pct !== null ? ` (${pct(r.discount.pct)})` : ''} | ${$(-r.discount.amount)} |`);
  if (r.tax) add(`| ${cell(r.tax.label)} (${pct(r.tax.pct)}) | ${$(r.tax.amount)} |`);
  add(`| **Total** | **${$(r.total)}** |`, '');

  if (r.schedule.length) {
    add('### Payment schedule', '', '| Milestone | Share | Amount |', '| --- | ---: | ---: |');
    for (const m of r.schedule) add(`| ${cell(m.name)} | ${pct(m.pct)} | ${$(m.amount)} |`);
    add('');
  }
  if (r.addons.length) {
    add('### Optional add-ons (not in the total)', '', '| Add-on | Expected h | Price |', '| --- | ---: | ---: |');
    for (const a of r.addons) add(`| ${cell(a.name)}${a.note ? ` — ${cell(a.note)}` : ''} | ${h(a.e)} | ${$(a.price)} |`);
    add('', 'Add-on prices exclude discount and tax.', '');
  }
  if (r.recurring.length) {
    add('### Recurring costs (not in the total)', '', '| Item | Amount |', '| --- | ---: |');
    for (const x of r.recurring) add(`| ${cell(x.name)} | ${$(x.amount)} per ${cell(x.per)} |`);
    add('');
  }
  if (r.timeline) {
    add('### Timeline', '', `About ${r.timeline.weeks} week${r.timeline.weeks === 1 ? '' : 's'} with ${r.timeline.people} ${r.timeline.people === 1 ? 'person' : 'people'} at ${r.timeline.hoursPerWeek} h/week, ` +
      `up to ${r.timeline.weeksPessimistic} in the pessimistic case.`, '');
  }
  return out.join('\n');
}

/* ---------- cli ---------- */
function main(argv) {
  const file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out');
  if (!file) { console.error('Usage: node price.mjs <costing.json> [--out <costing.md>] [--json]'); return 2; }
  let input;
  try { input = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')); }
  catch (error) { console.error(`Cannot read ${file}: ${error instanceof Error ? error.message : String(error)}`); return 2; }

  const result = price(input);
  if (!result.ok) {
    console.error('Invalid costing:');
    for (const p of result.problems) console.error(`- ${p}`);
    return 1;
  }
  if (argv.includes('--json')) { console.log(JSON.stringify(result, null, 2)); return 0; }
  const md = toMarkdown(result) + '\n';
  const outIdx = argv.indexOf('--out');
  if (outIdx > -1) {
    const target = argv[outIdx + 1];
    if (!target) { console.error('--out needs a file path'); return 2; }
    fs.writeFileSync(path.resolve(target), md);
    console.log(`Wrote ${target}: subtotal ${result.subtotal}, total ${result.total} ${result.currency}`);
  } else {
    process.stdout.write(md);
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
