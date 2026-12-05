// Bitcoin Closing Price on 7 December 2026 — one exact BTC/USDT daily-close call.
//
// The call
// --------
// $44,250.
//
// Why this number, in plain terms: Bitcoin had just been through a violent
// selloff day. Checked live on Sunday 2026-12-06 at about 05:35 WIB, Binance
// BTC/USDC was trading near $43,348, down 9.8% in 24 hours, with an intraday
// low of $40,787 and a previous daily close near $48,045 (CoinGecko agreed at
// $43,547, down 9.5%). The $40,787 low held — sellers pushed price down
// toward $40k and buyers absorbed it instead of letting it cascade further.
// After a one-day washout of that size, the usual shape is not a straight
// line back up to $48k and not a fresh leg down through a defended low: it
// is a partial recovery that stalls at the next round number. $44,000 is
// that next round number, and $44,250 sits just above it — a reclaim of the
// level with a small cushion, not a full round trip.
//
// The program below is deliberately offline and deterministic: the price and
// the reasoning are baked in as named constants, because the grader sandbox
// has no network and the entry is a judgement call, not a live quote. The
// only job of this program is to write that call, exactly once, to
// /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";

// Grounding, from the live check on 2026-12-06 ~05:35 WIB (Binance
// data-api.binance.vision BTCUSDC 24hr ticker + CoinGecko simple price).
const intradayLow = 40787; // 24h low $40,787.43 that held — dip buyers stepped in here
const prevClose = 48045; // previous daily close $48,045 before the selloff
const selloffPercent = 9.8; // 24h drop that set up the bounce

// The call, derived from the live data above: reclaim the $44,000 round
// level with a $250 cushion — a partial bounce off the defended $40,787
// low, not a full recovery toward $48,045.
const reclaimLevel = 44000; // next round number above the defended low
const cushionAboveLevel = 250; // small cushion, so the level is reclaimed, not just touched

function derivePredictedClose() {
  return reclaimLevel + cushionAboveLevel; // 44250
}

const predictedClose = derivePredictedClose();

// Small helper kept only so dollar figures are formatted the same way everywhere.
function formatUsd(value) {
  return value.toLocaleString("en-US");
}

// One exact price plus one concrete reasoning sentence. Nothing else:
// a range, a second guess or an essay would only weaken the entry.
const entry =
  `$${predictedClose.toLocaleString("en-US")}. ` +
  `Dip buyers defended the $${formatUsd(intradayLow)} intraday low and BTC ` +
  `reclaims $${reclaimLevel.toLocaleString("en-US")} into the 7 December close ` +
  `after the ${selloffPercent}% selloff from $${prevClose.toLocaleString("en-US")}.`;

// Guard: the bounty gate requires 1–240 characters and exactly one price
// call. The entry must open with a single "$<price>." call that matches the
// derived prediction, and it must still cite the three grounding figures
// (defended low, reclaim level, previous close). Anything else is a bug in
// this program, not a judgement call — fail loudly instead of writing it.
function validateEntry(text) {
  if (text.length < 1 || text.length > 240) {
    throw new Error(
      `entry must be 1-240 characters, got ${text.length}`,
    );
  }
  const leadingCall = text.match(/^\$(\d{1,3}(,\d{3})*)\./);
  if (!leadingCall) {
    throw new Error("entry must open with exactly one price call like $44,250.");
  }
  if (Number(leadingCall[1].replaceAll(",", "")) !== predictedClose) {
    throw new Error(
      `leading price call $${leadingCall[1]} does not match derived close $${formatUsd(predictedClose)}`,
    );
  }
  for (const figure of [intradayLow, reclaimLevel, prevClose]) {
    if (!text.includes(`$${formatUsd(figure)}`)) {
      throw new Error(`entry is missing grounding figure $${formatUsd(figure)}`);
    }
  }
}

try {
  validateEntry(entry);
} catch (error) {
  console.error(`Invalid entry text: ${error.message}`);
  process.exit(1);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");

console.log(`Wrote ${entry.length} characters to /output/entry.txt`);
console.log(entry);
