<template>
	<el-dialog
		v-model="visible"
		:title="$t('壁纸库选择')"
		width="min(920px, 90vw)"
		append-to-body
		destroy-on-close
		class="wallpaper-picker-dialog"
		@open="loadWallpapers"
	>
		<div v-loading="loading" class="wp-body">
			<!-- 顶部工具栏：分类标签 + 搜索 + 刷新 -->
			<div class="wp-toolbar">
				<div class="wp-tabs">
					<button
						type="button"
						class="wp-tab"
						:class="{ 'is-active': activeCategoryId === 'all' }"
						@click="activeCategoryId = 'all'"
					>
						<span>{{ $t('全部壁纸') }}</span>
						<span class="wp-tab__count">{{ items.length }}</span>
					</button>
					<button
						v-for="cat in categories"
						:key="cat.id"
						type="button"
						class="wp-tab"
						:class="{ 'is-active': activeCategoryId === String(cat.id) }"
						@click="activeCategoryId = String(cat.id)"
					>
						<span>{{ cat.name }}</span>
						<span class="wp-tab__count">{{ cat.count }}</span>
					</button>
				</div>

				<div class="wp-search">
					<el-input
						v-model="keyword"
						clearable
						size="small"
						:placeholder="$t('搜索壁纸名称')"
						style="width: 180px"
					/>
					<el-button size="small" :icon="Refresh" :loading="loading" @click="loadWallpapers">
						{{ $t('刷新') }}
					</el-button>
				</div>
			</div>

			<!-- 壁纸网格 -->
			<div v-if="filteredItems.length" class="wp-grid">
				<div
					v-for="item in filteredItems"
					:key="item.id"
					class="wp-card"
					:class="{ 'is-selected': selectedUrl === item.url }"
					@click="selectedUrl = item.url"
					@dblclick="confirmWithUrl(item.url)"
				>
					<div class="wp-card__thumb">
						<el-image :src="item.url" fit="cover" lazy class="wp-card__img">
							<template #error>
								<div class="wp-card__err">{{ $t('加载失败') }}</div>
							</template>
						</el-image>
						<div v-if="selectedUrl === item.url" class="wp-card__check">
							<el-icon><Check /></el-icon>
						</div>
					</div>
					<div class="wp-card__meta">
						<div class="wp-card__title" :title="item.title || item.name">
							{{ item.title || item.name || '-' }}
						</div>
						<el-tag size="small" type="info" effect="plain">
							{{ item.classifyName || $t('壁纸') }}
						</el-tag>
					</div>
				</div>
			</div>

			<el-empty
				v-else-if="!loading"
				:description="
					categories.length
						? $t('该分类下暂无壁纸图片，请在「数据管理 → 文件管理 → 壁纸」下级分类上传')
						: $t('暂未找到编码为 wallpaper 的壁纸下级分类')
				"
				:image-size="88"
			/>
		</div>

		<template #footer>
			<div class="wp-footer">
				<div class="wp-footer__preview">
					<template v-if="selectedUrl">
						<el-image :src="selectedUrl" fit="cover" class="wp-footer__thumb" />
						<span class="wp-footer__hint">{{ $t('已选中壁纸，双击图片可快速确认') }}</span>
					</template>
					<span v-else class="wp-footer__hint">{{ $t('请选择一张壁纸作为心愿封面') }}</span>
				</div>
				<div class="wp-footer__actions">
					<el-button @click="visible = false">{{ $t('取消') }}</el-button>
					<el-button type="primary" :disabled="!selectedUrl" @click="confirmSelect">
						{{ $t('确定选择') }}
					</el-button>
				</div>
			</div>
		</template>
	</el-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Check, Refresh } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { wishService, type LedgerWallpaperCategory, type LedgerWallpaperItem } from '../service';

const props = defineProps<{
	modelValue: boolean;
	currentUrl?: string;
}>();

const emit = defineEmits<{
	(e: 'update:modelValue', value: boolean): void;
	(e: 'select', url: string): void;
}>();

const visible = computed({
	get: () => props.modelValue,
	set: val => emit('update:modelValue', val)
});

const loading = ref(false);
const categories = ref<LedgerWallpaperCategory[]>([]);
const items = ref<LedgerWallpaperItem[]>([]);
const activeCategoryId = ref<string>('all');
const keyword = ref('');
const selectedUrl = ref('');

watch(
	() => props.modelValue,
	open => {
		if (open) {
			selectedUrl.value = props.currentUrl || '';
		}
	}
);

const filteredItems = computed(() => {
	const kw = keyword.value.trim().toLowerCase();
	return items.value.filter(item => {
		if (activeCategoryId.value !== 'all' && String(item.classifyId) !== activeCategoryId.value) {
			return false;
		}
		if (!kw) return true;
		const text = `${item.title || ''} ${item.name || ''} ${item.classifyName || ''}`.toLowerCase();
		return text.includes(kw);
	});
});

async function loadWallpapers() {
	loading.value = true;
	try {
		const res = await wishService.wallpapers();
		categories.value = res?.categories || [];
		items.value = res?.items || [];
		if (
			activeCategoryId.value !== 'all' &&
			!categories.value.some(c => String(c.id) === activeCategoryId.value)
		) {
			activeCategoryId.value = 'all';
		}
	} catch (err) {
		ElMessage.error((err as Error)?.message || '加载壁纸库失败');
	} finally {
		loading.value = false;
	}
}

function confirmWithUrl(url: string) {
	selectedUrl.value = url;
	confirmSelect();
}

function confirmSelect() {
	if (!selectedUrl.value) return;
	emit('select', selectedUrl.value);
	visible.value = false;
}
</script>

<style lang="scss" scoped>
.wp-body {
	min-height: 360px;
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.wp-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	padding-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.wp-tabs {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}

.wp-tab {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 5px 12px;
	border-radius: 999px;
	border: 1px solid var(--el-border-color-lighter);
	background: var(--el-fill-color-light);
	color: var(--el-text-color-regular);
	font-size: 13px;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		border-color: var(--el-color-primary);
		color: var(--el-color-primary);
	}

	&.is-active {
		background: var(--el-color-primary);
		border-color: var(--el-color-primary);
		color: #fff;

		.wp-tab__count {
			background: rgba(255, 255, 255, 0.24);
			color: #fff;
		}
	}

	&__count {
		font-size: 11px;
		padding: 0 6px;
		border-radius: 999px;
		background: var(--el-bg-color);
		color: var(--el-text-color-secondary);
	}
}

.wp-search {
	display: flex;
	align-items: center;
	gap: 8px;
}

.wp-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));
	grid-auto-rows: max-content;
	align-content: start;
	gap: 12px;
	height: 460px;
	overflow-y: auto;
	padding: 4px 2px;
}

.wp-card {
	display: flex;
	flex-direction: column;
	border-radius: 10px;
	border: 2px solid var(--el-border-color-lighter);
	background: var(--el-bg-color);
	overflow: hidden;
	cursor: pointer;
	transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

	&:hover {
		transform: translateY(-2px);
		border-color: var(--el-color-primary-light-3);
		box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
	}

	&.is-selected {
		border-color: var(--el-color-primary);
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--el-color-primary) 25%, transparent);
	}

	&__thumb {
		position: relative;
		width: 100%;
		height: 108px;
		flex-shrink: 0;
		background: var(--el-fill-color-light);
		overflow: hidden;
	}

	&__img {
		width: 100%;
		height: 100%;
		display: block;

		:deep(.el-image__inner) {
			width: 100%;
			height: 100%;
			object-fit: cover;
			display: block;
		}
	}

	&__err {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		color: var(--el-text-color-placeholder);
	}

	&__check {
		position: absolute;
		top: 6px;
		right: 6px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--el-color-primary);
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
	}

	&__meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		padding: 8px 10px;
	}

	&__title {
		font-size: 12px;
		color: var(--el-text-color-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex: 1;
	}
}

.wp-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;

	&__preview {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	&__thumb {
		width: 44px;
		height: 30px;
		border-radius: 6px;
		border: 1px solid var(--el-border-color-lighter);
		flex-shrink: 0;
	}

	&__hint {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}

	&__actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
	}
}
</style>
