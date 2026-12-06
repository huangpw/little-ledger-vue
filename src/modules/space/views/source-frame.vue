<template>
	<div class="space-source-frame">
		<div class="space-source-frame__bar">
			<div class="bar-left">
				<el-button size="small" @click="goBack">
					<el-icon class="mr-[4px]"><arrow-left /></el-icon>
					返回
				</el-button>
				<span class="bar-title">{{ title }}</span>
				<span class="bar-url" :title="url">{{ url }}</span>
			</div>
			<div class="bar-right">
				<el-button size="small" @click="reloadFrame">
					<el-icon class="mr-[4px]"><refresh /></el-icon>
					刷新
				</el-button>
				<el-button size="small" type="primary" @click="openInExternal">
					<el-icon class="mr-[4px]"><top-right /></el-icon>
					浏览器打开
				</el-button>
			</div>
		</div>

		<el-alert
			v-if="showCookieTip"
			type="info"
			:closable="true"
			show-icon
			class="space-source-frame__tip"
			title="该站点开启了第三方 Cookie / 反爬虫校验（如 Unsplash Anubis），跨域 iframe 内无法通过验证，请点击右上角「浏览器打开」正常浏览。"
		/>

		<div
			v-loading="loading"
			class="space-source-frame__body"
			element-loading-text="正在加载图源页面..."
		>
			<iframe
				v-if="url"
				:key="frameKey"
				:src="url"
				frameborder="0"
				@load="loading = false"
			/>
			<el-empty v-else description="未指定图源地址" />
		</div>
	</div>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'space-source-frame'
});

import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowLeft, Refresh, TopRight } from '@element-plus/icons-vue';
import { useHpwtop } from '/@/hpwtop';

const { route, router } = useHpwtop();

const loading = ref(false);
const frameKey = ref(0);

const url = computed(() => String(route.query.url || '').trim());
const title = computed(() => String(route.query.title || '图源预览').trim());
const showCookieTip = computed(() => /unsplash\.com/i.test(url.value));

watch(
	url,
	val => {
		loading.value = Boolean(val);
	},
	{ immediate: true }
);

function reloadFrame() {
	if (!url.value) return;
	loading.value = true;
	frameKey.value += 1;
}

async function openInExternal() {
	if (!url.value) return;
	const tauriInvoke = (window as any).__TAURI__?.core?.invoke;
	if (typeof tauriInvoke === 'function') {
		try {
			await tauriInvoke('open_external_url', { url: url.value });
			return;
		} catch (err: any) {
			ElMessage.error(String(err || '调用系统浏览器失败'));
		}
	}
	window.open(url.value, '_blank', 'noopener,noreferrer');
}

function goBack() {
	if (window.history.length > 1) {
		router.back();
	} else {
		router.push('/space/list');
	}
}
</script>

<style lang="scss" scoped>
.space-source-frame {
	display: flex;
	flex-direction: column;
	height: 100%;
	background-color: var(--el-bg-color);

	&__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		height: 46px;
		padding: 0 14px;
		border-bottom: 1px solid var(--el-border-color-lighter);
		flex-shrink: 0;

		.bar-left,
		.bar-right {
			display: flex;
			align-items: center;
			gap: 10px;
			min-width: 0;
		}

		.bar-left {
			flex: 1;
		}

		.bar-title {
			font-size: 14px;
			font-weight: 500;
			color: var(--el-text-color-primary);
			flex-shrink: 0;
		}

		.bar-url {
			font-size: 12px;
			color: var(--el-text-color-secondary);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	&__tip {
		border-radius: 0;
		flex-shrink: 0;
	}

	&__body {
		flex: 1;
		min-height: 0;
		position: relative;

		iframe {
			width: 100%;
			height: 100%;
			border: none;
			display: block;
		}
	}
}
</style>
