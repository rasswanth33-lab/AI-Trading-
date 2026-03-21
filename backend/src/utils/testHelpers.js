import assert from 'node:assert/strict';

export function assertNumber(value, message) {
  assert.equal(typeof value, 'number', message);
}
