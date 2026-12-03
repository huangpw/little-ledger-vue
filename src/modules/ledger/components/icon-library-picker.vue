<template>
	<el-popover
		v-model:visible="visible"
		trigger="click"
		:width="720"
		:popper-style="{ maxWidth: 'calc(100vw - 32px)' }"
		@show="loadIcons"
	>
		<template #reference>
			<button
				type="button"
				class="icon-library-picker__preview"
				:style="{ color, backgroundColor }"
				:aria-label="$t('从图标库选择')"
				:title="$t('从图标库选择')"
			>
				<img v-if="isImage(modelValue, iconType)" :src="modelValue" alt="" />
				<cl-svg
					v-else-if="iconType === 'svg' && modelValue"
					:name="modelValue"
					:size="28"
				/>
				<span v-else-if="modelValue">{{ modelValue }}</span>
				<el-icon v-else :size="28"><picture-icon /></el-icon>
			</button>
		</template>

		<div class="icon-library-picker">
			<div class="icon-library-picker__title">{{ $t('图标库') }}</div>
			<div class="icon-library-picker__filters">
				<el-input v-model="keyword" clearable :placeholder="$t('搜索图标名称、标识')" />
				<el-select v-model="group" clearable :placeholder="$t('全部分组')">
					<el-option v-for="name in groups" :key="name" :label="name" :value="name" />
				</el-select>
			</div>
			<div v-loading="loading" class="icon-library-picker__content">
				<div v-if="error" class="icon-library-picker__empty" role="alert">
					<span>{{ error }}</span>
					<el-button size="small" @click="loadIcons">{{ $t('重试') }}</el-button>
				</div>
				<el-scrollbar
					v-else-if="filteredIcons.length"
					max-height="min(720px, calc(100dvh - 160px))"
				>
					<div class="icon-library-picker__grid">
						<button
							v-for="item in filteredIcons"
							:key="item.id ?? `${item.iconType}:${item.iconCode}`"
							type="button"
							class="icon-library-picker__item"
							:class="{
								'is-selected':
									modelValue === item.iconCode && iconType === item.iconType
							}"
							:aria-label="item.iconName || item.iconCode"
							:aria-pressed="
								modelValue === item.iconCode && iconType === item.iconType
							"
							:title="item.iconName || item.iconCode"
							@click="selectIcon(item)"
						>
							<img
								v-if="isImage(item.iconCode, item.iconType)"
								:src="item.iconCode"
								alt=""
								loading="lazy"
							/>
							<cl-svg
								v-else-if="item.iconType === 'svg'"
								:name="item.iconCode"
								:size="24"
							/>
							<span v-else>{{ item.iconCode }}</span>
						</button>
					</div>
				</el-scrollbar>
				<div v-else-if="!loading" class="icon-library-picker__empty">
					{{
						icons.length
							? $t('没有匹配的图标')
							: $t('暂无可用图标，请先在图标管理中添加')
					}}
				</div>
			</div>
		</div>
	</el-popover>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Picture as PictureIcon } from '@element-plus/icons-vue';
import { useI18n } from 'vue-i18n';
import { iconService, type LedgerIconItem } from '../service';
import { normalizeIconType } from '../hooks/icon';

defineOptions({ name: 'ledger-icon-library-picker' });

withDefaults(
	defineProps<{
		modelValue?: string;
		iconType?: LedgerIconItem['iconType'];
		color?: string;
		backgroundColor?: string;
	}>(),
	{
		modelValue: '',
		iconType: 'svg',
		color: '#006A42',
		backgroundColor: '#FFF1F2'
	}
);

const emit = defineEmits<{
	select: [item: LedgerIconItem];
}>();
const { t } = useI18n();
const visible = ref(false);
const loading = ref(false);
const error = ref('');
const keyword = ref('');
const group = ref('');
const icons = ref<LedgerIconItem[]>([]);
const groups = computed(() => [
	...new Set(
		icons.value.map(item => item.groupName).filter((name): name is string => Boolean(name))
	)
]);
const filteredIcons = computed(() => {
	const search = keyword.value.trim().toLocaleLowerCase();
	return icons.value.filter(
		item =>
			(!group.value || item.groupName === group.value) &&
			(!search ||
				`${item.iconName || ''} ${item.iconCode || ''} ${item.groupName || ''}`
					.toLocaleLowerCase()
					.includes(search))
	);
});

function isImage(value?: string, type?: LedgerIconItem['iconType']) {
	return Boolean(
		value && (type === 'url' || /^(https?:\/\/|\/|data:image\/)/i.test(value.trim()))
	);
}

async function loadIcons() {
	if (loading.value) return;
	loading.value = true;
	error.value = '';
	try {
		const list: LedgerIconItem[] = await iconService.list({ status: 1 });
		icons.value = (list || [])
			.filter(item => item.status !== 0 && item.iconCode?.trim())
			.map(item => ({ ...item, iconType: normalizeIconType(item.iconType) }));
	} catch {
		error.value = t('图标加载失败，请重试');
	} finally {
		loading.value = false;
	}
}

function selectIcon(item: LedgerIconItem) {
	emit('select', item);
	visible.value = false;
}
</script>

<style scoped lang="scss">
.icon-library-picker {
	&__title {
		font-weight: 600;
		margin-bottom: 12px;
	}
	&__filters {
		display: flex;
		gap: 8px;
		margin-bottom: 12px;
		.el-input {
			flex: 1;
		}
		.el-select {
			width: 120px;
		}
	}
	&__content {
		min-height: min(420px, calc(100dvh - 160px));
	}
	&__grid {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 8px;
	}
	&__preview,
	&__item {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 0;
		border-radius: 8px;
		padding: 8px;
		cursor: pointer;
		font: inherit;
		img {
			width: 100%;
			height: 100%;
			object-fit: contain;
		}
		span {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		&:focus-visible {
			outline: 2px solid var(--el-color-primary);
			outline-offset: 2px;
		}
	}
	&__preview {
		width: 64px;
		height: 64px;
	}
	&__item {
		width: 100%;
		height: 44px;
		background: var(--el-fill-color-light);
		color: var(--el-text-color-primary);
		&:hover,
		&.is-selected {
			background: var(--el-color-primary-light-9);
			outline: 1px solid var(--el-color-primary);
		}
	}
	&__empty {
		min-height: min(420px, calc(100dvh - 160px));
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		color: var(--el-text-color-secondary);
		text-align: center;
	}
}
</style>
