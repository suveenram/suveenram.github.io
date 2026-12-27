// Runs shared/payroll-cases.json against the running .NET API.
// Usage: node scripts/check-api.mjs http://localhost:5080
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.argv[2] ?? 'http://localhost:5080').replace(/\/+$/, '');
const cases = JSON.parse(readFileSync(join(import.meta.dirname, '../shared/payroll-cases.json'), 'utf8'));
let failed = 0;

for (const { name, input, expected } of cases) {
  const response = await fetch(`${base}/api/payroll/california`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const result = await response.json();
  const wrong = Object.keys(expected).filter((key) => result[key] !== expected[key]);
  if (response.ok && wrong.length === 0) {
    console.log(`pass  ${name}`);
  } else {
    failed++;
    console.log(`FAIL  ${name}`);
    for (const key of wrong) console.log(`        ${key}: expected ${expected[key]}, got ${result[key]}`);
  }
}

console.log(failed ? `${failed} of ${cases.length} failed` : `All ${cases.length} cases agree`);
process.exit(failed ? 1 : 0);
