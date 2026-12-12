import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, signToken, verifyPassword, verifyToken } from './auth.mjs';
import { getOtpConfig, normalizeIranPhone, sendOtpCode, verifyOtpCode } from './otp.mjs';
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

test('OTP phone normalization and send/verify lifecycle', async () => {
  assert.equal(normalizeIranPhone('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeIranPhone('+989123456789'), '09123456789');
  assert.equal(normalizeIranPhone('12345'), null);

  const cfg = getOtpConfig();
  assert.equal(cfg.provider, 'mock');

  const sent = await sendOtpCode('09120001122');
  assert.equal(sent.ok, true);
  assert.ok(sent.devCode && sent.devCode.length === 6);

  const bad = verifyOtpCode('09120001122', '000000');
  assert.equal(bad.ok, false);

  const good = verifyOtpCode('09120001122', sent.devCode);
  assert.equal(good.ok, true);
  assert.equal(good.phone, '09120001122');

  const replay = verifyOtpCode('09120001122', sent.devCode);
  assert.equal(replay.ok, false);
});
