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
				:options="parentCategoryOptions"
				prop="parentTypeId"
				:width="160"
				:placeholder="$t('账户大类')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('状态')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、机构、副标题')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 账户名称 + 主题色图标 + 标签 -->
				<template #column-accountName="{ scope }">
					<div class="account-cell">
						<span
							class="account-icon"
							:style="{
								color:
									scope.row.themeColor ||
									getTypeIconColor(scope.row.accountTypeId),
								backgroundColor: getIconBg(scope.row)
							}"
						>
							<ledger-icon
								:value="getRowIcon(scope.row)"
								:color="
									scope.row.themeColor ||
									getTypeIconColor(scope.row.accountTypeId)
								"
								:type="getIconType(scope.row)"
								:size="15"
								:image-size="18"
							>
								<span class="account-icon__text">
									{{ scope.row.accountName?.slice(0, 1) || '#' }}
								</span>
							</ledger-icon>
						</span>

						<div class="account-cell__content">
							<div class="account-cell__title">
								<span>{{ scope.row.accountName }}</span>
								<el-tag
									v-if="scope.row.isDefault"
									size="small"
									type="success"
									effect="dark"
									class="ml-[6px]"
								>
									{{ $t('默认') }}
								</el-tag>
								<el-tag
									v-if="scope.row.badgeText"
									size="small"
									type="info"
									effect="plain"
									class="ml-[6px]"
								>
									{{ scope.row.badgeText }}
								</el-tag>
							</div>
							<div
								v-if="scope.row.subtitle || scope.row.cardLastFour"
								class="account-cell__sub"
							>
								<span v-if="scope.row.cardLastFour" class="mr-[6px]">
									{{ $t('尾号') }} {{ scope.row.cardLastFour }}
								</span>
								<span>{{ scope.row.subtitle }}</span>
							</div>
						</div>
					</div>
				</template>

				<!-- 用户姓名 -->
				<template #column-userName="{ scope }">
					<span>{{ scope.row.userName || scope.row.userId || '-' }}</span>
				</template>

				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag v-if="scope.row.ledgerShortName" size="small" type="success" effect="plain">
						{{ scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 账户类型 -->
				<template #column-accountTypeName="{ scope }">
					<div class="account-type-col">
						<span>{{ getAccountTypeName(scope.row) }}</span>
						<span v-if="getParentTypeName(scope.row)" class="account-type-col__parent">
							{{ getParentTypeName(scope.row) }}
						</span>
					</div>
				</template>

				<!-- 当前余额与日收益 -->
				<template #column-currentBalance="{ scope }">
					<div class="balance-cell">
						<span
							class="balance-cell__amount"
							:class="{
								'is-negative': Number(scope.row.currentBalance || 0) < 0
							}"
						>
							{{ formatMoney(scope.row.currentBalance, scope.row.currencyCode) }}
						</span>
						<span
							v-if="
								scope.row.dailyProfit !== null &&
								scope.row.dailyProfit !== undefined
							"
							class="balance-cell__profit"
							:class="{
								'is-up': Number(scope.row.dailyProfit) > 0,
								'is-down': Number(scope.row.dailyProfit) < 0
							}"
						>
							{{ $t('日收益') }}
							{{ Number(scope.row.dailyProfit) > 0 ? '+' : ''
							}}{{ Number(scope.row.dailyProfit).toFixed(2) }}
						</span>
						<span v-else-if="scope.row.statusHint" class="balance-cell__hint">
							{{ scope.row.statusHint }}
						</span>
					</div>
				</template>

				<!-- 信用账户信息 -->
				<template #column-creditInfo="{ scope }">
					<div v-if="isRowCredit(scope.row)" class="credit-cell">
						<div>
							{{ $t('额度') }}
							{{ formatMoney(scope.row.creditLimit, scope.row.currencyCode) }}
						</div>
						<div
							v-if="scope.row.billDay || scope.row.repayDay"
							class="credit-cell__sub"
						>
							<span v-if="scope.row.billDay">
								{{ $t('账单日') }} {{ scope.row.billDay }}{{ $t('日') }}
							</span>
							<span v-if="scope.row.repayDay" class="ml-[6px]">
								{{ $t('还款日') }} {{ scope.row.repayDay }}{{ $t('日') }}
							</span>
						</div>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 默认账户开关（切换后刷新同步唯一默认状态） -->
				<template #column-isDefault="{ scope }">
					<cl-switch
						v-model="scope.row.isDefault"
						:scope="scope.row"
						:column="scope.column"
						@change="onDefaultChange"
					/>
				</template>

				<!-- 更新时间 -->
				<template #column-updatedAt="{ scope }">
					<span>{{ formatTime(scope.row.updatedAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<template #slot-section-basic>
				<div class="form-section-title form-section-title--first">
					<span>{{ $t('基础信息') }}</span>
				</div>
			</template>

			<template #slot-section-balance>
				<div class="form-section-title">
					<span>{{ $t('资金设置') }}</span>
				</div>
			</template>

			<template #slot-section-credit>
				<div class="form-section-title">
					<span>{{ $t('信用账户设置') }}</span>
				</div>
			</template>

			<template #slot-section-display>
				<div class="form-section-title">
					<span>{{ $t('外观与状态') }}</span>
				</div>
			</template>

			<!-- 账户类型树选择（仅允许选择启用且可选的明细类型） -->
			<template #slot-accountTypeId="{ scope }">
				<el-tree-select
					v-model="scope.accountTypeId"
					:data="selectableTypeTree"
					node-key="id"
					:props="{
						label: 'typeName',
						value: 'id',
						children: 'children',
						disabled: 'disabled'
					}"
					default-expand-all
					filterable
					class="w-full"
					:placeholder="$t('请选择账户类型明细')"
					@change="val => onAccountTypeChange(val, scope)"
				/>
			</template>

			<!-- 图标预览（来源于账户类型管理，只读） -->
			<template #slot-icon="{ scope }">
				<div class="icon-preview">
					<span
						class="account-icon account-icon--lg"
						:style="{
							color: scope.themeColor || getTypeIconColor(scope.accountTypeId),
							backgroundColor: getTypeIconBg(scope.accountTypeId)
						}"
					>
						<ledger-icon
							:value="getTypeIcon(scope.accountTypeId)"
							:color="scope.themeColor || getTypeIconColor(scope.accountTypeId)"
							:type="getTypeIconType(scope.accountTypeId)"
							:size="20"
							:image-size="22"
						>
							<span class="account-icon__text">
								{{ getTypeInfo(scope.accountTypeId)?.typeName?.slice(0, 1) || '#' }}
							</span>
						</ledger-icon>
					</span>
					<span class="icon-preview__tip">
						{{
							scope.accountTypeId
								? $t('来源于账户类型管理，如需变更请前往账户类型管理修改')
								: $t('请先选择账户类型')
						}}
					</span>
				</div>
			</template>

			<!-- 主题色 -->
			<template #slot-themeColor="{ scope }">
				<div class="color-field">
					<el-color-picker v-model="scope.themeColor" />
					<el-input
						v-model="scope.themeColor"
						clearable
						maxlength="32"
						placeholder="#006A42"
					/>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-account'
});

import { useFamilyStore } from '../../family/store';
import { onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import LedgerIcon from '../../components/ledger-icon.vue';
import { useBase } from '/$/base';
import { Plugins } from '/#/crud';
import { normalizeIconType } from '../../hooks/icon';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import { accountService, type LedgerAccountItem, type LedgerAccountTypeItem } from '../../service';

const { t } = useI18n();
const { user } = useBase();

const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.status, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.status
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

async function loadDictOptions() {
	await refreshLedgerDict([LEDGER_DICT_KEYS.status, LEDGER_DICT_KEYS.currencyCode]);
}

const selectableTypeTree = ref<LedgerAccountTypeItem[]>([]);
const parentCategoryOptions = ref<{ label: string; value: number }[]>([]);
const typeMap = ref<Map<number, LedgerAccountTypeItem>>(new Map());

function normalizeTypeTree(nodes: LedgerAccountTypeItem[]) {
	const map = new Map<number, LedgerAccountTypeItem>();

	const walk = (list: LedgerAccountTypeItem[]): LedgerAccountTypeItem[] => {
		return list.map(item => {
			if (item.id !== undefined) {
				map.set(item.id, item);
			}
			const children = item.children?.length ? walk(item.children) : [];
			const disabled = item.parentId === 0 || !item.isSelectable || item.status !== 1;
			return {
				...item,
				disabled,
				children
			};
		});
	};

	selectableTypeTree.value = walk(nodes || []);
	typeMap.value = map;
	parentCategoryOptions.value = (nodes || [])
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: item.typeName || '',
			value: item.id!
		}));
}

async function loadTypeTree() {
	const tree = await accountService.typeTree();
	normalizeTypeTree(tree || []);
}

function getTypeInfo(typeId?: number) {
	return typeId ? typeMap.value.get(typeId) : undefined;
}

function isCreditTypeId(typeId?: number) {
	return Boolean(getTypeInfo(typeId)?.isCredit);
}

function isRowCredit(row: LedgerAccountItem) {
	return (
		Boolean(row.isCreditType) ||
		isCreditTypeId(row.accountTypeId) ||
		Number(row.creditLimit || 0) > 0 ||
		row.billDay != null ||
		row.repayDay != null
	);
}

function getAccountTypeName(row: LedgerAccountItem) {
	return row.accountTypeName || getTypeInfo(row.accountTypeId)?.typeName || '-';
}

function getParentTypeName(row: LedgerAccountItem) {
	return row.parentTypeName || getTypeInfo(row.parentTypeId)?.typeName || '';
}

function getTypeIcon(typeId?: number) {
	return getTypeInfo(typeId)?.icon || '';
}

function getTypeIconType(typeId?: number) {
	return normalizeIconType(getTypeInfo(typeId)?.iconType);
}

function getTypeIconColor(typeId?: number) {
	return getTypeInfo(typeId)?.iconColor || '#006A42';
}

function getTypeIconBg(typeId?: number) {
	return getTypeInfo(typeId)?.iconBgColor || '#FFF1F2';
}

function getRowIcon(row: LedgerAccountItem) {
	return getTypeIcon(row.accountTypeId) || row.effectiveIcon || '';
}

function getIconType(row: LedgerAccountItem) {
	return getTypeIconType(row.accountTypeId);
}

function getIconBg(row: LedgerAccountItem) {
	return getTypeIconBg(row.accountTypeId);
}

function formatMoney(amount?: number | null, currency = 'CNY') {
	const num = Number(amount ?? 0);
	if (Number.isNaN(num)) return '-';
	const formatted = num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	return `${currency || 'CNY'} ${formatted}`;
}

function formatTime(value?: string) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : value;
}

function onAccountTypeChange(typeId: number, scope: LedgerAccountItem) {
	const type = getTypeInfo(typeId);
	if (!type) return;

	if (type.typeName) {
		scope.accountName = type.typeName;
	}
	scope.subtitle = type.subtitle ?? '';

	if (Upsert.value?.mode === 'add') {
		if (type.defaultIncludeNetWorth !== undefined) {
			scope.includeInNetWorth = type.defaultIncludeNetWorth;
		}
		if (type.iconColor) {
			scope.themeColor = type.iconColor;
		}
	}
}

function onDefaultChange() {
	Crud.value?.refresh();
}

// cl-crud
const Crud = useCrud(
	{
		service: accountService,
		dict: {
			label: {
				add: t('新增账户'),
				update: t('编辑账户'),
				delete: t('删除账户')
			}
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
			prop: 'accountName',
			label: t('账户名称'),
			align: 'left',
			minWidth: 230,
			fixed: 'left'
		},
		{
			prop: 'userName',
			label: t('用户姓名'),
			minWidth: 110,
			showOverflowTooltip: true
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'accountTypeName',
			label: t('账户类型'),
			minWidth: 130
		},
		{
			prop: 'institutionName',
			label: t('所属机构'),
			minWidth: 130,
			showOverflowTooltip: true
		},
		{
			prop: 'currentBalance',
			label: t('当前余额'),
			minWidth: 155,
			align: 'right',
			sortable: 'custom'
		},
		{
			prop: 'creditInfo',
			label: t('信用设置'),
			minWidth: 165
		},
		{
			prop: 'includeInNetWorth',
			label: t('计入净资产'),
			width: 100,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'isDefault',
			label: t('默认账户'),
			width: 95
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 85,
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
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 170,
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
		width: '50%',
		draggable: true,
		class: 'account-upsert-dialog'
	},
	props: {
		labelWidth: '115px'
	},
	items: [
		{
			prop: 'icon',
			label: t('图标预览'),
			span: 24,
			component: {
				name: 'slot-icon'
			}
		},
		{
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-section-basic'
			}
		},
		{
			prop: 'accountTypeId',
			label: t('账户类型'),
			span: 12,
			required: true,
			component: {
				name: 'slot-accountTypeId'
			}
		},
		{
			prop: 'accountName',
			label: t('账户名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：招商银行储蓄卡、微信支付')
				}
			}
		},
		{
			prop: 'institutionName',
			label: t('所属机构'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('选填，如：招商银行、支付宝')
				}
			}
		},
		{
			prop: 'cardLastFour',
			label: t('卡号末四位'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 8,
					placeholder: t('选填，如：8829')
				}
			}
		},
		{
			prop: 'subtitle',
			label: t('副标题'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 100,
					placeholder: t('如：一卡通储蓄卡 · 主薪资卡')
				}
			}
		},
		{
			prop: 'badgeText',
			label: t('卡片标签'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 32,
					placeholder: t('如：常用、主薪资卡')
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
			prop: 'statusHint',
			label: t('状态文案'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：随时可用、活期及定存')
				}
			}
		},
		{
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-section-balance'
			}
		},
		{
			prop: 'initialBalance',
			label: t('初始余额'),
			value: 0,
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'currentBalance',
			label: t('当前余额'),
			value: 0,
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'dailyProfit',
			label: t('最近日收益'),
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					precision: 2,
					step: 1,
					'controls-position': 'right',
					placeholder: t('选填，理财类可填'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'ledgerId',
			label: t('所属账本ID'),
			value: 1,
			span: 12,
			hidden: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		() => ({
			prop: 'userId',
			label: t('所属用户ID'),
			span: 12,
			hidden: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					disabled: Upsert.value?.mode === 'update',
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		}),
		{
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-section-credit'
			}
		},
		{
			prop: 'creditLimit',
			label: t('信用额度'),
			value: 0,
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 1000,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'billDay',
			label: t('每月账单日'),
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					max: 31,
					'controls-position': 'right',
					placeholder: '1-31',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'repayDay',
			label: t('每月还款日'),
			span: 8,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					max: 31,
					'controls-position': 'right',
					placeholder: '1-31',
					class: 'w-full'
				}
			}
		},
		{
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-section-display'
			}
		},
		{
			prop: 'themeColor',
			label: t('主题色'),
			value: '#006A42',
			span: 12,
			component: {
				name: 'slot-themeColor'
			}
		},
		{
			prop: 'includeInNetWorth',
			label: t('计入净资产'),
			value: true,
			span: 6,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isDefault',
			label: t('默认记账账户'),
			value: false,
			span: 6,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'status',
			label: t('状态'),
			value: 1,
			span: 12,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: statusOptions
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
			prop: 'remark',
			label: t('备注'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 2,
					maxlength: 255,
					showWordLimit: true,
					placeholder: t('请输入备注信息')
				}
			}
		}
	],

	async onOpen() {
		await Promise.all([loadDictOptions(), loadTypeTree()]);
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			form.ledgerId = useFamilyStore().currentId || useFamilyStore().personalBook?.id;
			if (user.info?.id) {
				form.userId = user.info.id;
			}
		}
	},

	onSubmit(data, { next }) {
		const currentUserId = user.info?.id;
		const payload: LedgerAccountItem = {
			ledgerId:
				Number(useFamilyStore().currentId || useFamilyStore().personalBook?.id) ||
				undefined,
			accountTypeId: data.accountTypeId,
			accountName: data.accountName?.trim(),
			institutionName: data.institutionName ?? '',
			subtitle: data.subtitle ?? '',
			cardLastFour: data.cardLastFour ?? '',
			badgeText: data.badgeText ?? '',
			statusHint: data.statusHint ?? '',
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			initialBalance: data.initialBalance ?? 0,
			currentBalance: data.currentBalance ?? 0,
			dailyProfit:
				data.dailyProfit === '' || data.dailyProfit === undefined ? null : data.dailyProfit,
			includeInNetWorth: data.includeInNetWorth !== false,
			creditLimit: data.creditLimit ?? 0,
			billDay: data.billDay || null,
			repayDay: data.repayDay || null,
			icon: '',
			themeColor: data.themeColor || '#006A42',
			isDefault: Boolean(data.isDefault),
			remark: data.remark ?? '',
			sortOrder: data.sortOrder ?? 0,
			status: data.status ?? 1
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		} else if (currentUserId ?? data.userId) {
			payload.userId = currentUserId ?? data.userId;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('accountName')]
});

onMounted(() => {
	loadDictOptions();
	loadTypeTree();
});
</script>

<style lang="scss" scoped>
.account-cell {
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
		display: flex;
		align-items: center;
		font-weight: 500;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 2px;
	}
}

.account-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 8px;
	flex-shrink: 0;
	overflow: hidden;

	&--lg {
		width: 36px;
		height: 36px;

		.account-icon__img {
			width: 22px;
			height: 22px;
		}
	}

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

.icon-preview {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
	padding: 6px 10px;
	border-radius: 8px;
	background-color: var(--el-fill-color-lighter);
	border: 1px solid var(--el-border-color-lighter);
	box-sizing: border-box;

	&__tip {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		line-height: 1.4;
	}
}

.form-section-title {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	margin-top: 2px;
	padding-bottom: 4px;
	font-size: 13px;
	font-weight: 600;
	line-height: 1.4;
	color: var(--el-text-color-primary);
	border-bottom: 1px solid var(--el-border-color-lighter);

	&::before {
		content: '';
		width: 3px;
		height: 13px;
		border-radius: 2px;
		background-color: var(--el-color-primary);
		flex-shrink: 0;
	}

	&--first {
		margin-top: 0;
	}
}

.account-type-col {
	display: flex;
	flex-direction: column;
	line-height: 1.35;

	&__parent {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.balance-cell {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	line-height: 1.35;

	&__amount {
		font-weight: 600;
		font-variant-numeric: tabular-nums;

		&.is-negative {
			color: var(--el-color-danger);
		}
	}

	&__profit {
		font-size: 12px;

		&.is-up {
			color: var(--el-color-success);
		}

		&.is-down {
			color: var(--el-color-danger);
		}
	}

	&__hint {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.credit-cell {
	display: flex;
	flex-direction: column;
	line-height: 1.35;
	font-size: 12px;

	&__sub {
		color: var(--el-text-color-secondary);
	}
}

.icon-field,
.color-field {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
}
</style>

<style lang="scss">
.cl-dialog:has(.form-section-title) {
	.cl-dialog__container {
		padding: 10px 24px 6px !important;
	}

	.cl-form__container .el-row {
		margin-left: -10px !important;
		margin-right: -10px !important;
	}

	.cl-form__container .el-col {
		padding-left: 10px !important;
		padding-right: 10px !important;
	}
}

.cl-form .el-form.el-form--label-top:has(.form-section-title) {
	.el-form-item {
		margin-bottom: 10px !important;

		&:has(.form-section-title) {
			margin-top: 2px !important;
			margin-bottom: 6px !important;

			> .el-form-item__label {
				display: none !important;
			}

			.el-form-item__content {
				min-height: auto !important;
				line-height: 1.35 !important;
			}
		}
	}

	.el-form-item__label {
		height: auto !important;
		min-height: 18px !important;
		margin: 0 0 3px !important;
		padding-bottom: 0 !important;
		line-height: 1.3 !important;
		font-size: 13px;
		font-weight: 500;
		color: var(--el-text-color-regular);
	}

	.el-input-number .el-input__inner {
		text-align: left;
	}
}
</style>
