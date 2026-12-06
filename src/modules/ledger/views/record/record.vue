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
			<div class="record-summary ml-[12px]">
				<el-tag v-if="fixedDirection !== 2" type="danger" effect="light" class="mr-[6px]">
					{{ $t('总支出') }} ¥{{ formatMoney(summary.totalExpense) }}
				</el-tag>
				<el-tag v-if="fixedDirection !== 1" type="success" effect="light" class="mr-[6px]">
					{{ $t('总收入') }} ¥{{ formatMoney(summary.totalIncome) }}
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
				v-if="!fixedDirection"
				:options="directionOptions"
				prop="direction"
				:width="160"
				:placeholder="$t('方向')"
			/>
			<cl-select
				:options="accountFilterOptions"
				prop="accountId"
				:width="160"
				:placeholder="$t('资金账户')"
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

				<!-- 收支分类 -->
				<template #column-categoryName="{ scope }">
					<div class="record-category">
						<span
							class="record-icon"
							:style="{
								color: scope.row.categoryIconColor || '#006A42',
								backgroundColor: scope.row.categoryIconBgColor || '#FFF1F2'
							}"
						>
							<ledger-icon
								:value="scope.row.categoryIcon"
								:color="scope.row.categoryIconColor || '#006A42'"
								:type="scope.row.categoryIconType"
								:size="15"
								:image-size="18"
							>
								<span class="record-icon__text">
									{{
										scope.row.categoryIcon ||
										scope.row.categoryName?.slice(0, 1) ||
										'#'
									}}
								</span>
							</ledger-icon>
						</span>

						<div class="record-category__content">
							<div class="record-category__title">
								{{ scope.row.categoryName || `#${scope.row.categoryId}` }}
							</div>
							<div v-if="scope.row.parentCategoryName" class="record-category__sub">
								{{ scope.row.parentCategoryName }}
							</div>
						</div>
					</div>
				</template>

				<!-- 金额 -->
				<template #column-amount="{ scope }">
					<span
						class="record-amount"
						:class="scope.row.direction === 1 ? 'is-expense' : 'is-income'"
					>
						{{ scope.row.direction === 1 ? '-' : '+'
						}}{{ scope.row.currencyCode || 'CNY' }} {{ formatMoney(scope.row.amount) }}
					</span>
				</template>

				<!-- 资金账户 -->
				<template #column-accountName="{ scope }">
					<div class="record-account">
						<span
							class="record-account__dot"
							:style="{ backgroundColor: scope.row.accountThemeColor || '#006A42' }"
						/>
						<span>{{ scope.row.accountName || `#${scope.row.accountId}` }}</span>
					</div>
				</template>

				<!-- 记账时间 -->
				<template #column-recordTime="{ scope }">
					<span>{{ formatTime(scope.row.recordTime) }}</span>
				</template>

				<!-- 记账后余额快照 -->
				<template #column-balanceAfter="{ scope }">
					<span v-if="scope.row.balanceAfter != null" class="tabular-nums">
						{{ scope.row.currencyCode || 'CNY' }}
						{{ formatMoney(scope.row.balanceAfter) }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 凭证附件 -->
				<template #column-attachmentUrls="{ scope }">
					<div v-if="scope.row.attachmentUrls?.length" class="record-attachments">
						<el-image
							v-for="(url, idx) in scope.row.attachmentUrls.slice(0, 3)"
							:key="url + idx"
							:src="url"
							:preview-src-list="scope.row.attachmentUrls"
							:initial-index="idx"
							preview-teleported
							hide-on-click-modal
							fit="cover"
							class="record-attachments__img"
						/>
						<span
							v-if="scope.row.attachmentUrls.length > 3"
							class="record-attachments__more"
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
			<!-- 收支分类树选择 -->
			<template #slot-categoryId="{ scope }">
				<el-tree-select
					v-model="scope.categoryId"
					:data="categoryTreeOptions"
					node-key="id"
					:props="{
						label: 'categoryName',
						value: 'id',
						children: 'children',
						disabled: 'disabled'
					}"
					default-expand-all
					filterable
					class="w-full"
					:placeholder="$t('请选择收支分类')"
					@change="val => onCategoryChange(val, scope)"
				/>
			</template>

			<!-- 资金账户选择 -->
			<template #slot-accountId="{ scope }">
				<el-select
					v-model="scope.accountId"
					filterable
					class="w-full"
					:placeholder="$t('请选择支付/收款账户')"
					@change="val => onAccountChange(val, scope)"
				>
					<el-option
						v-for="item in accountList"
						:key="item.id"
						:label="formatAccountOption(item)"
						:value="item.id!"
					/>
				</el-select>
			</template>

			<!-- 凭证附件上传（支持多图上传至腾讯云 COS） -->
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
	name: 'ledger-record'
});

import { computed, onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import LedgerIcon from '../../components/ledger-icon.vue';
import { Plugins } from '/#/crud';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import {
	accountService,
	categoryService,
	recordService,
	type LedgerAccountItem,
	type LedgerCategoryItem,
	type LedgerRecordItem,
	type LedgerRecordSummary
} from '../../service';

const props = defineProps<{
	fixedDirection?: 1 | 2;
}>();

const { t } = useI18n();

const directionOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.direction, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.direction
});
const sourceTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.recordSourceType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.recordSourceType
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.direction,
		LEDGER_DICT_KEYS.recordSourceType,
		LEDGER_DICT_KEYS.currencyCode
	]);
}

const dateRange = ref<[string, string]>();
const summary = ref<LedgerRecordSummary>({
	totalExpense: 0,
	totalIncome: 0,
	netAmount: 0,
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

const categoryTreeOptions = ref<LedgerCategoryItem[]>([]);
const categoryMap = ref<Map<number, LedgerCategoryItem>>(new Map());

function normalizeCategoryTree(nodes: LedgerCategoryItem[]) {
	const map = new Map<number, LedgerCategoryItem>();
	const walk = (list: LedgerCategoryItem[]): LedgerCategoryItem[] => {
		return list.map(item => {
			if (item.id !== undefined) {
				map.set(item.id, item);
			}
			const children = item.children?.length ? walk(item.children) : [];
			const disabled = !item.isSelectable || item.status !== 1;
			return {
				...item,
				disabled,
				children
			};
		});
	};
	categoryTreeOptions.value = walk(nodes || []);
	categoryMap.value = map;
}

async function loadCategories(direction?: number) {
	const dir = props.fixedDirection ?? direction ?? 1;
	const tree = await categoryService.tree({ direction: dir, status: 1 });
	normalizeCategoryTree(tree || []);
}

async function loadAccounts() {
	const list = await accountService.list({ status: 1 });
	accountList.value = list || [];
}

function formatAccountOption(item: LedgerAccountItem) {
	const balance = `${item.currencyCode || 'CNY'} ${formatMoney(item.currentBalance)}`;
	const defaultTag = item.isDefault ? ` [${t('默认')}]` : '';
	return `${item.accountName}${defaultTag} (${balance})`;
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

function onCategoryChange(categoryId: number, scope: LedgerRecordItem) {
	const cat = categoryMap.value.get(categoryId);
	if (cat && Upsert.value?.mode === 'add' && cat.includeInTotal !== undefined) {
		scope.includeInTotal = cat.includeInTotal;
	}
}

function onAccountChange(accountId: number, scope: LedgerRecordItem) {
	const acc = accountList.value.find(item => item.id === accountId);
	if (acc) {
		if (acc.currencyCode) {
			scope.currencyCode = acc.currencyCode;
		}
		if (acc.ledgerId !== undefined) {
			scope.ledgerId = acc.ledgerId;
		}
	}
}

function buildQueryParams(params: Record<string, any>) {
	return {
		...params,
		...(props.fixedDirection ? { direction: props.fixedDirection } : {})
	};
}

// cl-crud
const Crud = useCrud(
	{
		service: recordService,
		dict: {
			label: {
				add: t('新增'),
				update: t('编辑')
			}
		},
		onRefresh(params, { next }) {
			const merged = buildQueryParams(params);
			recordService.summary(merged).then(res => {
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
			prop: 'categoryName',
			label: t('收支分类'),
			align: 'left',
			minWidth: 185,
			fixed: 'left'
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		...(props.fixedDirection
			? []
			: [
					{
						prop: 'direction',
						label: t('方向'),
						width: 80,
						dict: directionOptions
					}
				]),
		{
			prop: 'amount',
			label: t('金额'),
			align: 'right',
			minWidth: 140,
			sortable: 'custom'
		},
		{
			prop: 'accountName',
			label: t('资金账户'),
			minWidth: 150
		},
		{
			prop: 'recordTime',
			label: t('记账时间'),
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
			prop: 'balanceAfter',
			label: t('账户余额快照'),
			align: 'right',
			minWidth: 135
		},
		{
			prop: 'sourceType',
			label: t('来源'),
			width: 100,
			dict: sourceTypeOptions
		},
		{
			prop: 'includeInTotal',
			label: t('计入总收支'),
			width: 100,
			component: {
				name: 'cl-switch'
			}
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
		labelWidth: '105px'
	},
	items: [
		{
			prop: 'direction',
			label: t('收支方向'),
			value: props.fixedDirection ?? 1,
			span: 12,
			required: true,
			hidden: Boolean(props.fixedDirection),
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: directionOptions,
				on: {
					change(val: number) {
						if (Upsert.value?.form) {
							Upsert.value.form.categoryId = undefined;
						}
						loadCategories(val);
					}
				}
			}
		},
		{
			prop: 'amount',
			label: t('记账金额'),
			span: 12,
			required: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0.01,
					precision: 2,
					step: 10,
					'controls-position': 'right',
					placeholder: t('请输入正数金额'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'categoryId',
			label: t('收支分类'),
			span: 12,
			required: true,
			component: {
				name: 'slot-categoryId'
			}
		},
		{
			prop: 'accountId',
			label: props.fixedDirection === 2 ? t('收款账户') : t('支付账户'),
			span: 12,
			required: true,
			component: {
				name: 'slot-accountId'
			}
		},
		{
			prop: 'recordTime',
			label: t('记账时间'),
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
			prop: 'includeInTotal',
			label: t('计入月度总收支'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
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
			label: t('备注'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 255,
					showWordLimit: true,
					placeholder: t('请输入备注 / 备忘')
				}
			}
		}
	],

	async onOpen() {
		const form = Upsert.value?.form;
		const dir = props.fixedDirection ?? form?.direction ?? 1;
		await Promise.all([loadDictOptions(), loadCategories(dir), loadAccounts()]);

		if (Upsert.value?.mode === 'add' && form) {
			form.direction = dir;
			if (!form.recordTime) {
				form.recordTime = dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
			}
			if (!form.accountId && accountList.value.length > 0) {
				const defaultAcc =
					accountList.value.find(item => item.isDefault) || accountList.value[0];
				if (defaultAcc?.id) {
					form.accountId = defaultAcc.id;
					form.currencyCode = defaultAcc.currencyCode || 'CNY';
					form.ledgerId = defaultAcc.ledgerId ?? 0;
				}
			}
		}
	},

	async onOpened(data) {
		const dir = props.fixedDirection ?? data?.direction ?? 1;
		await loadCategories(dir);
		if (data?.recordTime) {
			data.recordTime = dayjs(data.recordTime).format('YYYY-MM-DDTHH:mm:ssZ');
		}
		if (!Array.isArray(data.attachmentUrls)) {
			data.attachmentUrls = [];
		}
	},

	onSubmit(data, { next }) {
		const dir = props.fixedDirection ?? data.direction ?? 1;
		const recordTime = data.recordTime
			? dayjs(data.recordTime).format('YYYY-MM-DDTHH:mm:ssZ')
			: dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
		const recordDate = dayjs(recordTime).format('YYYY-MM-DD');

		const attachments = Array.isArray(data.attachmentUrls)
			? data.attachmentUrls
			: typeof data.attachmentUrls === 'string' && data.attachmentUrls
				? data.attachmentUrls.split(',').filter(Boolean)
				: [];

		const payload: LedgerRecordItem = {
			ledgerId: data.ledgerId ?? 0,
			direction: dir as 1 | 2,
			amount: data.amount,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			categoryId: data.categoryId,
			accountId: data.accountId,
			recordTime,
			recordDate,
			includeInTotal: data.includeInTotal !== false,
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
	loadDictOptions();
	loadAccounts();
	loadCategories(props.fixedDirection ?? 1);
});
</script>

<style lang="scss" scoped>
.record-summary {
	display: inline-flex;
	align-items: center;
	flex-wrap: wrap;
}

.record-category {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	vertical-align: middle;

	&__content {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
	}

	&__title {
		font-weight: 500;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.record-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 8px;
	flex-shrink: 0;
	overflow: hidden;

	&__img {
		width: 18px;
		height: 18px;
		object-fit: contain;
	}

	&__text {
		font-size: 13px;
		font-weight: 600;
		line-height: 1;
	}
}

.record-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;

	&.is-expense {
		color: var(--el-color-danger);
	}

	&.is-income {
		color: var(--el-color-success);
	}
}

.record-account {
	display: inline-flex;
	align-items: center;
	gap: 6px;

	&__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}
}

.record-attachments {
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
