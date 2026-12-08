import { ElMessage } from 'element-plus';
import { reactive } from 'vue';
import { isTauriEnv } from './updater';

const COUNTDOWN_SECONDS = 5;
const POLL_INTERVAL_MS = 60 * 1000;
const FOCUS_THROTTLE_MS = 15 * 1000;

export const webUpdateState = reactive({
	visible: false,
	countdown: COUNTDOWN_SECONDS,
	checking: false
});

let baselineFingerprint: string | null = null;
let latestFingerprint: string | null = null;
let dismissedFingerprint: string | null = null;
let pollTimer: number | null = null;
let countdownTimer: number | null = null;
let lastCheckAt = 0;
let listenersBound = false;

function extractAssetFingerprint(html: string): string {
	const assets = new Set<string>();
	const scriptRegex = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
	const linkRegex =
		/<link\b[^>]*\bhref=["']([^"']+\.(?:css|js|mjs)(?:\?[^"']*)?)["'][^>]*>/gi;

	let match: RegExpExecArray | null;
	while ((match = scriptRegex.exec(html)) !== null) {
		if (match[1]) assets.add(match[1]);
	}
	while ((match = linkRegex.exec(html)) !== null) {
		if (match[1]) assets.add(match[1]);
	}

	return Array.from(assets).sort().join('|');
}

async function fetchAssetFingerprint(): Promise<string | null> {
	try {
		const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
		const url = `${base}/?_t=${Date.now()}`;
		const res = await fetch(url, {
			method: 'GET',
			cache: 'no-store',
			headers: {
				'Cache-Control': 'no-cache',
				Pragma: 'no-cache'
			}
		});
		if (!res.ok) return null;
		const contentType = res.headers.get('content-type') || '';
		if (!contentType.includes('text/html')) return null;
		const html = await res.text();
		const fp = extractAssetFingerprint(html);
		return fp || null;
	} catch {
		return null;
	}
}

function clearCountdownTimer() {
	if (countdownTimer !== null) {
		window.clearInterval(countdownTimer);
		countdownTimer = null;
	}
}

export function reloadPageNow() {
	clearCountdownTimer();
	webUpdateState.visible = false;
	window.location.reload();
}

export function dismissWebUpdate() {
	clearCountdownTimer();
	webUpdateState.visible = false;
	if (latestFingerprint) {
		dismissedFingerprint = latestFingerprint;
	}
}

export function triggerWebRefreshNotice(force = false) {
	if (isTauriEnv()) return;
	if (webUpdateState.visible) return;
	if (!force && latestFingerprint && dismissedFingerprint === latestFingerprint) {
		return;
	}

	clearCountdownTimer();
	webUpdateState.countdown = COUNTDOWN_SECONDS;
	webUpdateState.visible = true;

	countdownTimer = window.setInterval(() => {
		if (webUpdateState.countdown <= 1) {
			reloadPageNow();
			return;
		}
		webUpdateState.countdown -= 1;
	}, 1000);
}

export async function checkWebUpdate(options: { manual?: boolean } = {}) {
	if (isTauriEnv() || webUpdateState.checking) return;

	const now = Date.now();
	if (!options.manual && now - lastCheckAt < FOCUS_THROTTLE_MS) {
		return;
	}
	lastCheckAt = now;
	webUpdateState.checking = true;

	try {
		const fp = await fetchAssetFingerprint();
		if (!fp) {
			if (options.manual) {
				ElMessage.warning('暂未获取到页面资源版本信息');
			}
			return;
		}

		if (!baselineFingerprint) {
			baselineFingerprint = fp;
			if (options.manual) {
				ElMessage.success('当前页面已是最新版本');
			}
			return;
		}

		if (fp !== baselineFingerprint) {
			latestFingerprint = fp;
			triggerWebRefreshNotice(Boolean(options.manual));
		} else if (options.manual) {
			ElMessage.success('当前页面已是最新版本');
		}
	} finally {
		webUpdateState.checking = false;
	}
}

function handleVisibilityChange() {
	if (document.visibilityState === 'visible') {
		checkWebUpdate();
	}
}

function handleWindowFocus() {
	checkWebUpdate();
}

function handlePreloadError(event: Event) {
	event.preventDefault();
	latestFingerprint = `preload-error-${Date.now()}`;
	triggerWebRefreshNotice(true);
}

export function startWebUpdateWatcher() {
	if (typeof window === 'undefined' || isTauriEnv() || !import.meta.env.PROD) {
		return;
	}

	// 初始化采集当前页面对应的 JS/CSS 资源指纹
	fetchAssetFingerprint().then(fp => {
		if (fp && !baselineFingerprint) {
			baselineFingerprint = fp;
		}
	});

	if (pollTimer === null) {
		pollTimer = window.setInterval(() => {
			if (document.visibilityState === 'visible') {
				checkWebUpdate();
			}
		}, POLL_INTERVAL_MS);
	}

	if (!listenersBound) {
		document.addEventListener('visibilitychange', handleVisibilityChange);
		window.addEventListener('focus', handleWindowFocus);
		window.addEventListener('vite:preloadError', handlePreloadError);
		listenersBound = true;
	}
}

export function stopWebUpdateWatcher() {
	clearCountdownTimer();
	if (pollTimer !== null) {
		window.clearInterval(pollTimer);
		pollTimer = null;
	}
	if (listenersBound) {
		document.removeEventListener('visibilitychange', handleVisibilityChange);
		window.removeEventListener('focus', handleWindowFocus);
		window.removeEventListener('vite:preloadError', handlePreloadError);
		listenersBound = false;
	}
}
