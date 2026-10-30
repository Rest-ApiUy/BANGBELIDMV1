const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const pagePath = path.join(__dirname, '../src/app/[locale]/reset-password/page.tsx');
const source = fs.readFileSync(pagePath, 'utf8');
const emailInput = source.match(/<input[\s\S]*?type="email"[\s\S]*?\/>/)?.[0];

test('reset password page auto-fills and locks email from reset URL', () => {
  assert.ok(emailInput, 'reset page should render an email input');
  assert.match(emailInput, /\breadOnly\b/);
  assert.match(source, /const e = searchParams\.get\("email"\)/);
  assert.match(source, /email akun terisi otomatis dari tautan reset/);
});
