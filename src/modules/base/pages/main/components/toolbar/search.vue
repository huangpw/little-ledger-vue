<template>
	<button
		type="button"
		class="cl-comm__icon"
		:title="t('全局搜索')"
		:aria-label="t('全局搜索')"
		@click="visible = true"
	>
		<cl-svg name="search" />
	</button>

	<el-dialog
		v-model="visible"
		class="menu-search-dialog"
		width="720px"
		:show-close="false"
		@opened="searchInput?.focus()"
		@closed="query = ''"
	>
		<el-input
			ref="searchInput"
			v-model="query"
			class="menu-search-input"
			:placeholder="t('搜索菜单名称或路由')"
			clearable
			@keydown.down.prevent="move(1)"
			@keydown.up.prevent="move(-1)"
			@keydown.enter.prevent="openSelected"
			@keydown.esc.stop="visible = false"
		>
			<template #prefix><cl-svg name="search" /></template>
		</el-input>

		<div ref="resultsContainer" class="menu-search-results">
			<button
				v-for="(item, index) in results"
				:key="item.path"
				type="button"
				class="menu-search-result"
				:class="{ 'is-active': index === activeIndex }"
				@mouseenter="activeIndex = index"
				@click="open(item)"
			>
				<cl-svg v-if="item.icon" :name="item.icon" class="menu-search-result__icon" />
				<span class="menu-search-result__text">
					<span class="menu-search-result__label">{{
						item.labels.map(label => t(label)).join(' / ')
					}}</span>
					<span class="menu-search-result__path">{{ item.path }}</span>
				</span>
			</button>

			<p v-if="!results.length" class="menu-search-empty">{{ t('没有找到匹配的菜单') }}</p>
		</div>

		<div class="menu-search-shortcuts">
			<span><kbd>↑</kbd><kbd>↓</kbd> {{ t('切换搜索结果') }}</span>
			<span><kbd>↵</kbd> {{ t('打开菜单') }}</span>
			<span><kbd>Esc</kbd> {{ t('关闭搜索') }}</span>
		</div>
	</el-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';

import { useBase } from '/$/base';
import { useHpwtop } from '/@/hpwtop';
import type { InputInstance } from 'element-plus';
import { useI18n } from 'vue-i18n';

interface SearchItem {
	path: string;
	icon?: string;
	labels: string[];
}

const { router } = useHpwtop();
const { menu } = useBase();
const { t } = useI18n();
const visible = ref(false);
const query = ref('');
const activeIndex = ref(0);
const searchInput = ref<InputInstance>();
const resultsContainer = ref<HTMLElement>();

const items = computed<SearchItem[]>(() => {
	const found: SearchItem[] = [];
	const home = menu.routes.find(item => item.meta?.isHome);

	if (home) {
		found.push({ path: '/', icon: home.icon, labels: [home.meta?.label || home.name] });
	}

	function collect(list: Menu.List, parents: string[] = []) {
		for (const item of list) {
			if (!item.isShow) continue;

			const labels = [...parents, item.meta?.label || item.name];
			if (item.type === 0) {
				collect(item.children || [], labels);
			} else if (item.type === 1 && item.path && !item.meta?.isHome) {
				found.push({ path: item.path, icon: item.icon, labels });
			}
		}
	}

	collect(menu.group);
	return found;
});

const results = computed(() => {
	const term = query.value.trim().toLocaleLowerCase();
	if (!term) return items.value;

	return items.value.filter(item =>
		[item.path, ...item.labels, ...item.labels.map(label => t(label))].some(value =>
			value.toLocaleLowerCase().includes(term)
		)
	);
});

watch(results, () => {
	activeIndex.value = 0;
});

function move(step: number) {
	if (!results.value.length) return;
	activeIndex.value = (activeIndex.value + step + results.value.length) % results.value.length;
	nextTick(() =>
		resultsContainer.value?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' })
	);
}

function openSelected() {
	const item = results.value[activeIndex.value];
	if (item) open(item);
}

function open(item: SearchItem) {
	visible.value = false;
	router.push(item.path);
}
</script>

<style lang="scss" scoped>
.cl-comm__icon {
	padding: 0;
}
</style>

<style lang="scss">
.menu-search-dialog {
	max-width: calc(100vw - 32px);
	padding: 20px 24px 16px;

	.el-dialog__header {
		display: none;
	}
	.el-dialog__body {
		padding: 0;
	}

	.menu-search-input {
		.el-input__wrapper {
			min-height: 48px;
			font-size: 16px;
		}
		.cl-svg {
			font-size: 20px;
		}
	}

	.menu-search-results {
		max-height: min(440px, 55vh);
		overflow-y: auto;
		padding: 12px 0;
	}

	.menu-search-result {
		display: flex;
		align-items: center;
		gap: 16px;
		width: 100%;
		min-height: 64px;
		padding: 10px 14px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: var(--el-text-color-primary);
		text-align: left;
		cursor: pointer;

		&:hover,
		&.is-active {
			background-color: var(--el-fill-color-light);
		}
		&:focus-visible {
			outline: 2px solid var(--el-color-primary);
			outline-offset: -2px;
		}
		&__icon {
			flex-shrink: 0;
			font-size: 20px;
		}
		&__text {
			display: flex;
			flex-direction: column;
			gap: 4px;
			min-width: 0;
		}
		&__label {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		&__path {
			color: var(--el-text-color-placeholder);
			font-size: 12px;
		}
	}

	.menu-search-empty {
		padding: 24px 0;
		color: var(--el-text-color-secondary);
		text-align: center;
	}

	.menu-search-shortcuts {
		display: flex;
		flex-wrap: wrap;
		gap: 20px;
		padding: 12px 0 0;
		border-top: 1px solid var(--el-border-color-lighter);
		color: var(--el-text-color-secondary);
		font-size: 12px;

		span {
			display: inline-flex;
			align-items: center;
			gap: 5px;
		}
		kbd {
			min-width: 20px;
			padding: 2px 5px;
			border: 1px solid var(--el-border-color);
			border-radius: 4px;
			text-align: center;
		}
	}
}
</style>
