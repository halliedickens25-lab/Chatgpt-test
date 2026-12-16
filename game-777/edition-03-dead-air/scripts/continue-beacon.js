/**
 * Continue beacon.
 *
 * Appends a timestamped "CONTINUE" pulse to .beacon.log every ten minutes, and keeps
 * .beacon-latest pointing at the most recent one.
 *
 * HONEST SCOPE — read this before relying on it:
 *
 * This script cannot wake an agent, and cannot post into the chat. An assistant session
 * begins with a message from the author and ends with a reply; nothing in between can be
 * triggered from inside the sandbox. Background processes also die when the sandbox does.
 *
 * So this is a PULSE TO BE READ, not an alarm. Its real use:
 *   - when the author next speaks, the gap since the last pulse is visible at a glance;
 *   - it prints the next action from PROGRESS.md, so "continue" needs no explanation;
 *   - it gives the session a heartbeat, which is a useful lie to tell yourself about
 *     autonomy and a genuinely useful record of elapsed time.
 *
 * The mechanism that actually provides continuity is PROGRESS.md. Written state resumes a
 * project; a timer does not.
 *
 * Usage:
 *   node scripts/continue-beacon.js            # 10 minute interval
 *   BEACON_MS=2000 node scripts/continue-beacon.js   # fast, for verifying it works
 *   node scripts/continue-beacon.js --read     # print the log and exit
 */

import { appendFile, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const LOG = join(ROOT, '.beacon.log');
const LATEST = join(ROOT, '.beacon-latest');
const PROGRESS = join(ROOT, 'PROGRESS.md');

const INTERVAL_MS = Number(process.env.BEACON_MS || 10 * 60 * 1000);

async function nextAction() {
  try {
    const text = await readFile(PROGRESS, 'utf8');
    const section = text.split('## 4. Next up')[1];
    if (!section) return 'read PROGRESS.md §4';
    const line = section
      .split('\n')
      .find((l) => /^\d+\.\s/.test(l.trim()));
    return line ? line.replace(/^\s*\d+\.\s*/, '').replace(/\*\*/g, '').trim() : 'read PROGRESS.md §4';
  } catch {
    return 'read PROGRESS.md §4';
  }
}

async function pulse(n) {
  const now = new Date();
  const action = await nextAction();
  const line = `${now.toISOString()}  CONTINUE  #${n}  ->  ${action}\n`;

  await appendFile(LOG, line);
  await writeFile(
    LATEST,
    `last pulse: ${now.toISOString()}\ncount: ${n}\nnext action: ${action}\n`
  );
  process.stdout.write(line);
}

if (process.argv.includes('--read')) {
  const text = await readFile(LOG, 'utf8').catch(() => '');
  process.stdout.write(text || '(no pulses yet)\n');
  process.exit(0);
}

let count = 0;
await pulse(++count);
console.log(
  `beacon running: one pulse every ${(INTERVAL_MS / 60000).toFixed(2)} min -> ${LOG}`
);

setInterval(() => {
  pulse(++count).catch((err) => console.error('beacon error', err));
}, INTERVAL_MS);
