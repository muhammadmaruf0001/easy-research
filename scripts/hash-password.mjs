#!/usr/bin/env node
// Generates a PBKDF2-SHA256 hash compatible with src/lib/crypto.ts (100,000 iterations).
// The password is read from the terminal (hidden) and never written to disk or logged.
//
// Usage:  npm run admin:hash -- muhammadmaruf0001@gmail.com "Display Name" super_admin
// Then paste the printed SQL into:  npx wrangler d1 execute easy-research-db --remote --command "<SQL>"
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { writeFileSync, existsSync } from 'node:fs';

const [email, displayName = 'Administrator', role = 'super_admin'] = process.argv.slice(2);
const ROLES = ['super_admin', 'content_manager', 'enrollment_manager', 'finance_manager'];
if (!email || !email.includes('@') || !ROLES.includes(role)) {
  console.error('Usage: npm run admin:hash -- <email> "<display name>" <super_admin|content_manager|enrollment_manager|finance_manager>');
  process.exit(1);
}

let muted = false;
const out = new Writable({ write(chunk, enc, cb) { if (!muted) process.stdout.write(chunk, enc); cb(); } });
const rl = createInterface({ input: process.stdin, output: out, terminal: true });
rl.question('New admin password (min 14 characters): ', (pw) => {
  rl.close();
  process.stdout.write('\n');
  if (pw.length < 14) { console.error('Password too short. Use at least 14 characters.'); process.exit(1); }
  const iterations = 100000;
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(pw, salt, iterations, 32, 'sha256');
  const stored = `pbkdf2$${iterations}$${salt.toString('base64')}$${hash.toString('base64')}`;
  const sql = `INSERT INTO admin_users (email, display_name, role, password_hash) VALUES ('${email.replace(/'/g, "''")}', '${displayName.replace(/'/g, "''")}', '${role}', '${stored}') ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, role = excluded.role, display_name = excluded.display_name, is_active = 1, updated_at = datetime('now');`;
  // Written to a file (not a shell argument) so the '$' characters in the hash are never shell-expanded.
  const file = 'admin-bootstrap.sql';
  if (existsSync(file)) { console.error(`${file} already exists. Move or delete it first.`); process.exit(1); }
  writeFileSync(file, sql + '\n', { mode: 0o600 });
  console.log(`\nSQL written to ${file} (contains only the hash, never the password).`);
  console.log('Apply it once to your D1 database:\n');
  console.log(`  npx wrangler d1 execute easy-research-db --remote --file=${file}`);
  console.log(`  rm ${file}\n`);
});
rl._writeToOutput = (s) => { if (!muted) out.write(s); };
muted = true;
