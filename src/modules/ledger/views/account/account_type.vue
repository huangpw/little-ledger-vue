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
			<el-button :icon="isTreeExpanded ? ArrowUp : ArrowDown" @click="toggleExpandAll">
				{{ isTreeExpanded ? $t('折叠') : $t('展开') }}
			</el-button>
			<cl-flex1 />
			<cl-select
				:options="accountNatureOptions"
				prop="accountNature"
				:width="160"
				:placeholder="$t('账户性质')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('状态')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、编码、副标题')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table" :indent="12" @expand-change="onExpandChange">
				<!-- 类型名称 + 图标预览 -->
				<template #column-typeName="{ scope }">
					<div
						class="account-type-name"
						:class="{ 'is-child': isChildRow(scope.row) }"
						:style="getTreeNameStyle(scope.row)"
					>
						<span
							class="account-type-icon"
							:style="{
								color: scope.row.iconColor || '#006A42',
								backgroundColor: scope.row.iconBgColor || '#FFF1F2'
							}"
						>
							<ledger-icon
								:value="scope.row.icon"
								:color="scope.row.iconColor || '#006A42'"
								:type="scope.row.iconType"
								:size="15"
								:image-size="18"
							>
								<span class="account-type-icon__text">
									{{ scope.row.typeName?.slice(0, 1) || '#' }}
								</span>
							</ledger-icon>
						</span>

						<div class="account-type-name__content">
							<div class="account-type-name__title">
								<span>{{ scope.row.typeName }}</span>
								<el-tag
									v-if="scope.row.isPinned"
									size="small"
									type="warning"
									class="ml-[6px]"
								>
									{{ $t('置顶') }}
								</el-tag>
								<el-tag
									v-if="scope.row.isSystem"
									size="small"
									type="info"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('预设') }}
								</el-tag>
							</div>
							<div v-if="scope.row.subtitle" class="account-type-name__sub">
								{{ scope.row.subtitle }}
							</div>
						</div>
					</div>
				</template>

				<!-- 所属用户 -->
				<template #column-userName="{ scope }">
					<span>{{ scope.row.userName || (scope.row.userId === 0 ? $t('系统预设') : scope.row.userId || '-') }}</span>
				</template>

				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag
						v-if="scope.row.ledgerShortName"
						size="small"
						:type="scope.row.ledgerId === 0 ? 'info' : 'success'"
						effect="plain"
					>
						{{ scope.row.ledgerId === 0 ? $t('系统预设') : scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 账户属性标签 -->
				<template #column-features="{ scope }">
					<div class="account-type-tags">
						<el-tag v-if="scope.row.isCredit" size="small" type="warning">
							{{ $t('信用') }}
						</el-tag>
						<el-tag v-if="scope.row.needCardNo" size="small" type="info">
							{{ $t('卡号末四位') }}
						</el-tag>
						<el-tag v-if="scope.row.defaultIncludeNetWorth" size="small" type="success">
							{{ $t('计入净资产') }}
						</el-tag>
						<span
							v-if="
								!scope.row.isCredit &&
								!scope.row.needCardNo &&
								!scope.row.defaultIncludeNetWorth
							"
							class="text-[var(--el-text-color-secondary)]"
						>
							-
						</span>
					</div>
				</template>

				<!-- 更新时间 -->
				<template #column-updatedAt="{ scope }">
					<span>{{ formatTime(scope.row.updatedAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<!-- 上级类型选择 -->
			<template #slot-parentId="{ scope }">
				<el-tree-select
					v-model="scope.parentId"
					:data="parentTreeOptions"
					node-key="id"
					:props="{
						label: 'typeName',
						value: 'id',
						children: 'children',
						disabled: 'disabled'
					}"
					check-strictly
					default-expand-all
					filterable
					class="w-full"
					:placeholder="$t('请选择上级类型')"
				/>
			</template>

			<template #slot-iconType="{ scope }">
				<el-input :model-value="getIconTypeLabel(scope.iconType)" readonly />
			</template>

			<!-- 点击预览从图标库选择 -->
			<template #slot-icon="{ scope }">
				<icon-library-picker
					:model-value="scope.icon"
					:icon-type="scope.iconType"
					:color="scope.iconColor || '#006A42'"
					:background-color="scope.iconBgColor || '#FFF1F2'"
					@select="item => onIconSelect(item, scope)"
				/>
			</template>

			<!-- 图标前景色 -->
			<template #slot-iconColor="{ scope }">
				<div class="color-field">
					<el-color-picker v-model="scope.iconColor" />
					<el-input
						v-model="scope.iconColor"
						clearable
						maxlength="32"
						placeholder="#006A42"
					/>
				</div>
			</template>

			<!-- 图标背景色 -->
			<template #slot-iconBgColor="{ scope }">
				<div class="color-field">
					<el-color-picker v-model="scope.iconBgColor" />
					<el-input
						v-model="scope.iconBgColor"
						clearable
						maxlength="32"
						placeholder="#FFF1F2"
					/>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-account-type'
});

import { onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ArrowDown, ArrowUp, Plus } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import LedgerIcon from '../../components/ledger-icon.vue';
import { Plugins } from '/#/crud';
import { normalizeIconType } from '../../hooks/icon';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import {
	accountTypeService,
	type LedgerAccountTypeItem as AccountTypeItem,
	type LedgerIconItem
} from '../../service';
import IconLibraryPicker from '../../components/icon-library-picker.vue';
import { familyService } from '../../family/service';

const { t } = useI18n();

const accountNatureOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.accountNature, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.accountNature
});
const levelOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.accountTypeLevel, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.accountTypeLevel
});
const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.status, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.status
});

const presetBookOptions = ref<{ label: string; value: number; bookType?: string }[]>([]);
const defaultPresetBookId = ref<number>(1);

async function loadPresetBooks() {
	try {
		const rows = await familyService.presets();
		const list = [
			{ label: t('系统预设（全局）'), value: 0, bookType: 'system' },
			...(rows || []).map(row => ({
				label: row.name,
				value: Number(row.id),
				bookType: row.book_type
			}))
		];
		presetBookOptions.value = list;
		defaultPresetBookId.value = 0;
	} catch {
		presetBookOptions.value = [{ label: t('系统预设（全局）'), value: 0, bookType: 'system' }];
		defaultPresetBookId.value = 0;
	}
}

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.accountNature,
		LEDGER_DICT_KEYS.accountTypeLevel,
		LEDGER_DICT_KEYS.status
	]);
}

const parentTreeOptions = ref<AccountTypeItem[]>([]);

function buildParentTreeOptions(nodes: AccountTypeItem[], editingId?: number): AccountTypeItem[] {
	const markDisabled = (list: AccountTypeItem[], ancestorDisabled = false): AccountTypeItem[] => {
		return list.map(item => {
			const disabled = ancestorDisabled || (editingId !== undefined && item.id === editingId);
			return {
				...item,
				disabled,
				children: item.children?.length ? markDisabled(item.children, disabled) : []
			};
		});
	};

	return [
		{
			id: 0,
			typeName: t('顶级大类'),
			children: markDisabled(nodes || [])
		}
	];
}

async function loadParentTree(editingId?: number) {
	const tree = await accountTypeService.tree();
	parentTreeOptions.value = buildParentTreeOptions(tree || [], editingId);
}

function getRowDepth(row: AccountTypeItem & { _level?: number }) {
	if (typeof row._level === 'number') {
		return row._level;
	}
	if (row.level !== undefined && row.level !== null) {
		return Math.max(0, row.level - 1);
	}
	return row.parentId && row.parentId !== 0 ? 1 : 0;
}

function isChildRow(row: AccountTypeItem & { _level?: number }) {
	return getRowDepth(row) > 0;
}

function getTreeNameStyle(row: AccountTypeItem & { _level?: number }) {
	const depth = getRowDepth(row);
	if (depth <= 0) return undefined;
	const extra = (depth - 1) * 12;
	return {
		paddingLeft: `${12 + extra}px`,
		'--tree-guide-left': `${extra}px`
	};
}

function isLeafRow(
	row: AccountTypeItem & { _children?: AccountTypeItem[]; hasChildren?: boolean }
) {
	return !row.hasChildren && !(row.children?.length || row._children?.length);
}

function canAppendChild(row: AccountTypeItem) {
	return !isChildRow(row);
}

function getIconTypeLabel(value?: AccountTypeItem['iconType']) {
	const labels = {
		svg: t('SVG链接'),
		url: t('图片链接')
	};
	return labels[normalizeIconType(value)];
}

function onIconSelect(item: LedgerIconItem, scope: AccountTypeItem) {
	scope.icon = item.iconCode || '';
	scope.iconType = normalizeIconType(item.iconType);
}

const isTreeExpanded = ref(false);

function getElTable() {
	return (Table.value as any)?.Table || (Table.value as any);
}

function syncTreeExpandedState() {
	const treeData = getElTable()?.store?.states?.treeData?.value || {};
	isTreeExpanded.value = Object.values(treeData).some((node: any) => Boolean(node?.expanded));
}

function onExpandChange() {
	syncTreeExpandedState();
}

function toggleExpandAll() {
	const elTable = getElTable();
	const rows = (Table.value?.data || []) as (AccountTypeItem & {
		_children?: AccountTypeItem[];
	})[];
	const nextExpanded = !isTreeExpanded.value;

	const walk = (list: (AccountTypeItem & { _children?: AccountTypeItem[] })[]) => {
		list.forEach(item => {
			const children = item.children?.length ? item.children : item._children;
			if (children?.length) {
				elTable?.toggleRowExpansion?.(item, nextExpanded);
				walk(children as (AccountTypeItem & { _children?: AccountTypeItem[] })[]);
			}
		});
	};

	walk(rows);
	isTreeExpanded.value = nextExpanded;
}

function formatTime(value?: string) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : value;
}

// cl-crud
const Crud = useCrud(
	{
		service: accountTypeService,
		dict: {
			label: {
				add: t('新增账户类型'),
				update: t('编辑')
			}
		},
		onRefresh(params, { render, done }) {
			accountTypeService
				.list(params)
				.then(res => {
					isTreeExpanded.value = false;
					render(res || []);
				})
				.catch(() => {
					done();
				});
		}
	},
	app => {
		app.refresh();
	}
);

// cl-table
const Table = useTable({
	props: {
		indent: 12
	},
	contextMenu: [
		'refresh',
		row => ({
			label: t('新增子级'),
			hidden: !canAppendChild(row) || !accountTypeService._permission?.add,
			callback(done) {
				append(row);
				done();
			}
		}),
		'edit',
		row => ({
			label: t('删除'),
			hidden: !isLeafRow(row) || !accountTypeService._permission?.delete,
			callback(done) {
				Crud.value?.rowDelete(row);
				done();
			}
		})
	],
	columns: [
		{
			type: 'selection',
			width: 55,
			selectable(row: AccountTypeItem) {
				return !row.isSystem;
			}
		},
		{
			prop: 'typeName',
			label: t('类型名称'),
			align: 'left',
			minWidth: 265,
			fixed: 'left'
		},
		{
			prop: 'typeCode',
			label: t('类型编码'),
			minWidth: 160,
			showOverflowTooltip: true
		},
		{
			prop: 'level',
			label: t('层级'),
			width: 85,
			hidden: true,
			dict: levelOptions
		},
		{
			prop: 'userName',
			label: t('所属用户'),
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
			prop: 'accountNature',
			label: t('账户性质'),
			width: 100,
			dict: accountNatureOptions
		},
		{
			prop: 'features',
			label: t('属性配置'),
			minWidth: 185
		},
		{
			prop: 'isSelectable',
			label: t('允许选择'),
			width: 95,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 90,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序'),
			width: 85,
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
			width: 220,
			buttons({ scope }) {
				const row = (scope as unknown as { row: AccountTypeItem }).row;

				return [
					{
						label: t('新增子级'),
						type: 'success',
						props: { icon: Plus, size: 'small' },
						hidden: !canAppendChild(row) || !accountTypeService._permission?.add,
						onClick() {
							append(row);
						}
					},
					'edit',
					{
						label: t('删除'),
						type: 'danger',
						hidden: !isLeafRow(row) || !accountTypeService._permission?.delete,
						onClick() {
							Crud.value?.rowDelete(row);
						}
					}
				];
			}
		}
	],
	plugins: [Plugins.Table.toTree()]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '50%',
		draggable: true,
		class: 'account-type-upsert-dialog'
	},
	props: {
		labelWidth: '115px'
	},
	items: [
		{
			prop: 'iconType',
			label: t('图标类型'),
			value: 'svg',
			span: 12,
			hook: {
				bind: normalizeIconType
			},
			component: {
				name: 'slot-iconType'
			}
		},
		{
			prop: 'icon',
			label: t('图标'),
			span: 12,
			component: {
				name: 'slot-icon'
			}
		},
		{
			prop: 'parentId',
			label: t('上级类型'),
			value: 0,
			span: 12,
			component: {
				name: 'slot-parentId'
			}
		},
		{
			prop: 'accountNature',
			label: t('账户性质'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: accountNatureOptions,
				props: {
					placeholder: t('请选择账户性质'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'ledgerId',
			label: t('账本预设'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: presetBookOptions,
				props: {
					placeholder: t('请选择预设账本'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'typeName',
			label: t('类型名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('请输入类型名称，如：储蓄卡')
				}
			}
		},
		{
			prop: 'typeCode',
			label: t('类型编码'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('请输入唯一编码，如：DEBIT_CARD')
				}
			}
		},
		{
			prop: 'subtitle',
			label: t('副标题'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 100,
					placeholder: t('分组副标题或提示文案')
				}
			}
		},

		{
			prop: 'iconColor',
			label: t('图标前景色'),
			value: '#006A42',
			span: 12,
			component: {
				name: 'slot-iconColor'
			}
		},
		{
			prop: 'iconBgColor',
			label: t('图标背景色'),
			value: '#FFF1F2',
			span: 12,
			component: {
				name: 'slot-iconBgColor'
			}
		},
		{
			prop: 'isCredit',
			label: t('信用账户'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'needCardNo',
			label: t('卡号末四位'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'defaultIncludeNetWorth',
			label: t('计入净资产'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isSelectable',
			label: t('允许直接选择'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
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
					'controls-position': 'right'
				}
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
			prop: 'isSystem',
			label: t('系统预设'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isPinned',
			label: t('系统置顶'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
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
					placeholder: t('请输入备注说明')
				}
			}
		}
	],

	async onOpen() {
		if (Upsert.value?.mode === 'add' && !Upsert.value?.form?.iconType) {
			Upsert.value?.setForm('iconType', 'svg');
		}
		await Promise.all([
			loadDictOptions(),
			loadPresetBooks(),
			loadParentTree(Upsert.value?.mode === 'update' ? Upsert.value?.form?.id : undefined)
		]);
		if (Upsert.value?.mode === 'add') {
			Upsert.value?.setForm('ledgerId', defaultPresetBookId.value);
		}
	},

	async onOpened(data) {
		if (data?.isSystem || Number(data?.userId ?? 0) === 0) {
			Upsert.value?.setForm('ledgerId', 0);
		} else if (data?.ledgerId == null) {
			Upsert.value?.setForm('ledgerId', defaultPresetBookId.value);
		}
		await loadParentTree(Upsert.value?.mode === 'update' ? data?.id : undefined);
	},

	onSubmit(data, { next }) {
		const isSystemRow = Boolean(data.isSystem) || Number(data.userId ?? 0) === 0;
		const payload: AccountTypeItem & { ledgerId?: number } = {
			ledgerId: isSystemRow ? 0 : (data.ledgerId ?? defaultPresetBookId.value),
			parentId: data.parentId ?? 0,
			typeCode: data.typeCode?.trim(),
			typeName: data.typeName?.trim(),
			subtitle: data.subtitle ?? '',
			icon: data.icon ?? '',
			iconType: normalizeIconType(data.iconType),
			iconColor: data.iconColor || '#006A42',
			iconBgColor: (data.iconBgColor?.trim() || '#FFF1F2').toUpperCase(),
			accountNature: data.accountNature ?? 1,
			isCredit: Boolean(data.isCredit),
			needCardNo: Boolean(data.needCardNo),
			defaultIncludeNetWorth: data.defaultIncludeNetWorth !== false,
			isSelectable: data.isSelectable !== false,
			isSystem: data.isSystem ?? true,
			isPinned: data.isPinned ?? false,
			sortOrder: data.sortOrder ?? 0,
			status: data.status ?? 1,
			remark: data.remark ?? ''
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('typeName')]
});

// 新增子级类型
function append(row: AccountTypeItem) {
	Crud.value?.rowAppend({
		parentId: row.id ?? 0,
		accountNature: row.accountNature ?? 1,
		iconType: 'svg',
		iconColor: row.iconColor || '#006A42',
		iconBgColor: row.iconBgColor || '#FFF1F2',
		isCredit: false,
		needCardNo: false,
		defaultIncludeNetWorth: true,
		isSelectable: true,
		isSystem: true,
		isPinned: false,
		sortOrder: 0,
		status: 1
	});
}

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss" scoped>
:deep(.cl-search-key .el-input) {
	width: 160px;
}

:deep(.el-table__indent) {
	display: none !important;
}

:deep(.el-table__row--level-1) {
	background-color: var(--el-fill-color-blank);

	> td.el-table__cell {
		background-color: color-mix(in srgb, var(--el-fill-color-lighter) 65%, transparent);
	}
}

.account-type-name {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	vertical-align: middle;

	&.is-child {
		position: relative;
		padding-left: 12px;

		&::before {
			content: '';
			position: absolute;
			left: var(--tree-guide-left, 0px);
			top: 50%;
			width: 8px;
			height: 10px;
			margin-top: -8px;
			border-left: 1.5px solid var(--el-border-color-darker);
			border-bottom: 1.5px solid var(--el-border-color-darker);
			border-bottom-left-radius: 3px;
		}

		.account-type-name__title {
			font-weight: 400;
		}
	}

	&__content {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
	}

	&__title {
		display: flex;
		align-items: center;
		font-weight: 600;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 2px;
	}
}

.account-type-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 8px;
	flex-shrink: 0;
	overflow: hidden;

	&--lg {
		width: 32px;
		height: 32px;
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

.account-type-tags {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 4px;
}

.color-field {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
}
</style>

<style lang="scss">
.account-type-upsert-dialog {
	.cl-dialog__container {
		padding-left: 34px;
		padding-right: 34px;
	}

	.cl-form__container .el-row {
		margin-left: -17px !important;
		margin-right: -17px !important;
	}

	.cl-form__container .el-col {
		padding-left: 17px !important;
		padding-right: 17px !important;
	}
}
</style>
