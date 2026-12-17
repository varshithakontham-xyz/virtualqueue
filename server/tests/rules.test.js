import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister, validateJoin, estimateTime, today } from '../src/rules.js';

const user = { name: 'Asha', email: 'a@b.com', phone: '9876543210', password: 'password1' };
test('validates registration', () => {
  assert.equal(validateRegister(user), null);
  assert.match(validateRegister({ ...user, phone: '123' }), /mobile/);
  assert.match(validateRegister({ ...user, password: 'short' }), /password/);
});
test('priority needs a UTR', () => {
  assert.match(validateJoin({ serviceId: 'pharmacy', priority: true }), /UTR/);
  assert.equal(validateJoin({ serviceId: 'pharmacy' }), null);
});
test('time helpers', () => {
  assert.equal(estimateTime(3, 5, new Date(0)).getTime(), 900000);
  assert.equal(today(new Date('2026-01-01T20:00:00Z')), '2026-01-02');
});
