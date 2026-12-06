import { proxy } from './proxy';

export default {
	// 根地址
	host: proxy['/prod/'].target,

	// 请求地址
	get baseUrl() {
		const mode = import.meta.env.MODE;

		if (mode == 'static') {
			return location.origin;
		} else if (mode == 'tauri') {
			// 桌面端生产构建（tauri build）webview 的 origin 是 tauri://localhost，
			// 统一与 src/config/proxy.ts 的 /prod/ 对齐，直连线上生产后端地址
			const envHost = import.meta.env.VITE_API_HOST;
			if (envHost && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(envHost)) {
				return envHost;
			}
			return `${proxy['/prod/'].target}/ledgerapi`;
		} else {
			return '/ledgerapi';
		}
	}
};
