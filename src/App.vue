<template>
	<div class="app-shell" :class="{ 'is-tauri': isTauri }">
		<header v-if="isTauri" class="tauri-titlebar" data-tauri-drag-region>
			<div class="tauri-titlebar__brand" data-tauri-drag-region>
				<img src="/logo.png" :alt="$t('拾账记')" class="tauri-titlebar__logo" />
				<span class="tauri-titlebar__title">{{ $t('拾账记') }}</span>
			</div>
		</header>
		<div class="app-shell__body">
			<router-view />
			<hpwtop />
			<update-dialog />
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import Hpwtop from '/@/hpwtop/index.vue';
import UpdateDialog from '/$/base/components/update-dialog.vue';
import { checkAppUpdate, isTauriEnv } from '/$/base/hooks/updater';

const isTauri = computed(() => isTauriEnv());

onMounted(() => {
	if (isTauri.value) {
		setTimeout(() => {
			checkAppUpdate({ silent: true });
		}, 2000);
	}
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
