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

			<!-- 当前筛选汇总 -->
			<div class="transfer-summary ml-[12px]">
				<el-tag type="primary" effect="light" class="mr-[6px]">
					{{ $t('转账总额') }} ¥{{ formatMoney(summary.totalAmount) }}
				</el-tag>
				<el-tag
					v-if="Number(summary.totalFee || 0) > 0"
					type="warning"
					effect="light"
					class="mr-[6px]"
				>
					{{ $t('手续费') }} ¥{{ formatMoney(summary.totalFee) }}
				</el-tag>
				<el-tag type="info" effect="plain">
					{{ $t('共') }} {{ summary.count }} {{ $t('笔') }}
				</el-tag>
			</div>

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
				:options="transferTypeOptions"
				prop="transferType"
				:width="160"
				:placeholder="$t('转账类型')"
			/>
			<cl-select
				:options="accountFilterOptions"
				prop="accountId"
				:width="160"
				:placeholder="$t('关联账户')"
			/>
			<cl-select
				:options="sourceTypeOptions"
				prop="sourceType"
				:width="160"
				:placeholder="$t('录入来源')"
			/>
			<cl-search-key :placeholder="$t('搜索备注')" />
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

				<!-- 转出 -> 转入账户 -->
				<template #column-accounts="{ scope }">
					<div class="transfer-accounts">
						<span v-if="scope.row.fromAccountId" class="transfer-account">
							<span
								class="transfer-account__dot"
								:style="{
									backgroundColor: scope.row.fromAccountThemeColor || '#006A42'
								}"
							/>
							<span>{{
								scope.row.fromAccountName || `#${scope.row.fromAccountId}`
							}}</span>
						</span>
						<span v-else class="transfer-account transfer-account--external">
							{{ $t('外部转入') }}
						</span>

						<span class="transfer-accounts__arrow">→</span>

						<span v-if="scope.row.toAccountId" class="transfer-account">
							<span
								class="transfer-account__dot"
								:style="{
									backgroundColor: scope.row.toAccountThemeColor || '#1677FF'
								}"
							/>
							<span>{{
								scope.row.toAccountName || `#${scope.row.toAccountId}`
							}}</span>
						</span>
						<span v-else class="transfer-account transfer-account--external">
							{{ $t('外部转出') }}
						</span>
					</div>
				</template>

				<!-- 转账金额 -->
				<template #column-amount="{ scope }">
					<span class="transfer-amount">
						{{ scope.row.currencyCode || 'CNY' }} {{ formatMoney(scope.row.amount) }}
					</span>
				</template>

				<!-- 手续费 -->
				<template #column-feeAmount="{ scope }">
					<span
						v-if="Number(scope.row.feeAmount || 0) > 0"
						class="transfer-fee"
					>
						{{ scope.row.currencyCode || 'CNY' }}
						{{ formatMoney(scope.row.feeAmount) }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 余额快照 -->
				<template #column-balanceSnapshot="{ scope }">
					<div
						v-if="
							scope.row.fromBalanceAfter != null || scope.row.toBalanceAfter != null
						"
						class="transfer-snapshot"
					>
						<div v-if="scope.row.fromBalanceAfter != null">
							{{ $t('转出后') }}: {{ formatMoney(scope.row.fromBalanceAfter) }}
						</div>
						<div v-if="scope.row.toBalanceAfter != null">
							{{ $t('转入后') }}: {{ formatMoney(scope.row.toBalanceAfter) }}
						</div>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 转账时间 -->
				<template #column-transferTime="{ scope }">
					<span>{{ formatTime(scope.row.transferTime) }}</span>
				</template>

				<!-- 凭证附件 -->
				<template #column-attachmentUrls="{ scope }">
					<div
						v-if="scope.row.attachmentUrls?.length"
						class="transfer-attachments"
					>
						<el-image
							v-for="(url, idx) in scope.row.attachmentUrls.slice(0, 3)"
							:key="url + idx"
							:src="url"
							:preview-src-list="scope.row.attachmentUrls"
							:initial-index="idx"
							preview-teleported
							hide-on-click-modal
							fit="cover"
							class="transfer-attachments__img"
						/>
						<span
							v-if="scope.row.attachmentUrls.length > 3"
							class="transfer-attachments__more"
						>
							+{{ scope.row.attachmentUrls.length - 3 }}
						</span>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<!-- 转出账户 -->
			<template #slot-fromAccountId="{ scope }">
				<el-select
					v-model="scope.fromAccountId"
					filterable
					class="w-full"
					:placeholder="$t('请选择转出账户')"
					@change="val => onFromAccountChange(val, scope)"
				>
					<el-option
						v-for="item in accountList"
						:key="item.id"
						:label="formatAccountOption(item)"
						:value="item.id!"
						:disabled="item.id === scope.toAccountId"
					/>
				</el-select>
			</template>

			<!-- 转入账户 -->
			<template #slot-toAccountId="{ scope }">
				<el-select
					v-model="scope.toAccountId"
					filterable
					class="w-full"
					:placeholder="$t('请选择转入账户')"
					@change="val => onToAccountChange(val, scope)"
				>
					<el-option
						v-for="item in getToAccountOptions(scope.fromAccountId)"
						:key="item.id"
						:label="formatAccountOption(item)"
						:value="item.id!"
						:disabled="item.id === scope.fromAccountId"
					/>
				</el-select>
			</template>

			<!-- 凭证附件 -->
			<template #slot-attachmentUrls="{ scope }">
				<cl-upload
					v-model="scope.attachmentUrls"
					multiple
					:limit="9"
					:size="72"
					:text="$t('上传凭证')"
				/>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-transfer'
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
	transferService,
	type LedgerAccountItem,
	type LedgerTransferItem,
	type LedgerTransferSummary
} from '../../service';

const { t } = useI18n();

const IN_ONLY_TYPES = new Set(['transfer_in', 'borrow_in']);
const OUT_ONLY_TYPES = new Set(['transfer_out', 'lend_out']);

const transferTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.transferType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.transferType
});
const rawSourceOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.recordSourceType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.recordSourceType
});
const sourceTypeOptions = computed(() =>
	rawSourceOptions.value.filter(item => item.value !== 'recurring')
);
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

const dateRange = ref<[string, string]>();
const summary = ref<LedgerTransferSummary>({
	totalAmount: 0,
	totalFee: 0,
	count: 0
});

const accountList = ref<LedgerAccountItem[]>([]);
const accountFilterOptions = computed(() =>
	accountList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: item.accountName || `#${item.id}`,
			value: item.id!
		}))
);

function needsFromAccount(type?: string) {
	return !IN_ONLY_TYPES.has(type || 'self_transfer');
}

function needsToAccount(type?: string) {
	return !OUT_ONLY_TYPES.has(type || 'self_transfer');
}

async function loadAccounts() {
	const list = await accountService.list({ status: 1 });
	accountList.value = list || [];
}

function getToAccountOptions(fromAccountId?: number | null) {
	if (!fromAccountId) return accountList.value;
	const fromAcc = accountList.value.find(item => item.id === fromAccountId);
	if (!fromAcc?.userId) return accountList.value;
	return accountList.value.filter(item => item.userId === fromAcc.userId);
}

function formatAccountOption(item: LedgerAccountItem) {
	const balance = `${item.currencyCode || 'CNY'} ${formatMoney(item.currentBalance)}`;
	const userTag = item.userId ? ` [UID:${item.userId}]` : '';
	return `${item.accountName}${userTag} (${balance})`;
}

function formatMoney(value?: number | null) {
	const num = Number(value ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}

function formatTime(value?: string) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

function onDateRangeChange(val: [string, string] | null) {
	Crud.value?.refresh({
		page: 1,
		startDate: val?.[0] || undefined,
		endDate: val?.[1] || undefined
	});
}

function onFromAccountChange(fromAccountId: number, scope: LedgerTransferItem) {
	const fromAcc = accountList.value.find(item => item.id === fromAccountId);
	if (!fromAcc) return;
	if (fromAcc.currencyCode) {
		scope.currencyCode = fromAcc.currencyCode;
	}
	if (fromAcc.ledgerId !== undefined) {
		scope.ledgerId = fromAcc.ledgerId;
	}
	if (scope.toAccountId) {
		const toAcc = accountList.value.find(item => item.id === scope.toAccountId);
		if (
			scope.toAccountId === fromAccountId ||
			(toAcc?.userId && fromAcc.userId && toAcc.userId !== fromAcc.userId)
		) {
			scope.toAccountId = undefined;
		}
	}
}

function onToAccountChange(toAccountId: number, scope: LedgerTransferItem) {
	if (scope.fromAccountId) return;
	const toAcc = accountList.value.find(item => item.id === toAccountId);
	if (!toAcc) return;
	if (toAcc.currencyCode) {
		scope.currencyCode = toAcc.currencyCode;
	}
	if (toAcc.ledgerId !== undefined) {
		scope.ledgerId = toAcc.ledgerId;
	}
}

// cl-crud
const Crud = useCrud(
	{
		service: transferService,
		dict: {
			label: {
				add: t('新增'),
				update: t('编辑')
			}
		},
		onRefresh(params, { next }) {
			transferService.summary(params).then(res => {
				if (res) summary.value = res;
			});
			return next(params);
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
			prop: 'transferType',
			label: t('转账类型'),
			width: 115,
			dict: transferTypeOptions,
			sortable: 'custom',
			fixed: 'left'
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'accounts',
			label: t('转出 → 转入账户'),
			align: 'left',
			minWidth: 250
		},
		{
			prop: 'amount',
			label: t('转账金额'),
			align: 'right',
			minWidth: 140,
			sortable: 'custom'
		},
		{
			prop: 'feeAmount',
			label: t('手续费'),
			align: 'right',
			minWidth: 115,
			sortable: 'custom'
		},
		{
			prop: 'balanceSnapshot',
			label: t('余额快照'),
			minWidth: 165
		},
		{
			prop: 'transferTime',
			label: t('转账时间'),
			minWidth: 155,
			sortable: 'custom'
		},
		{
			prop: 'remark',
			label: t('备注'),
			minWidth: 180,
			showOverflowTooltip: true
		},
		{
			prop: 'attachmentUrls',
			label: t('凭证附件'),
			minWidth: 120
		},
		{
			prop: 'sourceType',
			label: t('来源'),
			width: 100,
			dict: sourceTypeOptions
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			width: 90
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
		labelWidth: '100px'
	},
	items: [
		{
			prop: 'transferType',
			label: t('转账类型'),
			value: 'self_transfer',
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				options: transferTypeOptions,
				props: {
					placeholder: t('请选择转账类型')
				},
				on: {
					change(val: string) {
						const form = Upsert.value?.form;
						if (!form) return;
						if (!needsFromAccount(val)) {
							form.fromAccountId = undefined;
							form.feeAmount = 0;
						}
						if (!needsToAccount(val)) {
							form.toAccountId = undefined;
						}
					}
				}
			}
		},
		{
			prop: 'fromAccountId',
			label: t('转出账户'),
			span: 12,
			required: true,
			hidden: ({ scope }) => !needsFromAccount(scope.transferType),
			component: {
				name: 'slot-fromAccountId'
			}
		},
		{
			prop: 'toAccountId',
			label: t('转入账户'),
			span: 12,
			required: true,
			hidden: ({ scope }) => !needsToAccount(scope.transferType),
			component: {
				name: 'slot-toAccountId'
			}
		},
		{
			prop: 'amount',
			label: t('转账金额'),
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
			prop: 'feeAmount',
			label: t('手续费'),
			value: 0,
			span: 12,
			hidden: ({ scope }) => !needsFromAccount(scope.transferType),
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 1,
					'controls-position': 'right',
					placeholder: '0.00',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'transferTime',
			label: t('转账时间'),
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
			prop: 'sourceType',
			label: t('录入来源'),
			value: 'manual',
			span: 12,
			component: {
				name: 'el-select',
				options: sourceTypeOptions
			}
		},
		{
			prop: 'attachmentUrls',
			label: t('凭证附件'),
			value: [],
			span: 24,
			component: {
				name: 'slot-attachmentUrls'
			}
		},
		{
			prop: 'remark',
			label: t('备忘备注'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 255,
					showWordLimit: true,
					placeholder: t('如：日常零花钱划转、信用卡还款、朋友转入')
				}
			}
		}
	],

	async onOpen() {
		await loadAccounts();
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			if (!form.transferType) {
				form.transferType = 'self_transfer';
			}
			if (!form.transferTime) {
				form.transferTime = dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
			}
		}
	},

	async onOpened(data) {
		if (!data.transferType) {
			data.transferType = 'self_transfer';
		}
		if (data?.transferTime) {
			data.transferTime = dayjs(data.transferTime).format('YYYY-MM-DDTHH:mm:ssZ');
		}
		if (!Array.isArray(data.attachmentUrls)) {
			data.attachmentUrls = [];
		}
	},

	onSubmit(data, { next }) {
		const transferType = data.transferType || 'self_transfer';
		const transferTime = data.transferTime
			? dayjs(data.transferTime).format('YYYY-MM-DDTHH:mm:ssZ')
			: dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
		const transferDate = dayjs(transferTime).format('YYYY-MM-DD');

		const attachments = Array.isArray(data.attachmentUrls)
			? data.attachmentUrls
			: typeof data.attachmentUrls === 'string' && data.attachmentUrls
				? data.attachmentUrls.split(',').filter(Boolean)
				: [];

		const payload: LedgerTransferItem = {
			ledgerId: data.ledgerId ?? 0,
			transferType,
			fromAccountId: needsFromAccount(transferType) ? data.fromAccountId : null,
			toAccountId: needsToAccount(transferType) ? data.toAccountId : null,
			amount: data.amount,
			feeAmount: needsFromAccount(transferType) ? (data.feeAmount ?? 0) : 0,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			transferTime,
			transferDate,
			sourceType: data.sourceType || 'manual',
			remark: data.remark ?? '',
			attachmentUrls: attachments
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('amount')]
});

onMounted(() => {
	refreshLedgerDict([
		LEDGER_DICT_KEYS.transferType,
		LEDGER_DICT_KEYS.recordSourceType,
		LEDGER_DICT_KEYS.currencyCode
	]);
	loadAccounts();
});
</script>

<style lang="scss" scoped>
.transfer-summary {
	display: inline-flex;
	align-items: center;
	flex-wrap: wrap;
}

.transfer-accounts {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;

	&__arrow {
		color: var(--el-text-color-secondary);
		font-weight: 600;
	}
}

.transfer-account {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	font-weight: 500;

	&--external {
		color: var(--el-text-color-secondary);
		font-weight: 400;
	}

	&__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}
}

.transfer-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	color: var(--el-color-primary);
}

.transfer-fee {
	font-variant-numeric: tabular-nums;
	color: var(--el-color-warning);
}

.transfer-snapshot {
	font-size: 12px;
	line-height: 1.4;
	color: var(--el-text-color-secondary);
	font-variant-numeric: tabular-nums;
}

.transfer-attachments {
	display: inline-flex;
	align-items: center;
	gap: 4px;

	&__img {
		width: 28px;
		height: 28px;
		border-radius: 4px;
		cursor: pointer;
	}

	&__more {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}
</style>
