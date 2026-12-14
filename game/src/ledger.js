// ledger.js — the day ledger: every catch counted, weighed and priced by
// the tide it was caught on. This book is what the day was worth.
import { priceOf } from './species.js';

export function createLedger() {
  return { entries: [], purse: 60 };
}

export function addCatch(ledger, species, kg, spotName, tideLabel, clock) {
  const entry = {
    n: ledger.entries.length + 1,
    species: species.name, speciesId: species.id,
    kg, price: priceOf(species, kg),
    spot: spotName, tide: tideLabel, clock,
    disposition: 'pending', // sold | kept
  };
  ledger.entries.push(entry);
  return entry;
}

export function settleCatch(ledger, entry, disposition) {
  entry.disposition = disposition;
  if (disposition === 'sold') ledger.purse += entry.price;
  return entry;
}

export function ledgerTotals(ledger) {
  const sold = ledger.entries.filter((e) => e.disposition === 'sold');
  const kept = ledger.entries.filter((e) => e.disposition === 'kept');
  const dayWorth = sold.reduce((s, e) => s + e.price, 0)
    + kept.reduce((s, e) => s + Math.round(e.price * 0.6), 0);
  return {
    count: ledger.entries.length,
    totalKg: Math.round(ledger.entries.reduce((s, e) => s + e.kg, 0) * 10) / 10,
    sold: sold.length, kept: kept.length,
    dayWorth, purse: ledger.purse,
    best: ledger.entries.reduce((b, e) => (!b || e.kg > b.kg ? e : b), null),
  };
}
