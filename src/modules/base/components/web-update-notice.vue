<template>
	<transition name="web-update-slide">
		<div
			v-if="webUpdateState.visible"
			class="web-update-notice"
			role="alert"
			aria-live="polite"
		>
			<div class="web-update-notice__head">
				<div class="web-update-notice__title-wrap">
					<span class="web-update-notice__icon">
						<el-icon :size="16"><Refresh /></el-icon>
					</span>
					<span class="web-update-notice__title">发现页面有更新</span>
				</div>
				<button
					type="button"
					class="web-update-notice__close"
					aria-label="关闭"
					@click="dismissWebUpdate"
				>
					<el-icon :size="14"><Close /></el-icon>
				</button>
			</div>

			<p class="web-update-notice__desc">
				检测到前端资源已发布新版本，页面将在
				<strong class="web-update-notice__count">{{ webUpdateState.countdown }}</strong>
				秒后自动刷新。
			</p>

			<div class="web-update-notice__actions">
				<el-button size="small" @click="dismissWebUpdate">稍后</el-button>
				<el-button type="primary" size="small" @click="reloadPageNow">
					立即刷新 ({{ webUpdateState.countdown }}s)
				</el-button>
			</div>

			<div class="web-update-notice__progress">
				<div
					class="web-update-notice__progress-bar"
					:style="{ width: `${progressPercent}%` }"
				></div>
			</div>
		</div>
	</transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Close, Refresh } from '@element-plus/icons-vue';
import { dismissWebUpdate, reloadPageNow, webUpdateState } from '../hooks/web-updater';

const progressPercent = computed(() => {
	const ratio = Math.max(0, Math.min(5, webUpdateState.countdown)) / 5;
	return Math.round(ratio * 100);
});
</script>

<style lang="scss" scoped>
.web-update-notice {
	position: fixed;
	top: 18px;
	right: 20px;
	z-index: 9999;
	width: 328px;
	padding: 14px 16px 12px;
	border-radius: 12px;
	background: var(--el-bg-color-overlay);
	border: 1px solid var(--el-border-color-light);
	box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
	overflow: hidden;
	box-sizing: border-box;

	&__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 8px;
	}

	&__title-wrap {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	&__icon {
		width: 26px;
		height: 26px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--el-color-primary);
		background: var(--el-color-primary-light-9);
	}

	&__title {
		font-size: 14px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__close {
		border: none;
		background: transparent;
		padding: 4px;
		border-radius: 6px;
		color: var(--el-text-color-secondary);
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: background-color 0.2s, color 0.2s;

		&:hover {
			background: var(--el-fill-color-light);
			color: var(--el-text-color-primary);
		}
	}

	&__desc {
		margin: 0 0 12px;
		font-size: 13px;
		line-height: 1.55;
		color: var(--el-text-color-regular);
	}

	&__count {
		color: var(--el-color-primary);
		font-weight: 700;
		margin: 0 2px;
	}

	&__actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}

	&__progress {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 3px;
		background: var(--el-fill-color-lighter);
	}

	&__progress-bar {
		height: 100%;
		background: var(--el-color-primary);
		transition: width 0.9s linear;
	}
}

.web-update-slide-enter-active,
.web-update-slide-leave-active {
	transition: opacity 0.25s ease, transform 0.25s ease;
}

.web-update-slide-enter-from,
.web-update-slide-leave-to {
	opacity: 0;
	transform: translate3d(20px, -8px, 0);
}
</style>
