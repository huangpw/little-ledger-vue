<template>
	<transition name="desktop-banner-fade">
		<div v-if="visible" class="desktop-download-banner">
			<div class="desktop-download-banner__left">
				<div class="desktop-download-banner__icon">
					<img src="/logo.png" alt="拾账记" />
				</div>
				<div class="desktop-download-banner__text">
					<div class="desktop-download-banner__title-row">
						<span class="desktop-download-banner__title">下载拾账记客户端，享原生流畅记账体验</span>
						<el-tag size="small" type="success" effect="light">Win / Mac / iOS / 安卓</el-tag>
					</div>
					<div class="desktop-download-banner__sub">
						支持 Tauri 轻量原生桌面、系统浅/深色自适应、四端云同步与自动检查新版本升级
					</div>
				</div>
			</div>

			<div class="desktop-download-banner__right">
				<el-button type="primary" size="small" :icon="Download" @click="openDownloadCenter">
					立即下载
				</el-button>
				<el-button
					link
					class="desktop-download-banner__close"
					:icon="Close"
					title="关闭提醒"
					@click="dismiss"
				/>
			</div>
		</div>
	</transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Close, Download } from '@element-plus/icons-vue';
import {
	desktopBannerClosed,
	dismissDesktopBanner,
	isTauriEnv,
	openDownloadCenter
} from '/$/base/hooks/updater';

// 仅在 Web 浏览器端且未关闭时展示，Tauri 桌面端内不展示
const visible = computed(() => !isTauriEnv() && !desktopBannerClosed.value);

function dismiss() {
	dismissDesktopBanner();
}
</script>

<style lang="scss" scoped>
.desktop-download-banner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	padding: 12px 16px;
	margin: 0;
	border-radius: 10px;
	background: linear-gradient(
		120deg,
		color-mix(in srgb, var(--el-color-success) 10%, var(--el-bg-color)) 0%,
		color-mix(in srgb, var(--el-color-primary) 7%, var(--el-bg-color)) 100%
	);
	border: 1px solid color-mix(in srgb, var(--el-color-success) 26%, var(--el-border-color-lighter));
	box-shadow: 0 4px 14px rgba(0, 106, 66, 0.05);
	transition: border-color 0.2s ease, box-shadow 0.2s ease;

	&:hover {
		border-color: color-mix(in srgb, var(--el-color-success) 45%, var(--el-border-color-lighter));
		box-shadow: 0 6px 18px rgba(0, 106, 66, 0.09);
	}

	&__left {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}

	&__icon {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: var(--el-bg-color);
		border: 1px solid var(--el-border-color-lighter);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;

		img {
			width: 24px;
			height: 24px;
			object-fit: contain;
		}
	}

	&__text {
		min-width: 0;
	}

	&__title-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 2px;
	}

	&__title {
		font-size: 14px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		line-height: 1.4;
	}

	&__right {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-shrink: 0;
	}

	&__close {
		color: var(--el-text-color-secondary);
		padding: 4px;

		&:hover {
			color: var(--el-text-color-primary);
		}
	}
}

.desktop-banner-fade-enter-active,
.desktop-banner-fade-leave-active {
	transition: opacity 0.22s ease, transform 0.22s ease;
}

.desktop-banner-fade-enter-from,
.desktop-banner-fade-leave-to {
	opacity: 0;
	transform: translateY(-6px);
}

@media (max-width: 768px) {
	.desktop-download-banner {
		flex-direction: column;
		align-items: flex-start;

		&__right {
			width: 100%;
			justify-content: flex-end;
		}
	}
}
</style>
