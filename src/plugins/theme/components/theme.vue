<template>
	<div class="cl-comm__icon" @click="open">
		<cl-svg name="theme" />
	</div>

	<dark-switch class="ml-[10px]" />

	<el-drawer
		v-model="visible"
		:title="$t('设置主题')"
		size="350px"
		modal-class="drawer-theme"
		append-to-body
	>
		<div class="cl-theme__drawer">
			<el-form label-position="top">
				<el-form-item :label="$t('推荐')">
					<div class="cl-theme__cards">
						<button
							v-for="item in themes"
							:key="item.name"
							type="button"
							class="cl-theme__card"
							:class="{ 'is-active': item.color === form.theme.color }"
							:aria-pressed="item.color === form.theme.color"
							@click="setComd(item)"
						>
							<span class="cl-theme__swatch" :style="{ backgroundColor: item.color }">
								<check v-if="item.color === form.theme.color" />
							</span>
							<span>{{ item.label }}</span>
						</button>
					</div>
				</el-form-item>

				<el-form-item :label="$t('自定义主色')">
					<el-color-picker v-model="form.color" @change="setColor" />
					<el-text size="small" class="ml-[10px]">{{ form.color }}</el-text>
				</el-form-item>

				<el-form-item :label="$t('主题设置')">
					<div class="cl-theme__cards is-three">
						<button
							v-for="item in themeModes"
							:key="item.value"
							type="button"
							class="cl-theme__card is-compact"
							:class="{ 'is-active': themeMode === item.value }"
							:aria-pressed="themeMode === item.value"
							@click="themeMode = item.value"
						>
							<el-icon class="cl-theme__mode-icon">
								<component :is="item.icon" />
							</el-icon>
							<span>{{ item.label }}</span>
						</button>
					</div>
				</el-form-item>

				<el-form-item :label="$t('侧边栏')">
					<div class="cl-theme__cards">
						<button
							type="button"
							class="cl-theme__card"
							:class="{ 'is-active': sidebarColor === 'white' }"
							:aria-pressed="sidebarColor === 'white'"
							@click="sidebarColor = 'white'"
						>
							<span class="cl-theme__swatch is-white">
								<check v-if="sidebarColor === 'white'" />
							</span>
							<span>{{ $t('白色') }}</span>
						</button>
						<button
							type="button"
							class="cl-theme__card"
							:class="{ 'is-active': sidebarColor === 'original' }"
							:aria-pressed="sidebarColor === 'original'"
							@click="sidebarColor = 'original'"
						>
							<span class="cl-theme__swatch is-original">
								<check v-if="sidebarColor === 'original'" />
							</span>
							<span>{{ $t('深蓝色') }}</span>
						</button>
					</div>
				</el-form-item>

				<el-form-item :label="$t('菜单分组显示')">
					<el-switch v-model="form.theme.isGroup" @change="setGroup" />
				</el-form-item>

				<el-form-item :label="$t('转场动画')">
					<el-switch
						v-model="form.theme.transition"
						active-value="slide"
						inactive-value="none"
						@change="setTransition"
					/>
				</el-form-item>
			</el-form>
		</div>
	</el-drawer>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';

import { useBase } from '/$/base';
import { ElMessage } from 'element-plus';
import { assign } from 'lodash-es';
import { useI18n } from 'vue-i18n';

import { Check, Monitor, Moon, Sunny } from '@element-plus/icons-vue';
import { useDark } from '@vueuse/core';

import { useTheme } from '../hooks';
import DarkSwitch from '/$/base/pages/main/components/toolbar/dark-switch.vue';

defineOptions({
	name: 'cl-theme'
});

const { menu } = useBase();
const { t } = useI18n();
const { theme, setTheme, themes } = useTheme();

// 是否暗黑模式
const isDark = useDark();

// 表单
const form = reactive<{ color: string; theme: Theme }>({
	color: theme?.color || '',
	theme
});

const themeModes = computed(() => [
	{ label: t('跟随系统'), value: 'auto' as const, icon: Monitor },
	{ label: t('浅色'), value: 'light' as const, icon: Sunny },
	{ label: t('深色'), value: 'dark' as const, icon: Moon }
]);

const themeMode = computed<'auto' | 'light' | 'dark'>({
	get: () => theme.mode || 'auto',
	set: value => {
		setTheme({ color: theme.color, mode: value });
	}
});

const sidebarColor = computed<'white' | 'original'>({
	get: () => (theme.sidebarColor === 'original' ? 'original' : 'white'),
	set: value => {
		theme.sidebarColor = value;
		setTheme({ sidebarColor: value });
	}
});

// 抽屉
const visible = ref(false);

// 打开
function open() {
	visible.value = true;
}

// 清除暗黑模式
function clearDark() {
	isDark.value = false;
}

// 设置颜色
function setColor(color: any) {
	setTheme({ color });
	clearDark();
}

// 设置推荐
function setComd(item: any) {
	assign(form.theme, item);
	form.color = item.color;
	setTheme(item);
	ElMessage.success(`${t('切换主题')}: ${item.label}`);
}

// 设置分组
function setGroup(val: any) {
	setTheme({ isGroup: val });
	menu.setMenu();
}

// 设置转场动画
function setTransition(val: any) {
	setTheme({ transition: val });
}
</script>

<style lang="scss">
.cl-theme {
	&-dark {
		width: 45px;
		margin-left: 10px;
	}

	&__cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		width: 100%;

		&.is-three {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 8px;
		}
	}

	&__mode-icon {
		flex-shrink: 0;
		font-size: 15px;
	}

	&__card {
		&.is-compact {
			justify-content: center;
			gap: 5px;
			min-height: 40px;
			padding: 6px 8px;
			white-space: nowrap;
		}
		display: flex;
		align-items: center;
		gap: 9px;
		min-width: 0;
		min-height: 44px;
		padding: 8px 10px;
		border: 1px solid var(--el-border-color);
		border-radius: 8px;
		background-color: var(--el-bg-color);
		color: var(--el-text-color-primary);
		font-size: 13px;
		text-align: left;
		cursor: pointer;

		&:hover,
		&.is-active {
			border-color: var(--el-color-primary);
		}

		&.is-active {
			background-color: var(--el-color-primary-light-9);
		}

		&:focus-visible {
			outline: 2px solid var(--el-color-primary);
			outline-offset: 2px;
		}
	}

	&__swatch {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 22px;
		height: 22px;
		border-radius: 5px;
		color: #fff;

		&.is-white {
			border: 1px solid var(--el-border-color);
			background-color: #fff;
			color: var(--el-color-primary);
		}

		&.is-original {
			background-color: #2c3147;
		}

		.el-icon {
			width: 14px;
			height: 14px;
		}
	}
}

.drawer-theme {
	.el-drawer__header {
		padding: 20px 20px;
		margin-bottom: 0;
	}

	.el-drawer__title {
		font-size: 16px;
	}

	.el-color-picker {
		&__trigger {
			padding: 0;
			border: 0;
			height: 20px;
			width: 20px;
		}

		&__color {
			border: 0;

			&-inner {
				border-radius: 4px;
			}
		}
	}
}
</style>
