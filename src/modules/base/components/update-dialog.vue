<template>
	<el-dialog
		v-model="updaterState.visible"
		:title="dialogTitle"
		width="460px"
		:close-on-click-modal="!isForce"
		:close-on-press-escape="!isForce"
		:show-close="!isForce"
		align-center
		append-to-body
		modal-class="app-update-dialog-overlay"
		class="app-update-dialog"
	>
		<div v-if="info" class="update-body">
			<div class="version-banner">
				<div class="version-row">
					<span class="ver-old">v{{ info.currentVersion || updaterState.currentVersion }}</span>
					<span class="ver-arrow">→</span>
					<span class="ver-new">v{{ info.latestVersion }}</span>
					<el-tag v-if="isForce" type="danger" size="small" effect="dark" class="ml-[6px]">
						重要更新
					</el-tag>
				</div>
				<div class="ver-date">发布日期：{{ info.releaseDate || '-' }}</div>
			</div>

			<div v-if="info.notes?.length" class="notes-block">
				<div class="notes-title">更新内容</div>
				<ul class="notes-list">
					<li v-for="(item, idx) in info.notes" :key="idx">{{ item }}</li>
				</ul>
			</div>

			<div v-if="info.platform?.name" class="platform-hint">
				<span>推荐安装包：{{ info.platform.name }}</span>
				<span v-if="info.platform.size" class="size">{{ info.platform.size }}</span>
			</div>
		</div>

		<template #footer>
			<el-button v-if="!isForce" @click="skipCurrentUpdate">暂不更新</el-button>
			<el-button
				v-if="info?.downloadPageUrl"
				@click="openExternalUrl(info.downloadPageUrl)"
			>
				打开下载中心
			</el-button>
			<el-button type="primary" @click="handleDownload">立即下载升级</el-button>
		</template>
	</el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { openExternalUrl, skipCurrentUpdate, updaterState } from '../hooks/updater';

const info = computed(() => updaterState.info);
const isForce = computed(() => Boolean(info.value?.forceUpdate));
const dialogTitle = computed(() =>
	info.value ? `发现新版本 · ${info.value.appName || '拾账记'}` : '检查更新'
);

function handleDownload() {
	const target = info.value?.platform?.url || info.value?.downloadPageUrl;
	if (target) {
		openExternalUrl(target);
	}
}
</script>

<style lang="scss" scoped>
.update-body {
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.version-banner {
	padding: 14px 16px;
	border-radius: 12px;
	background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(56, 189, 248, 0.08));
	border: 1px solid rgba(16, 185, 129, 0.25);
}

.version-row {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 4px;
}

.ver-old {
	font-size: 14px;
	color: var(--el-text-color-secondary);
}

.ver-arrow {
	color: var(--el-color-primary);
	font-weight: 700;
}

.ver-new {
	font-size: 18px;
	font-weight: 700;
	color: var(--el-color-primary);
}

.ver-date {
	font-size: 12px;
	color: var(--el-text-color-secondary);
}

.notes-title {
	font-size: 13px;
	font-weight: 600;
	color: var(--el-text-color-primary);
	margin-bottom: 6px;
}

.notes-list {
	margin: 0;
	padding-left: 18px;
	display: flex;
	flex-direction: column;
	gap: 6px;
	font-size: 13px;
	line-height: 1.55;
	color: var(--el-text-color-regular);
}

.platform-hint {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 8px 12px;
	border-radius: 8px;
	background: var(--el-fill-color-light);
	font-size: 12px;
	color: var(--el-text-color-secondary);

	.size {
		font-weight: 600;
		color: var(--el-text-color-primary);
	}
}
</style>

<style lang="scss">
.app-update-dialog-overlay {
	.el-overlay-dialog {
		display: flex !important;
		align-items: center !important;
		justify-content: center !important;
	}

	.el-dialog.app-update-dialog {
		margin: 0 !important;
	}
}
</style>
