<template>
	<cl-crud ref="Crud">
		<cl-row>
			<cl-add-btn>
				<cl-svg name="plus" class="mr-[5px]" />
				{{ $t('发放徽章') }}
			</cl-add-btn>
			<el-button type="success" plain :loading="evaluating" @click="onEvaluate">
				<el-icon class="mr-[5px]"><trophy /></el-icon>
				{{ $t('立即评估成就') }}
			</el-button>
			<cl-multi-delete-btn>
				<cl-svg name="delete" class="mr-[5px]" />
				{{ $t('删除') }}
			</cl-multi-delete-btn>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>

			<cl-flex1 />

			<cl-select
				:options="badgeFilterOptions"
				prop="badgeId"
				:width="170"
				:placeholder="$t('全部徽章')"
			/>
			<cl-select
				:options="unlockedOptions"
				prop="isUnlocked"
				:width="120"
				:placeholder="$t('点亮状态')"
			/>
			<cl-select
				:options="grantSourceOptions"
				prop="grantSource"
				:width="125"
				:placeholder="$t('发放方式')"
			/>
			<cl-search-key :placeholder="$t('搜索徽章名称、编码、用户ID')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<template #column-badgeName="{ scope }">
					<div class="user-badge-info">
						<div class="user-badge-info__title">
							<span>{{ scope.row.badgeName || `#${scope.row.badgeId}` }}</span>
							<el-tag
								v-if="scope.row.badgeCategory"
								size="small"
								effect="plain"
								class="ml-[6px]"
							>
								{{ getCategoryLabel(scope.row.badgeCategory) }}
							</el-tag>
						</div>
						<div class="user-badge-info__sub">
							{{ scope.row.badgeDescription || scope.row.badgeCode || '-' }}
						</div>
					</div>
				</template>

				<template #column-userName="{ scope }">
					<div class="user-cell">
						<span>{{ scope.row.userName || `用户#${scope.row.userId}` }}</span>
						<span class="user-cell__id">ID: {{ scope.row.userId }}</span>
					</div>
				</template>

				<template #column-progressPercent="{ scope }">
					<div class="progress-cell">
						<el-progress
							:percentage="Math.min(100, Math.max(0, scope.row.progressPercent || 0))"
							:status="scope.row.isUnlocked ? 'success' : undefined"
							:stroke-width="8"
						/>
						<div class="progress-cell__text">
							{{ formatNumber(scope.row.currentValue) }} /
							{{ formatNumber(scope.row.targetValue) }} {{ scope.row.badgeUnit || '' }}
						</div>
					</div>
				</template>

				<template #column-isUnlocked="{ scope }">
					<el-tag
						size="small"
						:type="scope.row.isUnlocked ? 'success' : 'info'"
						effect="light"
					>
						{{ scope.row.isUnlocked ? $t('已点亮') : $t('探索中') }}
					</el-tag>
				</template>

				<template #column-isWorn="{ scope }">
					<el-switch
						:model-value="Boolean(scope.row.isWorn)"
						:disabled="!scope.row.isUnlocked"
						@change="val => onToggleWear(scope.row, Boolean(val))"
					/>
				</template>

				<template #column-grantSource="{ scope }">
					<el-tag
						size="small"
						:type="scope.row.grantSource === 'manual' ? 'warning' : 'primary'"
						effect="plain"
					>
						{{ scope.row.grantSource === 'manual' ? $t('人工发放') : $t('系统自动') }}
					</el-tag>
				</template>

				<template #column-unlockedAt="{ scope }">
					<span>{{ formatDateTime(scope.row.unlockedAt) }}</span>
				</template>

				<template #column-updatedAt="{ scope }">
					<span>{{ formatDateTime(scope.row.updatedAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<cl-upsert ref="Upsert" />
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-badge-user'
});

import { computed, onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage } from 'element-plus';
import { Trophy } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import {
	badgeService,
	badgeUserService,
	type LedgerBadgeItem,
	type LedgerBadgeUserItem
} from '../../service';

const { t } = useI18n();
const evaluating = ref(false);
const badgeList = ref<LedgerBadgeItem[]>([]);

const categoryLabels: Record<string, string> = {
	record: t('记账笔数'),
	streak: t('连续记账'),
	budget: t('预算储蓄'),
	asset: t('资产账户'),
	wish: t('心愿金库'),
	family: t('家庭协作'),
	ai: t('AI 与全端')
};

const unlockedOptions = [
	{ label: t('已点亮'), value: true },
	{ label: t('探索中'), value: false }
];

const grantSourceOptions = [
	{ label: t('系统自动'), value: 'auto' },
	{ label: t('人工发放'), value: 'manual' }
];

const badgeFilterOptions = computed(() =>
	badgeList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: `${item.badgeName} (${item.badgeCode})`,
			value: item.id!
		}))
);

function getCategoryLabel(val?: string) {
	return categoryLabels[val || ''] || val || '';
}

function formatNumber(val?: number) {
	if (val === undefined || val === null) return '0';
	return Number.isInteger(Number(val)) ? String(Number(val)) : String(val);
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

async function loadBadges() {
	const list = await badgeService.list();
	badgeList.value = list || [];
}

async function onEvaluate() {
	evaluating.value = true;
	try {
		const res = await badgeUserService.evaluate({ ledgerId: 0 });
		const newly = res?.newlyUnlockedCount || 0;
		const total = res?.unlockedCount || 0;
		ElMessage.success(
			newly > 0
				? `评估完成：新点亮 ${newly} 枚徽章（累计已点亮 ${total} 枚）`
				: `评估完成：共校验 ${res?.evaluatedCount || 0} 枚规则，当前已点亮 ${total} 枚`
		);
		Crud.value?.refresh({ page: 1 });
	} catch (err: any) {
		ElMessage.error(err?.message || t('评估失败'));
	} finally {
		evaluating.value = false;
	}
}

async function onToggleWear(row: LedgerBadgeUserItem, worn: boolean) {
	if (!row.id) return;
	try {
		await badgeUserService.wear(row.id, worn);
		ElMessage.success(worn ? t('已设为当前佩戴徽章') : t('已取消佩戴'));
		Crud.value?.refresh();
	} catch (err: any) {
		ElMessage.error(err?.message || t('切换佩戴状态失败'));
	}
}

const Crud = useCrud(
	{
		service: badgeUserService,
		dict: {
			label: {
				add: t('发放徽章'),
				update: t('编辑')
			}
		}
	},
	app => {
		app.refresh();
	}
);

const Table = useTable({
	columns: [
		{ type: 'selection', width: 55, fixed: 'left' },
		{ type: 'index', label: t('序号'), width: 60, align: 'center', fixed: 'left' },
		{ prop: 'badgeName', label: t('成就徽章'), align: 'left', minWidth: 250, fixed: 'left' },
		{ prop: 'userName', label: t('用户'), align: 'left', minWidth: 140 },
		{ prop: 'ledgerShortName', label: t('统计范围'), width: 115 },
		{ prop: 'progressPercent', label: t('达成进度'), align: 'left', minWidth: 185, sortable: 'custom' },
		{ prop: 'isUnlocked', label: t('状态'), width: 95, sortable: 'custom' },
		{ prop: 'isWorn', label: t('佩戴中'), width: 85, sortable: 'custom' },
		{ prop: 'grantSource', label: t('发放方式'), width: 100 },
		{ prop: 'unlockedAt', label: t('点亮时间'), minWidth: 155, sortable: 'custom' },
		{ prop: 'updatedAt', label: t('更新时间'), minWidth: 155, sortable: 'custom' },
		{ type: 'op', width: 150 }
	]
});

const Upsert = useUpsert({
	dialog: {
		width: '620px',
		draggable: true
	},
	props: {
		labelWidth: '100px'
	},
	items: [
		{
			prop: 'badgeId',
			label: t('关联徽章'),
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				options: badgeFilterOptions,
				props: { filterable: true, placeholder: t('请选择徽章'), class: 'w-full' }
			}
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('留空默认当前用户'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'ledgerId',
			label: t('账本ID'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('0 表示个人总成就'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'currentValue',
			label: t('当前进度值'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: { min: 0, precision: 2, 'controls-position': 'right', class: 'w-full' }
			}
		},
		{
			prop: 'grantSource',
			label: t('发放方式'),
			value: 'manual',
			span: 12,
			component: {
				name: 'el-select',
				options: grantSourceOptions,
				props: { class: 'w-full' }
			}
		},
		{
			prop: 'isUnlocked',
			label: t('直接点亮'),
			value: true,
			span: 12,
			flex: false,
			component: { name: 'el-switch' }
		},
		{
			prop: 'isWorn',
			label: t('设为佩戴'),
			value: false,
			span: 12,
			flex: false,
			component: { name: 'el-switch' }
		},
		{
			prop: 'remark',
			label: t('备注说明'),
			span: 24,
			component: {
				name: 'el-input',
				props: { type: 'textarea', rows: 2, maxlength: 255 }
			}
		}
	],
	async onOpen() {
		await loadBadges();
	},
	plugins: [Plugins.Form.setFocus('badgeId')]
});

onMounted(() => {
	loadBadges();
});
</script>

<style lang="scss" scoped>
.user-badge-info {
	line-height: 1.35;

	&__title {
		display: flex;
		align-items: center;
		font-weight: 500;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.user-cell {
	display: flex;
	flex-direction: column;
	line-height: 1.35;

	&__id {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.progress-cell {
	&__text {
		margin-top: 2px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}
</style>
