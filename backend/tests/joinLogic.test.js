import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister, validateJoin, findService, estimateTime, arrivalRecommendation, today } from '../src/rules.js';

test('findService returns service for known id', () => {
  assert.equal(findService('consultation').id, 'consultation');
});

test('findService returns undefined for unknown id', () => {
  assert.equal(findService('nonexistent'), undefined);
});

test('validateJoin rejects non-priority with utr', () => {
  const error = validateJoin({ serviceId: 'consultation', priority: false, utr: '123456789012' });
  assert.ok(error);
});

test('validateJoin accepts priority=false explicitly', () => {
  const error = validateJoin({ serviceId: 'consultation', priority: false });
  assert.equal(error, null);
});

test('validateJoin rejects priority without utr', () => {
  const error = validateJoin({ serviceId: 'consultation', priority: true });
  assert.ok(error);
});

test('estimateTime advances time by ahead*minutes*60000', () => {
  const result = estimateTime(2, 5, new Date(0));
  assert.equal(result.getTime(), 600000);
});

test('estimateTime with zero ahead returns now', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  assert.equal(estimateTime(0, 5, now).getTime(), now.getTime());
});

test('arrivalRecommendation subtracts travel buffer', () => {
  const result = arrivalRecommendation(3, 10, 15, new Date('2026-12-18T10:00:00Z'));
  assert.equal(result.getTime(), new Date('2026-12-18T10:15:00Z').getTime());
});

test('arrivalRecommendation returns now when buffer exceeds ahead', () => {
  const now = new Date('2026-12-18T10:00:00Z');
  assert.equal(arrivalRecommendation(1, 10, 100, now).getTime(), now.getTime());
});

test('arrivalRecommendation returns null for missing timing data', () => {
  assert.equal(arrivalRecommendation(null, 10, 15), null);
  assert.equal(arrivalRecommendation(2, 0, 15), null);
});

test('validateRegister rejects short password', () => {
  const user = { name: 'Asha', email: 'a@b.com', phone: '9876543210', password: 'short' };
  assert.match(validateRegister(user), /password/);
});

test('validateRegister accepts valid input', () => {
  const user = { name: 'Asha', email: 'a@b.com', phone: '9876543210', password: 'password1' };
  assert.equal(validateRegister(user), null);
});
