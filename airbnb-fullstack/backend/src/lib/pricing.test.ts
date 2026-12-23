import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { countNights, priceStay } from './pricing';
import { parseDateOnly } from './dates';

test('countNights counts whole nights between two UTC dates', () => {
  const inDate = parseDateOnly('2030-03-01');
  const outDate = parseDateOnly('2030-03-04');
  assert.ok(inDate && outDate);
  assert.equal(countNights(inDate, outDate), 3);
});

test('priceStay multiplies nights and adds a 10% service fee in cents', () => {
  const result = priceStay(3, 10000);
  assert.deepEqual(result, {
    nights: 3,
    subtotalCents: 30000,
    serviceFeeCents: 3000,
    totalCents: 33000,
  });
});

test('priceStay rounds the service fee to the nearest cent', () => {
  const result = priceStay(1, 1005);
  assert.equal(result.subtotalCents, 1005);
  assert.equal(result.serviceFeeCents, 101); // 100.5 rounds to 101
  assert.equal(result.totalCents, result.subtotalCents + result.serviceFeeCents);
});

test('priceStay rejects zero nights and fractional prices', () => {
  assert.throws(() => priceStay(0, 100), RangeError);
  assert.throws(() => priceStay(2, 10.5), RangeError);
});

test('parseDateOnly rejects impossible calendar dates', () => {
  assert.equal(parseDateOnly('2030-02-31'), null);
  assert.equal(parseDateOnly('2030-1-5'), null);
  assert.ok(parseDateOnly('2030-02-28'));
});
