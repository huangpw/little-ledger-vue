<template>
	<cl-crud ref="Crud">
		<!-- 状态页签：全部 / 想要 / 对比中 / 进行中 / 已存满 / 已圆梦 / 已取消 -->
		<div class="vault-tabs-bar">
			<el-tabs v-model="activeStatusTab" class="vault-tabs" @tab-change="onTabChange">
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

			<div class="vault-summary">
				<el-tag type="success" effect="light" class="mr-[6px]">
					{{ $t('累计存入') }} ¥{{ formatMoney(summary.totalDepositAmount) }}
				</el-tag>
				<el-tag type="warning" effect="light">
					{{ $t('累计转出') }} ¥{{ formatMoney(summary.totalWithdrawAmount) }}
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

			<el-date-picker
				v-model="dateRange"
				type="daterange"
				value-format="YYYY-MM-DD"
				:start-placeholder="$t('开始日期')"
				:end-placeholder="$t('结束日期')"
				class="mr-[8px]"
				style="width: 220px; flex: 0 0 220px"
				clearable
				@change="onDateRangeChange"
			/>
			<cl-select
				:options="wishFilterOptions"
				prop="wishId"
				:width="160"
				:placeholder="$t('关联心愿')"
			/>
			<cl-select
				:options="directionOptions"
				prop="direction"
				:width="160"
				:placeholder="$t('流向')"
			/>
			<cl-select
				:options="sourceTypeOptions"
				prop="sourceType"
				:width="160"
				:placeholder="$t('资金来源')"
			/>
			<cl-search-key :placeholder="$t('搜索心愿名称、便签')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag v-if="scope.row.ledgerShortName" size="small" type="success" effect="plain">
						{{ scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 关联心愿商品 -->
				<template #column-wishName="{ scope }">
					<div class="vault-wish">
						<el-image
							v-if="scope.row.wishCoverUrl"
							:src="scope.row.wishCoverUrl"
							fit="cover"
							class="vault-wish__cover"
						/>
						<div v-else class="vault-wish__placeholder">
							{{ scope.row.wishName?.slice(0, 1) || '愿' }}
						</div>
						<div class="vault-wish__body">
							<div class="vault-wish__title">
								<span>{{ scope.row.wishName || `#${scope.row.wishId}` }}</span>
								<el-tag
									v-if="scope.row.wishStatus"
									size="small"
									:type="getWishStatusTagType(scope.row.wishStatus)"
									effect="plain"
									class="ml-[6px]"
								>
									{{ getWishStatusLabel(scope.row.wishStatus) }}
								</el-tag>
							</div>
						</div>
					</div>
				</template>

				<!-- 金额 -->
				<template #column-amount="{ scope }">
					<span
						class="vault-amount"
						:class="scope.row.direction === 2 ? 'is-withdraw' : 'is-deposit'"
					>
						{{ scope.row.direction === 2 ? '-' : '+'
						}}{{ scope.row.currencyCode || 'CNY' }} {{ formatMoney(scope.row.amount) }}
					</span>
				</template>

				<!-- 账户流向 -->
				<template #column-accounts="{ scope }">
					<div
						v-if="scope.row.fromAccountId || scope.row.toAccountId"
						class="vault-accounts"
					>
						<span v-if="scope.row.fromAccountId" class="vault-account">
							<span
								class="vault-account__dot"
								:style="{
									backgroundColor: scope.row.fromAccountThemeColor || '#006A42'
								}"
							/>
							<span>{{
								scope.row.fromAccountName || `#${scope.row.fromAccountId}`
							}}</span>
						</span>
						<span v-else class="vault-account--muted">-</span>
						<span class="vault-accounts__arrow">→</span>
						<span v-if="scope.row.toAccountId" class="vault-account">
							<span
								class="vault-account__dot"
								:style="{
									backgroundColor: scope.row.toAccountThemeColor || '#1677FF'
								}"
							/>
							<span>{{
								scope.row.toAccountName || `#${scope.row.toAccountId}`
							}}</span>
						</span>
						<span v-else class="vault-account--muted">-</span>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 已存快照 -->
				<template #column-savedAmountAfter="{ scope }">
					<span v-if="scope.row.savedAmountAfter != null" class="tabular-nums">
						{{ scope.row.currencyCode || 'CNY' }}
						{{ formatMoney(scope.row.savedAmountAfter) }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 发生时间 -->
				<template #column-bizTime="{ scope }">
					<span>{{ formatDateTime(scope.row.bizTime) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert" />
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-wish-vault'
});

import { computed, onMounted, ref } from 'vue';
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
	accountService,
	wishService,
	wishVaultService,
	type LedgerAccountItem,
	type LedgerWishItem,
	type LedgerWishVaultItem,
	type LedgerWishVaultSummary
} from '../../service';

const { t } = useI18n();

const activeStatusTab = ref<string>('all');
const dateRange = ref<[string, string]>();
const summary = ref<LedgerWishVaultSummary>({
	totalCount: 0,
	needCount: 0,
	comparingCount: 0,
	inProgressCount: 0,
	fullCount: 0,
	achievedCount: 0,
	cancelledCount: 0,
	totalDepositAmount: 0,
	totalWithdrawAmount: 0
});

const wishStatusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishStatus
});
const directionOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishVaultDirection, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishVaultDirection
});
const sourceTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishVaultSourceType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishVaultSourceType
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

const wishList = ref<LedgerWishItem[]>([]);
const wishFilterOptions = computed(() =>
	wishList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: `[#${item.id}] ${item.wishName || ''}`,
			value: item.id!
		}))
);

const accountList = ref<LedgerAccountItem[]>([]);
const accountOptions = computed(() =>
	accountList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: `${item.accountName} (${item.currencyCode || 'CNY'} ${formatMoney(item.currentBalance)})`,
			value: item.id!
		}))
);

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.wishStatus,
		LEDGER_DICT_KEYS.wishVaultDirection,
		LEDGER_DICT_KEYS.wishVaultSourceType,
		LEDGER_DICT_KEYS.currencyCode
	]);
}

async function loadOptions() {
	const [wishes, accounts] = await Promise.all([
		wishService.list(),
		accountService.list({ status: 1 })
	]);
	wishList.value = wishes || [];
	accountList.value = accounts || [];
}

function getWishStatusLabel(status?: number) {
	const found = wishStatusOptions.value.find(item => item.value === status);
	if (found) return found.label;
	const fallback: Record<number, string> = {
		1: '想要',
		2: '对比中',
		3: '进行中',
		4: '已存满',
		5: '已圆梦',
		6: '已取消'
	};
	return fallback[status || 1] || '-';
}

function getWishStatusTagType(status?: number): any {
	return (
		LEDGER_TAG_TYPE_MAPS.wishStatus[
			String(status) as keyof typeof LEDGER_TAG_TYPE_MAPS.wishStatus
		] || 'info'
	);
}

function formatMoney(value?: number | null) {
	const num = Number(value ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

function currentTabWishStatus(): number | undefined {
	return activeStatusTab.value === 'all' ? undefined : Number(activeStatusTab.value);
}

function onTabChange() {
	Crud.value?.refresh({
		page: 1,
		wishStatus: currentTabWishStatus()
	});
}

function onDateRangeChange(val: [string, string] | null) {
	Crud.value?.refresh({
		page: 1,
		startDate: val?.[0] || undefined,
		endDate: val?.[1] || undefined
	});
}

// cl-crud
const Crud = useCrud(
	{
		service: wishVaultService,
		dict: {
			label: {
				add: t('新增'),
				update: t('编辑')
			}
		},
		onRefresh(params, { next }) {
			const merged = {
				...params,
				wishStatus: currentTabWishStatus()
			};
			wishVaultService.summary(merged).then(res => {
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
			width: 55,
			fixed: 'left'
		},
		{
			type: 'index',
			label: t('序号'),
			width: 60,
			align: 'center',
			fixed: 'left'
		},
		{
			prop: 'wishName',
			label: t('关联心愿'),
			align: 'left',
			minWidth: 220,
			fixed: 'left'
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'direction',
			label: t('流向'),
			width: 100,
			dict: directionOptions,
			sortable: 'custom'
		},
		{
			prop: 'amount',
			label: t('金额'),
			align: 'right',
			minWidth: 135,
			sortable: 'custom'
		},
		{
			prop: 'accounts',
			label: t('支出 → 存入账户'),
			align: 'left',
			minWidth: 210
		},
		{
			prop: 'savedAmountAfter',
			label: t('操作后已存'),
			align: 'right',
			minWidth: 130
		},
		{
			prop: 'sourceType',
			label: t('资金来源'),
			width: 130,
			dict: sourceTypeOptions
		},
		{
			prop: 'enableWeeklyPlan',
			label: t('每周定存'),
			width: 95,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'bizTime',
			label: t('发生时间'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			prop: 'note',
			label: t('便签'),
			minWidth: 180,
			showOverflowTooltip: true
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
		width: '50%',
		draggable: true
	},
	props: {
		labelWidth: '105px'
	},
	items: [
		{
			prop: 'wishId',
			label: t('关联心愿'),
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				options: wishFilterOptions,
				props: {
					filterable: true,
					placeholder: t('请选择关联心愿商品')
				}
			}
		},
		{
			prop: 'direction',
			label: t('资金流向'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: directionOptions
			}
		},
		{
			prop: 'amount',
			label: t('操作金额'),
			span: 12,
			required: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0.01,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('请输入正数金额'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'fromAccountId',
			label: t('支出账户'),
			span: 12,
			component: {
				name: 'el-select',
				options: accountOptions,
				props: {
					filterable: true,
					clearable: true,
					placeholder: t('选填，存入时为扣款账户')
				}
			}
		},
		{
			prop: 'toAccountId',
			label: t('存入/接收账户'),
			span: 12,
			component: {
				name: 'el-select',
				options: accountOptions,
				props: {
					filterable: true,
					clearable: true,
					placeholder: t('选填，存入时为目标心愿专户')
				}
			}
		},
		{
			prop: 'sourceType',
			label: t('资金来源'),
			value: 'manual',
			span: 12,
			component: {
				name: 'el-select',
				options: sourceTypeOptions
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
			prop: 'bizTime',
			label: t('业务时间'),
			span: 12,
			required: true,
			component: {
				name: 'el-date-picker',
				props: {
					type: 'datetime',
					format: 'YYYY-MM-DD HH:mm:ss',
					valueFormat: 'YYYY-MM-DDTHH:mm:ssZ',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'enableWeeklyPlan',
			label: t('每周定存计划'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'note',
			label: t('心愿存入便签'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 255,
					showWordLimit: true,
					placeholder: t('如：本周省下的咖啡基金，距离微单又近一步')
				}
			}
		}
	],

	async onOpen() {
		await Promise.all([loadDictOptions(), loadOptions()]);
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form && !form.bizTime) {
			form.bizTime = dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
		}
	},

	async onOpened(data) {
		if (data?.bizTime) {
			data.bizTime = dayjs(data.bizTime).format('YYYY-MM-DDTHH:mm:ssZ');
		}
	},

	onSubmit(data, { next }) {
		const bizTime = data.bizTime
			? dayjs(data.bizTime).format('YYYY-MM-DDTHH:mm:ssZ')
			: dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
		const bizDate = dayjs(bizTime).format('YYYY-MM-DD');

		const payload: LedgerWishVaultItem = {
			wishId: data.wishId,
			direction: data.direction ?? 1,
			amount: data.amount,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			fromAccountId: data.fromAccountId || null,
			toAccountId: data.toAccountId || null,
			sourceType: data.sourceType || 'manual',
			enableWeeklyPlan: Boolean(data.enableWeeklyPlan),
			bizTime,
			bizDate,
			note: data.note?.trim() ?? ''
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('amount')]
});

onMounted(() => {
	loadDictOptions();
	loadOptions();
});
</script>

<style lang="scss" scoped>
.vault-tabs-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.vault-tabs {
	flex: 1;
	min-width: 0;

	:deep(.el-tabs__header) {
		margin-bottom: 0;
	}

	:deep(.el-tabs__nav-wrap::after) {
		display: none;
	}
}

.vault-summary {
	display: inline-flex;
	align-items: center;
	flex-shrink: 0;
	padding-bottom: 6px;
}

.vault-wish {
	display: flex;
	align-items: center;
	gap: 8px;

	&__cover {
		width: 30px;
		height: 30px;
		border-radius: 6px;
		flex-shrink: 0;
	}

	&__placeholder {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
		border-radius: 6px;
		flex-shrink: 0;
		font-size: 13px;
		font-weight: 600;
		color: #006a42;
		background-color: #ecfdf5;
	}

	&__body {
		min-width: 0;
		flex: 1;
	}

	&__title {
		display: flex;
		align-items: center;
		font-weight: 500;
	}
}

.vault-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;

	&.is-deposit {
		color: var(--el-color-success);
	}

	&.is-withdraw {
		color: var(--el-color-warning);
	}
}

.vault-accounts {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	flex-wrap: wrap;

	&__arrow {
		color: var(--el-text-color-secondary);
		font-weight: 600;
	}
}

.vault-account {
	display: inline-flex;
	align-items: center;
	gap: 5px;

	&--muted {
		color: var(--el-text-color-secondary);
	}

	&__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}
}
</style>
