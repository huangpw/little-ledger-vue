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
		assign(
			{
				mode: 'auto',
				isGroup: config.app.menu.isGroup,
				transition: config.app.router.transition
			},
			options,
			storage.get('theme')
		)
	);

	// 主题列表
	const themes = ref(options.list);

	// 主题色
	const color = computed(() => theme.color);

	// 获取系统是否深色
	function getSystemDark() {
		return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
	}

	// 与 Tauri 桌面端原生窗口同步主题（auto 时传 null 恢复窗口跟随系统，避免锁死 NSWindow 外观）
	function syncTauriWindowTheme(targetMode: 'auto' | 'light' | 'dark'): Promise<void> {
		const tauri = (window as any).__TAURI__;
		if (!tauri?.core?.invoke) {
			return Promise.resolve();
		}
		const payloadTheme = targetMode === 'auto' ? null : targetMode;
		return tauri.core
			.invoke('set_window_theme', { theme: payloadTheme })
			.catch(() => {});
	}

	// 设置主题
	function setTheme(
		{ color, name, isGroup, transition, dark, mode, sidebarColor }: Theme,
		syncNative = true
	) {
		// 主题配置
		const cachedTheme = storage.get('theme') || {};

		// 主题模式（跟随系统 / 浅色 / 深色）
		if (mode !== undefined) {
			theme.mode = mode;
			cachedTheme.mode = mode;

			if (mode === 'auto') {
				dark = getSystemDark();
				const tauri = (window as any).__TAURI__;
				if (tauri?.core?.invoke) {
					// 先解除原生窗口固定主题（传 null 恢复跟随系统），再读取当前真实系统主题
					syncTauriWindowTheme('auto')
						.then(() => tauri.core.invoke('get_system_theme'))
						.then((sysMode: string) => {
							if (theme.mode === 'auto') {
								setTheme({ color: theme.color, dark: sysMode === 'dark' }, false);
							}
						})
						.catch(() => {});
				}
			} else {
				dark = mode === 'dark';
			}
		}

		// 设置暗黑模式
		if (dark !== undefined) {
			isDark.value = dark;
			theme.dark = dark;
			cachedTheme.dark = dark;
			if (syncNative) {
				const effectiveMode: 'auto' | 'light' | 'dark' =
					theme.mode === 'auto' ? 'auto' : dark ? 'dark' : 'light';
				syncTauriWindowTheme(effectiveMode);
			}
		}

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
			cachedTheme.name = name;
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
			cachedTheme.color = color;
		}

		// 菜单分组显示
		if (isGroup !== undefined) {
			theme.isGroup = isGroup;
			cachedTheme.isGroup = isGroup;
			app.set({
				menu: {
					isGroup
				}
			});
		}

		// 转场动画
		if (transition !== undefined) {
			theme.transition = transition;
			cachedTheme.transition = transition;
			app.set({
				router: {
					transition
				}
			});
		}

		// 浅色模式侧边栏配色
		if (sidebarColor !== undefined) {
			theme.sidebarColor = sidebarColor;
			cachedTheme.sidebarColor = sidebarColor;
		}

		if (!cachedTheme.mode) {
			cachedTheme.mode = theme.mode || 'auto';
		}

		storage.set('theme', cachedTheme);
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

	// 初始化系统主题监听（仅在跟随系统模式下自动切换）
	function initSystemThemeSync() {
		const applySystemMode = (mode: string) => {
			if ((theme.mode || 'auto') !== 'auto') {
				return;
			}
			const dark = mode === 'dark';
			setTheme({ color: theme.color, dark }, false);
		};

		// Web / WebView 媒体查询监听
		const media = window.matchMedia?.('(prefers-color-scheme: dark)');
		if (media?.addEventListener) {
			media.addEventListener('change', e => {
				applySystemMode(e.matches ? 'dark' : 'light');
			});
		}

		// Tauri 桌面端原生系统主题监听
		const tauri = (window as any).__TAURI__;
		if (!tauri?.core?.invoke) {
			return;
		}

		const initialMode: 'auto' | 'light' | 'dark' = theme.mode || 'auto';
		syncTauriWindowTheme(initialMode)
			.then(() => {
				if ((theme.mode || 'auto') === 'auto') {
					return tauri.core.invoke('get_system_theme').then((mode: string) => applySystemMode(mode));
				}
			})
			.catch((err: unknown) => {
				console.warn('[Tauri Theme] sync/get_system_theme failed:', err);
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
	}

	// 初始化
	setTheme(
		theme.mode === 'auto' ? { ...theme, dark: getSystemDark() } : theme,
		false
	);
	initSystemThemeSync();

	return {
		isDark,
		color,
		theme,
		themes,
		setTheme,
		changeDark
	};
});
