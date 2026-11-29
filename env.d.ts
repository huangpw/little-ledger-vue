/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_NAME: string;
	readonly VITE_TIMEOUT: number;
	/** 桌面端（tauri build）直连的后端地址，仅 tauri 模式定义 */
	readonly VITE_API_HOST?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
