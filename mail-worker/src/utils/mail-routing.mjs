// domainList uses the same "@example.org" format as settingService.
export function catchAllAddress(address, domainList) {
	const parts = address.toLowerCase().match(/^[^@\s]+(@[^@\s]+)$/);
	if (parts && domainList.some(domain => domain.toLowerCase() === parts[1])) {
		return 'catchall' + parts[1];
	}
}

// Only an active catchall mailbox owned by the administrator opts a domain in.
// On that domain, another user's alias must never intercept private mail.
export function selectRecipient(exact, fallback) {
	if (!fallback) return exact;
	return exact?.isDel === 0 && exact.userId === fallback.userId ? exact : fallback;
}

// A short secret name is safe only if the label identifies one configured domain.
export function resendTokenFor(env, domainList, domain, tokens) {
	const label = domain.toLowerCase().split('.')[0];
	const matches = domainList.filter(item => item.toLowerCase().startsWith('@' + label + '.'));
	if (/^[a-z0-9]+$/.test(label) && matches.length === 1 &&
		matches[0].toLowerCase() === '@' + domain.toLowerCase()) {
		const key = 'RESEND_' + label.toUpperCase();
		if (Object.hasOwn(env, key)) return env[key];
	}
	return tokens[domain];
}
