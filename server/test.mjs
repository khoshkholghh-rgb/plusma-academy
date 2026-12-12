import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, signToken, verifyPassword, verifyToken } from './auth.mjs';
import { getPaymentConfig } from './payment.mjs';

test('password hashing and verification', () => {
  const hash = hashPassword('StrongPass#1405');
  assert.equal(verifyPassword('StrongPass#1405', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('JWT signing and verification', () => {
  const token = signToken({ id: 'u-1', role: 'admin' });
  const decoded = verifyToken(token);
  assert.equal(decoded?.id, 'u-1');
  assert.equal(decoded?.role, 'admin');
  assert.equal(verifyToken(`${token}tampered`), null);
});

test('payment adapter defaults cleanly to sandbox mode', () => {
  const cfg = getPaymentConfig();
  assert.equal(cfg.provider, 'mock');
  assert.equal(cfg.configured, false);
});
