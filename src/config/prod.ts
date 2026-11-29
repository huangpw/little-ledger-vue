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
			// 桌面端 webview 的 origin 是 tauri://localhost，必须直连后端绝对地址
			return import.meta.env.VITE_API_HOST || 'http://127.0.0.1:8001';
		} else {
			return '/api';
		}
	}
};
