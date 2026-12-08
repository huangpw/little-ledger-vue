<template>
	<div class="app-shell" :class="{ 'is-tauri': isTauri }">
		<header v-if="isTauri" class="tauri-titlebar" data-tauri-drag-region @dblclick="handleTitlebarDblClick">
			<div class="tauri-titlebar__brand" data-tauri-drag-region>
				<img src="/logo.png" :alt="$t('拾账记')" class="tauri-titlebar__logo" />
				<span class="tauri-titlebar__title">{{ $t('拾账记') }}</span>
			</div>
		</header>
		<div class="app-shell__body">
			<router-view />
			<hpwtop />
			<update-dialog />
			<web-update-notice />
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import Hpwtop from '/@/hpwtop/index.vue';
import UpdateDialog from '/$/base/components/update-dialog.vue';
import WebUpdateNotice from '/$/base/components/web-update-notice.vue';
import { checkAppUpdate, isTauriEnv } from '/$/base/hooks/updater';
import { startWebUpdateWatcher, stopWebUpdateWatcher } from '/$/base/hooks/web-updater';

const isTauri = computed(() => isTauriEnv());

function handleTitlebarDblClick() {
	const tauri = (window as any).__TAURI__;
	const invokeFn = tauri?.core?.invoke || (window as any).__TAURI_INTERNALS__?.invoke;
	if (typeof invokeFn === 'function') {
		invokeFn('toggle_maximize').catch(() => {});
	}
}

onMounted(() => {
	if (isTauri.value) {
		// Tauri 桌面端：基于版本号调用 /download/latest 提示下载最新安装包
		setTimeout(() => {
			checkAppUpdate({ silent: true });
		}, 2000);
	} else {
		// Web 端：基于静态 JS/CSS 文件指纹检测更新，右上角 5 秒倒计时自动刷新
		startWebUpdateWatcher();
	}
});

onBeforeUnmount(() => {
	stopWebUpdateWatcher();
});
</script>

<style lang="scss">
.app-shell {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;

	&__body {
		flex: 1;
		min-height: 0;
		width: 100%;
		height: 100%;
		position: relative;
	}
}

.tauri-titlebar {
	height: 32px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	padding-left: 78px;
	padding-right: 14px;
	background-color: var(--el-bg-color);
	border-bottom: 1px solid var(--el-border-color-extra-light);
	user-select: none;
	-webkit-user-select: none;
	-webkit-app-region: drag;
	box-sizing: border-box;
	z-index: 2000;

	&__brand {
		display: inline-flex;
		align-items: center;
		gap: 7px;
	}

	&__logo {
		width: 17px;
		height: 17px;
		border-radius: 4px;
		object-fit: cover;
		display: block;
		pointer-events: none;
	}

	&__title {
		font-size: 13px;
		font-weight: 600;
		color: var(--el-text-color-primary);
		letter-spacing: 0.3px;
		pointer-events: none;
	}
}
</style>
