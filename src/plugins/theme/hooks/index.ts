import { defineStore } from 'pinia';
import { computed, reactive, ref } from 'vue';
import { module, storage } from '/@/hpwtop';
import { useBase } from '/$/base';
import { useDark } from '@vueuse/core';
import { mix } from '../utils';
import { assign } from 'lodash-es';
import { config } from '/@/config';

export const useTheme = defineStore('theme', () => {
	const { app } = useBase();
	const isDark = useDark();
	const { options } = module.get('theme');

	// 当前主题
	const theme = reactive<Theme>(
		storage.get('theme') ||
			assign(
				{
					isGroup: config.app.menu.isGroup,
					transition: config.app.router.transition
				},
				options
			)
	);

	// 主题列表
	const themes = ref(options.list);

	// 主题色
	const color = computed(() => theme.color);

	// 与 Tauri 桌面端原生窗口同步浅色/深色主题
	function syncTauriWindowTheme(dark: boolean) {
		const tauri = (window as any).__TAURI__;
		if (tauri?.core?.invoke) {
			tauri.core.invoke('set_window_theme', { theme: dark ? 'dark' : 'light' }).catch(() => {});
		}
	}

	// 设置主题
	function setTheme(
		{ color, name, isGroup, transition, dark, sidebarColor }: Theme,
		syncNative = true
	) {
		// 设置暗黑模式
		if (dark !== undefined) {
			isDark.value = dark;
			if (syncNative) {
				syncTauriWindowTheme(dark);
			}
		}

		// 主题配置
		const theme = storage.get('theme') || {};

		// 变量前缀
		const pre = '--el-color-primary';

		// 白色混合色
		const mixWhite = '#ffffff';

		// 黑色混合色
		const mixBlack = '#131313';

		// 元素
		const el = document.documentElement;

		// 主题
		if (name) {
			const item = options.list.find(e => e.name == name);

			if (item) {
				if (!color) {
					color = item.color;
				}
				document.body?.setAttribute('class', `theme-${name}`);
			}

			theme.name = name;
		}

		// 设置主色
		if (color) {
			el.style.setProperty(pre, color);

			// 设置辅色
			for (let i = 1; i < 10; i += 1) {
				if (isDark.value) {
					el.style.setProperty(`${pre}-light-${i}`, mix(color, mixBlack, i * 0.1));
					el.style.setProperty(`${pre}-dark-${i}`, mix(color, mixWhite, i * 0.1));
				} else {
					el.style.setProperty(`${pre}-light-${i}`, mix(color, mixWhite, i * 0.1));
					el.style.setProperty(`${pre}-dark-${i}`, mix(color, mixBlack, i * 0.1));
				}
			}

			theme.color = color;
		}

		// 菜单分组显示
		if (isGroup !== undefined) {
			theme.isGroup = isGroup;
			app.set({
				menu: {
					isGroup
				}
			});
		}

		// 转场动画
		if (transition !== undefined) {
			theme.transition = transition;
			app.set({
				router: {
					transition
				}
			});
		}

		// 浅色模式侧边栏配色
		if (sidebarColor !== undefined) {
			theme.sidebarColor = sidebarColor;
		}

		storage.set('theme', theme);
	}

	// 切换暗黑模式
	function changeDark(el: Element, isDark: boolean, cb: () => void) {
		// @ts-ignore
		const transition = document.startViewTransition(() => {
			cb();
		});

		transition.ready.then(() => {
			const rect = el.getBoundingClientRect();
			const x = rect.left + rect.width / 2;
			const y = rect.top + rect.height / 2;
			const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
			const clipPath = [
				`circle(0 at ${x}px ${y}px)`,
				`circle(${endRadius}px at ${x}px ${y}px)`
			];
			document.documentElement.animate(
				{
					clipPath: isDark ? clipPath.reverse() : clipPath
				},
				{
					duration: 400,
					pseudoElement: isDark
						? '::view-transition-old(root)'
						: '::view-transition-new(root)'
				}
			);
		});
	}

	// 初始化 Tauri 系统主题监听（桌面端启动时与系统保持一致，系统切换时自动通知前端）
	function initTauriThemeSync() {
		const tauri = (window as any).__TAURI__;
		if (!tauri?.core?.invoke) {
			return;
		}

		const applySystemMode = (mode: string) => {
			const dark = mode === 'dark';
			setTheme({ color: theme.color, dark }, false);
		};

		tauri.core
			.invoke('get_system_theme')
			.then((mode: string) => applySystemMode(mode))
			.catch((err: unknown) => {
				console.warn('[Tauri Theme] get_system_theme failed:', err);
			});

		if (tauri.event?.listen) {
			tauri.event
				.listen('tauri-theme-changed', (event: { payload: string }) => {
					applySystemMode(event.payload);
				})
				.catch((err: unknown) => {
					console.warn('[Tauri Theme] listen tauri-theme-changed failed:', err);
				});
		}

		// 兜底监听 WebView 媒体查询，确保系统切换时前端即时响应
		const media = window.matchMedia?.('(prefers-color-scheme: dark)');
		if (media?.addEventListener) {
			media.addEventListener('change', e => {
				applySystemMode(e.matches ? 'dark' : 'light');
			});
		}
	}

	// 初始化
	setTheme(theme, false);
	initTauriThemeSync();

	return {
		isDark,
		color,
		theme,
		themes,
		setTheme,
		changeDark
	};
});
