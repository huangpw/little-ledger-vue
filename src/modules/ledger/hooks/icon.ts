export type LedgerIconType = 'svg' | 'url';

export function normalizeIconType(value?: string): LedgerIconType {
	return value === 'url' ? 'url' : 'svg';
}

export function isImageIcon(value?: string, type?: string) {
	return Boolean(
		value && (type === 'url' || /^(https?:\/\/|\/|data:image\/)/i.test(value.trim()))
	);
}
