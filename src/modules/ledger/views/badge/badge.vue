<template>
	<cl-crud ref="Crud">
		<cl-row>
			<cl-add-btn>
				<cl-svg name="plus" class="mr-[5px]" />
				{{ $t('新增') }}
			</cl-add-btn>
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
				:options="categoryOptions"
				prop="category"
				:width="140"
				:placeholder="$t('徽章分类')"
			/>
			<cl-select
				:options="platformOptions"
				prop="platformScope"
				:width="130"
				:placeholder="$t('适用端')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="120"
				:placeholder="$t('状态')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、编码、规则指标')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<template #column-badgeName="{ scope }">
					<div class="badge-cell">
						<span
							class="badge-cell__dot"
							:style="{
								color: scope.row.iconColor || '#006A42',
								backgroundColor: scope.row.iconBgColor || '#E6F5EE'
							}"
						>
							{{ (scope.row.badgeName || '徽').slice(0, 1) }}
						</span>
						<div class="badge-cell__info">
							<div class="badge-cell__title">
								<span>{{ scope.row.badgeName }}</span>
								<el-tag
									v-if="scope.row.isSystem"
									size="small"
									type="info"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('系统预设') }}
								</el-tag>
							</div>
							<div class="badge-cell__code">{{ scope.row.badgeCode }}</div>
						</div>
					</div>
				</template>

				<template #column-category="{ scope }">
					<el-tag size="small" :type="getCategoryTag(scope.row.category)" effect="light">
						{{ getCategoryLabel(scope.row.category) }}
					</el-tag>
				</template>

				<template #column-tier="{ scope }">
					<el-tag size="small" :type="getTierTag(scope.row.tier)" effect="plain">
						{{ getTierLabel(scope.row.tier) }}
					</el-tag>
				</template>

				<template #column-ruleCode="{ scope }">
					<div class="rule-cell">
						<div class="rule-cell__target">
							{{ $t('目标') }}：{{ formatTarget(scope.row.targetValue) }} {{ scope.row.unit || '' }}
						</div>
						<div class="rule-cell__code">{{ scope.row.ruleCode }}</div>
					</div>
				</template>

				<template #column-platformScope="{ scope }">
					<el-tag size="small" effect="plain">
						{{ getPlatformLabel(scope.row.platformScope) }}
					</el-tag>
				</template>

				<template #column-status="{ scope }">
					<el-switch
						:model-value="scope.row.status === 1"
						@change="val => onToggleStatus(scope.row, Boolean(val))"
					/>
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
	name: 'ledger-badge'
});

import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import { badgeService, type LedgerBadgeItem } from '../../service';

const { t } = useI18n();

const categoryOptions = [
	{ label: t('记账笔数'), value: 'record' },
	{ label: t('连续记账'), value: 'streak' },
	{ label: t('预算储蓄'), value: 'budget' },
	{ label: t('资产账户'), value: 'asset' },
	{ label: t('心愿金库'), value: 'wish' },
	{ label: t('家庭协作'), value: 'family' },
	{ label: t('AI 与全端'), value: 'ai' }
];

const tierOptions = [
	{ label: t('铜牌'), value: 1 },
	{ label: t('银牌'), value: 2 },
	{ label: t('金牌'), value: 3 },
	{ label: t('钻石'), value: 4 }
];

const platformOptions = [
	{ label: t('全平台'), value: 'all' },
	{ label: t('移动端 App'), value: 'app' },
	{ label: t('Web / 桌面端'), value: 'web' }
];

const statusOptions = [
	{ label: t('启用'), value: 1 },
	{ label: t('禁用'), value: 0 }
];

const ruleCodeOptions = [
	{ label: 'RECORD_COUNT（有效记账笔数）', value: 'RECORD_COUNT' },
	{ label: 'DISTINCT_CATEGORY（使用收支分类数）', value: 'DISTINCT_CATEGORY' },
	{ label: 'STREAK_DAYS（最长连续记账天数）', value: 'STREAK_DAYS' },
	{ label: 'BUDGET_PASS_MONTHS（连续预算达标月数）', value: 'BUDGET_PASS_MONTHS' },
	{ label: 'MONTHLY_SAVING_RATE（最高单月储蓄率%）', value: 'MONTHLY_SAVING_RATE' },
	{ label: 'POSITIVE_NET_MONTHS（连续月度正结余月数）', value: 'POSITIVE_NET_MONTHS' },
	{ label: 'ACTIVE_ACCOUNT_COUNT（启用资金账户数）', value: 'ACTIVE_ACCOUNT_COUNT' },
	{ label: 'TRANSFER_COUNT（累计账户互转笔数）', value: 'TRANSFER_COUNT' },
	{ label: 'DISTINCT_ACCOUNT_TYPE（管理账户类型数）', value: 'DISTINCT_ACCOUNT_TYPE' },
	{ label: 'NET_WORTH_AMOUNT（实时净资产总额）', value: 'NET_WORTH_AMOUNT' },
	{ label: 'WISH_DEPOSIT_COUNT（心愿金库存入次数）', value: 'WISH_DEPOSIT_COUNT' },
	{ label: 'WISH_ACHIEVED_COUNT（心愿已圆梦数量）', value: 'WISH_ACHIEVED_COUNT' },
	{ label: 'FAMILY_MEMBER_COUNT（家庭账本正式成员数）', value: 'FAMILY_MEMBER_COUNT' },
	{ label: 'FAMILY_RECORD_COUNT（家庭账本共同记账笔数）', value: 'FAMILY_RECORD_COUNT' },
	{ label: 'FAMILY_ACTIVE_MONTHS（家庭账本连续贡献月数）', value: 'FAMILY_ACTIVE_MONTHS' },
	{ label: 'AI_RECORD_ADOPT_COUNT（AI 识图记账采纳次数）', value: 'AI_RECORD_ADOPT_COUNT' },
	{ label: 'AI_WISH_ADOPT_COUNT（AI 识物心愿采纳次数）', value: 'AI_WISH_ADOPT_COUNT' }
];

function getCategoryLabel(val?: string) {
	return categoryOptions.find(item => item.value === val)?.label || val || '-';
}

function getCategoryTag(val?: string): any {
	const map: Record<string, string> = {
		record: 'success',
		streak: 'warning',
		budget: 'primary',
		asset: 'info',
		wish: 'danger',
		family: 'success',
		ai: 'primary'
	};
	return map[val || ''] || 'info';
}

function getTierLabel(val?: number) {
	return tierOptions.find(item => item.value === val)?.label || '-';
}

function getTierTag(val?: number): any {
	const map: Record<number, string> = {
		1: 'info',
		2: 'primary',
		3: 'warning',
		4: 'danger'
	};
	return map[val || 1] || 'info';
}

function getPlatformLabel(val?: string) {
	return platformOptions.find(item => item.value === val)?.label || val || t('全平台');
}

function formatTarget(val?: number) {
	if (val === undefined || val === null) return '0';
	return Number.isInteger(Number(val)) ? String(Number(val)) : String(val);
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

async function onToggleStatus(row: LedgerBadgeItem, enabled: boolean) {
	if (!row.id) return;
	const nextStatus = enabled ? 1 : 0;
	try {
		await badgeService.update({ id: row.id, status: nextStatus });
		row.status = nextStatus;
		ElMessage.success(enabled ? t('已启用该徽章') : t('已禁用该徽章'));
	} catch (err: any) {
		ElMessage.error(err?.message || t('更新状态失败'));
	}
}

const Crud = useCrud(
	{
		service: badgeService,
		dict: {
			label: {
				add: t('新增'),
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
		{ prop: 'badgeName', label: t('徽章名称 / 编码'), align: 'left', minWidth: 230, fixed: 'left' },
		{ prop: 'category', label: t('分类'), width: 110, sortable: 'custom' },
		{ prop: 'tier', label: t('等级'), width: 90, sortable: 'custom' },
		{ prop: 'description', label: t('获取规则说明'), align: 'left', minWidth: 230, showOverflowTooltip: true },
		{ prop: 'ruleCode', label: t('判定指标与目标'), align: 'left', minWidth: 200 },
		{ prop: 'platformScope', label: t('适用端'), width: 115 },
		{ prop: 'rewardText', label: t('解锁权益'), align: 'left', minWidth: 180, showOverflowTooltip: true },
		{ prop: 'sortOrder', label: t('排序'), width: 80, sortable: 'custom' },
		{ prop: 'status', label: t('启用'), width: 85, sortable: 'custom' },
		{ prop: 'updatedAt', label: t('更新时间'), minWidth: 155, sortable: 'custom' },
		{ type: 'op', width: 150 }
	]
});

const Upsert = useUpsert({
	dialog: {
		width: '680px',
		draggable: true
	},
	props: {
		labelWidth: '105px'
	},
	items: [
		{
			prop: 'badgeName',
			label: t('徽章名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: { maxlength: 64, placeholder: '如：百日自律' }
			}
		},
		{
			prop: 'badgeCode',
			label: t('徽章编码'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: { maxlength: 64, placeholder: 'streak_100' }
			}
		},
		{
			prop: 'category',
			label: t('徽章分类'),
			value: 'record',
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: categoryOptions,
				props: { class: 'w-full' }
			}
		},
		{
			prop: 'tier',
			label: t('徽章等级'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: tierOptions,
				props: { class: 'w-full' }
			}
		},
		{
			prop: 'ruleCode',
			label: t('规则指标'),
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				options: ruleCodeOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true,
					placeholder: t('规则指标'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'targetValue',
			label: t('目标阈值'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					precision: 2,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'unit',
			label: t('阈值单位'),
			value: '次',
			span: 12,
			component: {
				name: 'el-input',
				props: { maxlength: 16 }
			}
		},
		{
			prop: 'description',
			label: t('获取规则说明'),
			span: 24,
			component: {
				name: 'el-input',
				props: { maxlength: 255 }
			}
		},
		{
			prop: 'rewardText',
			label: t('解锁权益'),
			span: 24,
			component: {
				name: 'el-input',
				props: { maxlength: 128 }
			}
		},
		{
			prop: 'platformScope',
			label: t('适用端'),
			value: 'all',
			span: 12,
			component: {
				name: 'el-select',
				options: platformOptions,
				props: { class: 'w-full' }
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序序号'),
			value: 100,
			span: 12,
			component: {
				name: 'el-input-number',
				props: { min: 0, max: 99999, 'controls-position': 'right', class: 'w-full' }
			}
		},
		{
			prop: 'icon',
			label: t('图标标识'),
			span: 12,
			component: {
				name: 'el-input',
				props: { maxlength: 128 }
			}
		},
		{
			prop: 'status',
			label: t('是否启用'),
			value: 1,
			span: 12,
			component: {
				name: 'el-radio-group',
				options: statusOptions
			}
		},
		{
			prop: 'iconColor',
			label: t('图标主色'),
			value: '#006A42',
			span: 12,
			component: { name: 'el-color-picker' }
		},
		{
			prop: 'iconBgColor',
			label: t('图标背景色'),
			value: '#E6F5EE',
			span: 12,
			component: { name: 'el-color-picker' }
		},
		{
			prop: 'remark',
			label: t('备注'),
			span: 24,
			component: {
				name: 'el-input',
				props: { type: 'textarea', rows: 2, maxlength: 255 }
			}
		}
	],
	plugins: [Plugins.Form.setFocus('badgeName')]
});
</script>

<style lang="scss" scoped>
.badge-cell {
	display: flex;
	align-items: center;
	gap: 10px;

	&__dot {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-weight: 600;
		font-size: 14px;
		flex-shrink: 0;
	}

	&__info {
		min-width: 0;
		line-height: 1.35;
	}

	&__title {
		display: flex;
		align-items: center;
		font-weight: 500;
	}

	&__code {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.rule-cell {
	line-height: 1.35;

	&__target {
		font-size: 13px;
		font-weight: 500;
	}

	&__code {
		font-size: 11px;
		color: var(--el-text-color-secondary);
		font-family: monospace;
	}
}
</style>
