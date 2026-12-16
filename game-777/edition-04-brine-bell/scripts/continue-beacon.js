/**
 * LOCAL THEATRE BEACON — NOT AN AUTOMATION ENGINE.
 *
 * Explicitly kept only to demonstrate what an in-sandbox timer can and cannot do.
 * It appends a timestamped line to a local log file. It CANNOT wake an agent,
 * CANNOT survive sandbox termination, and CANNOT replace the GitHub Actions sweep
 * or the Supabase pg_cron clock. Do not wire notifications to this.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logPath = path.resolve(__dirname, '../reports/beacon-theatre.log');

fs.mkdirSync(path.dirname(logPath), { recursive: true });
const line = `[THEATRE] ${new Date().toISOString()} edition-04-brine-bell local pulse\n`;
fs.appendFileSync(logPath, line);
process.stdout.write(line);
