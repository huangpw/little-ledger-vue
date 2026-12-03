<template>
	<cl-crud ref="Crud">
		<!-- 状态页签：全部 / 想要 / 对比中 / 进行中 / 已存满 / 已圆梦 / 已取消 -->
		<div class="wish-tabs-bar">
			<el-tabs v-model="activeStatusTab" class="wish-tabs" @tab-change="onTabChange">
				<el-tab-pane name="all">
					<template #label>
						<span>{{ $t('全部') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.totalCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="1">
					<template #label>
						<span>{{ $t('想要') }}</span>
						<el-tag size="small" type="primary" effect="plain" class="ml-[6px]">
							{{ summary.wantCount ?? summary.needCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="2">
					<template #label>
						<span>{{ $t('对比中') }}</span>
						<el-tag size="small" type="warning" effect="plain" class="ml-[6px]">
							{{ summary.comparingCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="3">
					<template #label>
						<span>{{ $t('进行中') }}</span>
						<el-tag size="small" type="primary" effect="light" class="ml-[6px]">
							{{ summary.inProgressCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="4">
					<template #label>
						<span>{{ $t('已存满') }}</span>
						<el-tag size="small" type="success" effect="light" class="ml-[6px]">
							{{ summary.fullCount ?? summary.savedFullCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="5">
					<template #label>
						<span>{{ $t('已圆梦') }}</span>
						<el-tag size="small" type="success" effect="plain" class="ml-[6px]">
							{{ summary.achievedCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="6">
					<template #label>
						<span>{{ $t('已取消') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.cancelledCount }}
						</el-tag>
					</template>
				</el-tab-pane>
			</el-tabs>

			<div class="wish-summary">
				<el-tag type="success" effect="light" class="mr-[6px]">
					{{ $t('已存') }} ¥{{ formatMoney(summary.totalSavedAmount) }}
				</el-tag>
				<el-tag type="primary" effect="light">
					{{ $t('目标') }} ¥{{ formatMoney(summary.totalTargetAmount) }}
				</el-tag>
			</div>
		</div>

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
				prop="categoryCode"
				:width="120"
				:placeholder="$t('心愿分类')"
			/>
			<cl-select
				:options="priorityOptions"
				prop="priority"
				:width="115"
				:placeholder="$t('优先级')"
			/>
			<cl-select
				:options="planModeOptions"
				prop="planMode"
				:width="115"
				:placeholder="$t('储蓄模式')"
			/>
			<cl-search-key :placeholder="$t('搜索心愿名称、宣言')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 心愿商品（封面 + 名称 + 置顶标记 + 链接） -->
				<template #column-wishName="{ scope }">
					<div class="wish-item">
						<el-image
							v-if="scope.row.coverUrl"
							:src="scope.row.coverUrl"
							:preview-src-list="[scope.row.coverUrl]"
							preview-teleported
							fit="cover"
							class="wish-item__cover"
						/>
						<div v-else class="wish-item__placeholder">
							{{ scope.row.wishName?.slice(0, 1) || '愿' }}
						</div>

						<div class="wish-item__body">
							<div class="wish-item__title">
								<span>{{ scope.row.wishName }}</span>
								<el-tag
									v-if="scope.row.isPinnedHome"
									size="small"
									type="warning"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('置顶') }}
								</el-tag>
							</div>
							<div class="wish-item__sub">
								<a
									v-if="scope.row.productUrl"
									:href="scope.row.productUrl"
									target="_blank"
									rel="noopener noreferrer"
									class="wish-item__link"
								>
									{{ $t('商品链接') }}
								</a>
								<span v-if="scope.row.declaration" class="wish-item__decl">
									{{ scope.row.declaration }}
								</span>
							</div>
						</div>
					</div>
				</template>

				<!-- 分类 -->
				<template #column-categoryCode="{ scope }">
					<el-tag size="small" type="info" effect="plain">
						{{ getCategoryLabel(scope.row.categoryCode) }}
					</el-tag>
				</template>

				<!-- 储蓄进度 -->
				<template #column-progress="{ scope }">
					<div class="wish-progress">
						<div class="wish-progress__nums">
							<span class="wish-progress__saved">
								{{ scope.row.currencyCode || 'CNY' }}
								{{ formatMoney(scope.row.savedAmount) }}
							</span>
							<span class="wish-progress__target">
								/ {{ formatMoney(scope.row.targetAmount) }}
							</span>
						</div>
						<el-progress
							:percentage="calcProgress(scope.row.savedAmount, scope.row.targetAmount)"
							:stroke-width="6"
							:status="
								calcProgress(scope.row.savedAmount, scope.row.targetAmount) >= 100
									? 'success'
									: undefined
							"
						/>
					</div>
				</template>

				<!-- 储蓄计划 -->
				<template #column-planInfo="{ scope }">
					<div class="wish-plan">
						<el-tag size="small" effect="plain" type="primary">
							{{ getPlanModeLabel(scope.row.planMode) }}
						</el-tag>
						<div class="wish-plan__detail">
							<span
								v-if="
									scope.row.planMode === 'target_date' && scope.row.targetDate
								"
							>
								{{ scope.row.targetDate }}
							</span>
							<span v-else-if="scope.row.monthlySaveAmount != null">
								¥{{ formatMoney(scope.row.monthlySaveAmount) }}/{{ $t('月') }}
							</span>
							<span v-else>-</span>
						</div>
					</div>
				</template>

				<!-- 更新时间 -->
				<template #column-updatedAt="{ scope }">
					<span>{{ formatDateTime(scope.row.updatedAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<!-- 心愿封面上传 -->
			<template #slot-coverUrl="{ scope }">
				<div class="cover-field">
					<cl-upload
						:model-value="scope.coverUrl || ''"
						:size="72"
						:text="$t('上传封面')"
						deletable
						@update:model-value="val => onCoverUploadChange(val, scope)"
					/>
					<el-input
						v-model="scope.coverUrl"
						clearable
						maxlength="500"
						class="flex-1"
						:placeholder="$t('可上传心愿封面图或粘贴图片链接')"
					/>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-wish'
});

import { onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import {
	wishService,
	type LedgerWishItem,
	type LedgerWishSummary
} from '../../service';

const { t } = useI18n();

const activeStatusTab = ref<string>('all');
const summary = ref<LedgerWishSummary>({
	totalCount: 0,
	needCount: 0,
	comparingCount: 0,
	inProgressCount: 0,
	fullCount: 0,
	achievedCount: 0,
	cancelledCount: 0,
	totalTargetAmount: 0,
	totalSavedAmount: 0
});

const categoryOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishCategory);
const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishStatus
});
const priorityOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishPriorityLevel, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishPriorityLevel
});
const sourceTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishSourceType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishSourceType
});
const planModeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishPlanMode, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishPlanMode
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.wishCategory,
		LEDGER_DICT_KEYS.wishStatus,
		LEDGER_DICT_KEYS.wishPriorityLevel,
		LEDGER_DICT_KEYS.wishSourceType,
		LEDGER_DICT_KEYS.wishPlanMode,
		LEDGER_DICT_KEYS.currencyCode
	]);
}

function getCategoryLabel(code?: string) {
	if (!code) return '-';
	const found = categoryOptions.value.find(item => item.value === code);
	if (found) return found.label;
	const legacyMap: Record<string, string> = {
		digital: '数码3C',
		life: '品质生活',
		home: '居家改善',
		travel: '户外旅行',
		study: '知识资产',
		desk: '桌面好物'
	};
	return legacyMap[code] || code;
}

function getPlanModeLabel(mode?: string) {
	const found = planModeOptions.value.find(item => item.value === mode);
	if (found) return found.label;
	return mode === 'target_date' ? t('目标日期') : t('按月定存');
}

function formatMoney(value?: number | null) {
	const num = Number(value ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}

function calcProgress(saved?: number | null, target?: number | null) {
	const s = Number(saved ?? 0);
	const tgt = Number(target ?? 0);
	if (!tgt || tgt <= 0) return 0;
	return Math.min(100, Math.max(0, Math.round((s / tgt) * 100)));
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

function onCoverUploadChange(value: string | string[], scope: LedgerWishItem) {
	scope.coverUrl = Array.isArray(value) ? value[0] || '' : value || '';
}

function currentTabStatus(): number | undefined {
	return activeStatusTab.value === 'all' ? undefined : Number(activeStatusTab.value);
}

function onTabChange() {
	Crud.value?.refresh({
		page: 1,
		status: currentTabStatus()
	});
}

// cl-crud
const Crud = useCrud(
	{
		service: wishService,
		dict: {
			label: {
				add: t('新增'),
				update: t('编辑')
			}
		},
		onRefresh(params, { next }) {
			const merged = {
				...params,
				status: currentTabStatus()
			};
			wishService.summary(merged).then(res => {
				if (res) summary.value = res;
			});
			return next(merged);
		}
	},
	app => {
		app.refresh();
	}
);

// cl-table
const Table = useTable({
	columns: [
		{
			type: 'selection',
			width: 55
		},
		{
			prop: 'wishName',
			label: t('心愿商品'),
			align: 'left',
			minWidth: 250,
			fixed: 'left'
		},
		{
			prop: 'categoryCode',
			label: t('分类'),
			width: 105
		},
		{
			prop: 'priority',
			label: t('优先级'),
			width: 100,
			dict: priorityOptions,
			sortable: 'custom'
		},
		{
			prop: 'progress',
			label: t('储蓄进度'),
			minWidth: 195
		},
		{
			prop: 'planInfo',
			label: t('储蓄计划'),
			minWidth: 135
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 95,
			dict: statusOptions,
			sortable: 'custom'
		},
		{
			prop: 'isPinnedHome',
			label: t('首页置顶'),
			width: 95,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'autoTransferSurplus',
			label: t('结余自动转入'),
			width: 115,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序'),
			width: 80,
			sortable: 'custom'
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			width: 85
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 160
		}
	]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '860px',
		draggable: true
	},
	props: {
		labelWidth: '115px'
	},
	items: [
		{
			prop: 'coverUrl',
			label: t('心愿封面'),
			span: 24,
			component: {
				name: 'slot-coverUrl'
			}
		},
		{
			prop: 'wishName',
			label: t('心愿名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					showWordLimit: true,
					placeholder: t('如：富士微单相机 X100V')
				}
			}
		},
		{
			prop: 'status',
			label: t('心愿状态'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: statusOptions,
				props: {
					placeholder: t('请选择心愿状态')
				}
			}
		},
		{
			prop: 'categoryCode',
			label: t('心愿分类'),
			value: 'digital_3c',
			span: 12,
			component: {
				name: 'el-select',
				options: categoryOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true,
					placeholder: t('请选择心愿分类')
				}
			}
		},
		{
			prop: 'priority',
			label: t('优先级'),
			value: 2,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: priorityOptions
			}
		},
		{
			prop: 'targetAmount',
			label: t('目标总金额'),
			span: 12,
			required: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0.01,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('请输入目标总金额'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'currencyCode',
			label: t('币种'),
			value: 'CNY',
			span: 12,
			component: {
				name: 'el-select',
				options: currencyOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true
				}
			}
		},
		{
			prop: 'initialAmount',
			label: t('初始启动资金'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'savedAmount',
			label: t('当前已存金额'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'planMode',
			label: t('储蓄测算模式'),
			value: 'monthly',
			span: 12,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: planModeOptions
			}
		},
		{
			prop: 'monthlySaveAmount',
			label: t('每月计划存入'),
			span: 12,
			hidden: ({ scope }) => scope.planMode === 'target_date',
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('选填，如 1650.00'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'targetDate',
			label: t('目标达成日期'),
			span: 12,
			hidden: ({ scope }) => scope.planMode !== 'target_date',
			component: {
				name: 'el-date-picker',
				props: {
					type: 'date',
					valueFormat: 'YYYY-MM-DD',
					placeholder: t('请选择目标达成日期'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'sourceType',
			label: t('添加来源'),
			value: 'manual',
			span: 12,
			component: {
				name: 'el-select',
				options: sourceTypeOptions
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序号'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					max: 999999,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'isPinnedHome',
			label: t('首页看板置顶'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'autoTransferSurplus',
			label: t('结余自动转入'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'productUrl',
			label: t('商品链接'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 500,
					clearable: true,
					placeholder: t('选填，支持商品购买链接')
				}
			}
		},
		{
			prop: 'declaration',
			label: t('心愿达成宣言'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 300,
					showWordLimit: true,
					placeholder: t('写下你的心愿宣言或备忘录')
				}
			}
		}
	],

	async onOpen() {
		await loadDictOptions();
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			const tabStatus = currentTabStatus();
			form.status = tabStatus ?? 1;
		}
	},

	onSubmit(data, { next }) {
		const payload: LedgerWishItem = {
			ledgerId: data.ledgerId ?? 0,
			wishName: data.wishName?.trim(),
			productUrl: data.productUrl?.trim() ?? '',
			coverUrl: data.coverUrl?.trim() ?? '',
			sourceType: data.sourceType || 'manual',
			categoryCode: data.categoryCode || 'digital_3c',
			priority: data.priority ?? 2,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			targetAmount: data.targetAmount,
			initialAmount: data.initialAmount ?? 0,
			savedAmount: data.savedAmount ?? data.initialAmount ?? 0,
			planMode: data.planMode || 'monthly',
			monthlySaveAmount:
				data.planMode === 'target_date' ? null : (data.monthlySaveAmount ?? null),
			targetDate: data.planMode === 'target_date' ? data.targetDate || null : null,
			autoTransferSurplus: Boolean(data.autoTransferSurplus),
			isPinnedHome: Boolean(data.isPinnedHome),
			declaration: data.declaration?.trim() ?? '',
			status: data.status ?? 1,
			sortOrder: data.sortOrder ?? 0
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('wishName')]
});

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss" scoped>
.wish-tabs-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.wish-tabs {
	flex: 1;
	min-width: 0;

	:deep(.el-tabs__header) {
		margin-bottom: 0;
	}

	:deep(.el-tabs__nav-wrap::after) {
		display: none;
	}
}

.wish-summary {
	display: inline-flex;
	align-items: center;
	flex-shrink: 0;
	padding-bottom: 6px;
}

.wish-item {
	display: flex;
	align-items: center;
	gap: 10px;

	&__cover {
		width: 40px;
		height: 40px;
		border-radius: 8px;
		flex-shrink: 0;
		cursor: pointer;
	}

	&__placeholder {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 8px;
		flex-shrink: 0;
		font-weight: 600;
		color: #006a42;
		background-color: #ecfdf5;
	}

	&__body {
		min-width: 0;
		flex: 1;
		line-height: 1.4;
	}

	&__title {
		display: flex;
		align-items: center;
		font-weight: 600;
	}

	&__sub {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 2px;
	}

	&__link {
		color: var(--el-color-primary);
		flex-shrink: 0;
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	&__decl {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.wish-progress {
	display: flex;
	flex-direction: column;
	gap: 4px;

	&__nums {
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	&__saved {
		font-weight: 600;
		color: var(--el-color-success);
	}

	&__target {
		color: var(--el-text-color-secondary);
	}
}

.wish-plan {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 3px;

	&__detail {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		font-variant-numeric: tabular-nums;
	}
}

.cover-field {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
}
</style>
