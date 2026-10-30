const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const helperPath = path.join(__dirname, '../src/lib/jokiInvoiceHelpers.ts');
const source = fs.readFileSync(helperPath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const helperModule = new Module(helperPath, module);
helperModule.filename = helperPath;
helperModule.paths = Module._nodeModulePaths(path.dirname(helperPath));
helperModule._compile(compiled, helperPath);

const { isAllowedTripayUrl, shouldPollInvoice, getInvoiceTerminalMessage } = helperModule.exports;

test('accepts only HTTPS checkout URLs on Tripay payment hosts', () => {
  assert.equal(isAllowedTripayUrl('https://tripay.co.id/checkout/abc'), true);
  assert.equal(isAllowedTripayUrl('https://payment.tripay.co.id/checkout/abc'), true);
  assert.equal(isAllowedTripayUrl('http://tripay.co.id/checkout/abc'), false);
  assert.equal(isAllowedTripayUrl('https://tripay.co.id.attacker.test/pay'), false);
  assert.equal(isAllowedTripayUrl('https://evil.test/?next=https://tripay.co.id'), false);
  assert.equal(isAllowedTripayUrl('https://user@tripay.co.id/pay'), false);
  assert.equal(isAllowedTripayUrl('not a URL'), false);
});

test('keeps polling while payment is unpaid or order work is pending/in progress', () => {
  assert.equal(shouldPollInvoice('Unpaid', 'Pending'), true);
  assert.equal(shouldPollInvoice('Paid', 'Pending'), true);
  assert.equal(shouldPollInvoice('Paid', 'Proses'), true);
  assert.equal(shouldPollInvoice('Paid', 'Sukses'), false);
  assert.equal(shouldPollInvoice('Paid', 'Gagal'), false);
});

test('reports failed and canceled orders outside the normal progress flow', () => {
  assert.equal(getInvoiceTerminalMessage('Gagal', 'Paid'), 'Pesanan gagal');
  assert.equal(getInvoiceTerminalMessage('Failed', 'Paid'), 'Pesanan gagal');
  assert.equal(getInvoiceTerminalMessage('Gagal', 'Canceled'), 'Pesanan dibatalkan');
  assert.equal(getInvoiceTerminalMessage('Canceled', 'Unpaid'), 'Pesanan dibatalkan');
  assert.equal(getInvoiceTerminalMessage('Cancelled', 'Unpaid'), 'Pesanan dibatalkan');
  assert.equal(getInvoiceTerminalMessage('Sukses', 'Paid'), null);
});
