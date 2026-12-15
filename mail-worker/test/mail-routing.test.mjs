import test from 'node:test';
import assert from 'node:assert/strict';
import { catchAllAddress, selectRecipient, resendTokenFor } from '../src/utils/mail-routing.mjs';

const domains = ['@example.org', '@other.test'];
const fallback = { userId: 4, accountId: 11 };
const named = { userId: 4, accountId: 12, isDel: 0 };

test('only configured domains can have a catch-all', () => {
	assert.equal(catchAllAddress('A+B@EXAMPLE.ORG', domains), 'catchall@example.org');
	for (const address of ['a@sub.example.org', 'a@example.org.test', 'a@@example.org', '@example.org']) {
		assert.equal(catchAllAddress(address, domains), undefined);
	}
});

test('active admin addresses take precedence over the catch-all', () => {
	assert.equal(selectRecipient(named, fallback), named);
	assert.equal(selectRecipient(undefined, fallback), fallback);
	assert.equal(selectRecipient({ ...named, isDel: 1 }, fallback), fallback);
	assert.equal(selectRecipient({ ...named, userId: 5 }, fallback), fallback);
});

test('domains without an admin catch-all keep normal recipient handling', () => {
	assert.equal(selectRecipient(named), named);
	assert.equal(selectRecipient(undefined), undefined);
});

test('per-domain secret overrides only an unambiguous configured sender', () => {
	const env = { RESEND_EXAMPLE: 'dedicated' };
	const tokens = { 'example.org': 'original', 'other.test': 'other' };
	assert.equal(resendTokenFor(env, domains, 'example.org', tokens), 'dedicated');
	assert.equal(resendTokenFor(env, domains, 'other.test', tokens), 'other');
	assert.equal(resendTokenFor(env, domains, 'example.com', tokens), undefined);
	assert.equal(resendTokenFor({}, domains, 'example.org', tokens), 'original');
	assert.equal(resendTokenFor(env, [...domains, '@example.com'], 'example.org', tokens), 'original');
});
