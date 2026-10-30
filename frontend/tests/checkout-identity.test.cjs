const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const checkoutPath = path.join(__dirname, '../src/app/[locale]/game/[slug]/page.tsx');
const checkoutSource = fs.readFileSync(checkoutPath, 'utf8');

test('checkout does not send a client-supplied user ID as identity', () => {
  assert.doesNotMatch(checkoutSource, /client_user_id\s*:/);
  assert.doesNotMatch(checkoutSource, /^\s*access_token\s*:/m);
});
