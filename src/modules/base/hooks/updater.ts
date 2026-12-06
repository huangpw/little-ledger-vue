import axios from 'axios';
import { ElMessage } from 'element-plus';
import { reactive, ref } from 'vue';
import { config } from '/@/config';

export interface ReleasePlatformItem {
	key: string;
	name: string;
	desc: string;
	format: string;
	size: string;
	url: string;
	badge?: string;
	sha256?: string;
}

export interface ReleaseCheckResult {
	appName: string;
	currentVersion: string;
	latestVersion: string;
	hasUpdate: boolean;
	forceUpdate: boolean;
	releaseDate: string;
	notes: string[];
	downloadPageUrl: string;
	platform?: ReleasePlatformItem;
	platforms: ReleasePlatformItem[];
}

const FALLBACK_VERSION = '1.0.0';
const SKIP_KEY = 'll-updater-skip-version';
const DESKTOP_BANNER_CLOSED_KEY = 'll-web-desktop-banner-closed';

export const desktopBannerClosed = ref(
	typeof window !== 'undefined' && localStorage.getItem(DESKTOP_BANNER_CLOSED_KEY) === '1'
);

export function dismissDesktopBanner() {
	desktopBannerClosed.value = true;
	if (typeof window !== 'undefined') {
		localStorage.setItem(DESKTOP_BANNER_CLOSED_KEY, '1');
	}
}

export function restoreDesktopBanner() {
	desktopBannerClosed.value = false;
	if (typeof window !== 'undefined') {
		localStorage.removeItem(DESKTOP_BANNER_CLOSED_KEY);
	}
}

export function openDownloadCenter() {
	const base = (config.baseUrl || '/dev').replace(/\/+$/, '');
	openExternalUrl(`${base}/download`);
}

export const updaterState = reactive({
	visible: false,
	checking: false,
	currentVersion: FALLBACK_VERSION,
	info: null as ReleaseCheckResult | null
});

export function isTauriEnv(): boolean {
	return Boolean(
		typeof window !== 'undefined' &&
			((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__)
	);
}

async function tauriInvoke<T = any>(cmd: string, args?: Record<string, any>): Promise<T | null> {
	if (!isTauriEnv()) return null;
	const tauri = (window as any).__TAURI__;
	const invokeFn = tauri?.core?.invoke || (window as any).__TAURI_INTERNALS__?.invoke;
	if (typeof invokeFn !== 'function') return null;
	try {
		return await invokeFn(cmd, args || {});
	} catch {
		return null;
	}
}

async function resolveCurrentVersion(): Promise<string> {
	const v = await tauriInvoke<string>('get_app_version');
	return (v && v.trim()) || FALLBACK_VERSION;
}

async function resolvePlatformKey(): Promise<string> {
	const info = await tauriInvoke<{ os?: string; arch?: string }>('get_platform_info');
	if (info?.os) {
		const os = info.os.toLowerCase();
		const arch = (info.arch || '').toLowerCase();
		if (os === 'macos') return arch.includes('aarch64') || arch.includes('arm') ? 'macos-arm64' : 'macos-x64';
		if (os === 'windows') return 'windows-x64';
		return `${os}-${arch}`;
	}
	const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
	if (/Windows/i.test(ua)) return 'windows-x64';
	if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
	if (/Android/i.test(ua)) return 'android';
	return 'macos-arm64';
}

function buildLatestEndpoint(): string {
	const base = (config.baseUrl || '/dev').replace(/\/+$/, '');
	return `${base}/download/latest`;
}

export async function openExternalUrl(url: string) {
	if (!url) return;
	if (isTauriEnv()) {
		const ok = await tauriInvoke('open_external_url', { url });
		if (ok !== null) return;
	}
	window.open(url, '_blank', 'noopener,noreferrer');
}

export function skipCurrentUpdate() {
	if (updaterState.info?.latestVersion) {
		sessionStorage.setItem(SKIP_KEY, updaterState.info.latestVersion);
	}
	updaterState.visible = false;
}

export async function checkAppUpdate(options: { silent?: boolean } = {}) {
	if (updaterState.checking) return;
	updaterState.checking = true;
	try {
		const [currentVersion, platform] = await Promise.all([
			resolveCurrentVersion(),
			resolvePlatformKey()
		]);
		updaterState.currentVersion = currentVersion;

		const resp = await axios.get(buildLatestEndpoint(), {
			params: { currentVersion, platform },
			timeout: 10000
		});
		const payload: ReleaseCheckResult | undefined = resp?.data?.data;
		if (!payload) {
			if (!options.silent) ElMessage.warning('暂未获取到版本信息');
			return;
		}
		updaterState.info = payload;

		if (payload.hasUpdate) {
			const skipped = sessionStorage.getItem(SKIP_KEY);
			if (options.silent && !payload.forceUpdate && skipped === payload.latestVersion) {
				return;
			}
			updaterState.visible = true;
		} else if (!options.silent) {
			ElMessage.success(`当前已是最新版本 v${payload.latestVersion || currentVersion}`);
		}
	} catch (err) {
		if (!options.silent) {
			ElMessage.error((err as Error)?.message || '检查更新失败，请稍后重试');
		}
	} finally {
		updaterState.checking = false;
	}
}
