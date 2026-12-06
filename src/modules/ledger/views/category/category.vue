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
				:options="directionOptions"
				prop="direction"
				:width="160"
				:placeholder="$t('收支方向')"
			/>
			<cl-select
				:options="nodeTypeOptions"
				prop="nodeType"
				:width="160"
				:placeholder="$t('节点类型')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('状态')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、编码、标签、关键字')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table" :indent="12" @expand-change="onExpandChange">
				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag v-if="scope.row.ledgerShortName" size="small" type="success" effect="plain">
						{{ scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 分类名称 + 图标预览 -->
				<template #column-categoryName="{ scope }">
					<div
						class="category-name"
						:class="{ 'is-child': isChildRow(scope.row) }"
						:style="getTreeNameStyle(scope.row)"
					>
						<span
							class="category-icon"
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
								<span class="category-icon__text">
									{{
										scope.row.icon || scope.row.categoryName?.slice(0, 1) || '#'
									}}
								</span>
							</ledger-icon>
						</span>

						<div class="category-name__content">
							<div class="category-name__title">
								<span>{{ scope.row.categoryName }}</span>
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
							<div class="category-name__sub">
								{{ scope.row.badgeText?.trim() || '-' }}
							</div>
						</div>
					</div>
				</template>

				<!-- 所属用户 -->
				<template #column-userName="{ scope }">
					<span>{{ scope.row.userName || (scope.row.userId === 0 ? $t('系统预设') : scope.row.userId || '-') }}</span>
				</template>

				<!-- 月度预算 -->
				<template #column-monthlyBudget="{ scope }">
					<div
						v-if="scope.row.direction === 1 && scope.row.monthlyBudget != null"
						class="budget-cell"
					>
						<span class="budget-cell__amount">
							¥{{ Number(scope.row.monthlyBudget).toFixed(2) }}
						</span>
						<el-tag
							v-if="scope.row.overBudgetAlert"
							size="small"
							type="warning"
							effect="plain"
							class="mt-[2px]"
						>
							{{ $t('超支提醒') }}
						</el-tag>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 属性标签 -->
				<template #column-features="{ scope }">
					<div class="category-tags">
						<el-tag v-if="scope.row.includeInTotal" size="small" type="success">
							{{ $t('计入总收支') }}
						</el-tag>
						<el-tag v-if="scope.row.isPinned" size="small" type="warning">
							{{ $t('置顶') }}
						</el-tag>
						<el-tag v-if="scope.row.isFixed" size="small" type="info">
							{{ $t('固定') }}
						</el-tag>
						<span
							v-if="
								!scope.row.includeInTotal &&
								!scope.row.isPinned &&
								!scope.row.isFixed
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
			<!-- 上级分类树选择 -->
			<template #slot-parentId="{ scope }">
				<el-tree-select
					v-model="scope.parentId"
					:data="parentTreeOptions"
					node-key="id"
					:props="{
						label: 'categoryName',
						value: 'id',
						children: 'children',
						disabled: 'disabled'
					}"
					check-strictly
					default-expand-all
					filterable
					class="w-full"
					:placeholder="$t('请选择上级分类')"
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
	name: 'ledger-category'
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
import { categoryService, type LedgerCategoryItem, type LedgerIconItem } from '../../service';
import IconLibraryPicker from '../../components/icon-library-picker.vue';

const { t } = useI18n();

const directionOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.direction, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.direction
});
const nodeTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.categoryNodeType, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.categoryNodeType
});
const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.status, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.status
});

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.direction,
		LEDGER_DICT_KEYS.categoryNodeType,
		LEDGER_DICT_KEYS.status
	]);
}

function getIconTypeLabel(value?: LedgerCategoryItem['iconType']) {
	const labels = {
		svg: t('SVG链接'),
		url: t('图片链接')
	};
	return labels[normalizeIconType(value)];
}

function onIconSelect(item: LedgerIconItem, scope: LedgerCategoryItem) {
	scope.icon = item.iconCode || '';
	scope.iconType = normalizeIconType(item.iconType);
}

const parentTreeOptions = ref<LedgerCategoryItem[]>([]);

function buildParentTreeOptions(
	nodes: LedgerCategoryItem[],
	editingId?: number
): LedgerCategoryItem[] {
	const markDisabled = (
		list: LedgerCategoryItem[],
		ancestorDisabled = false
	): LedgerCategoryItem[] => {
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
			categoryName: t('顶级目录'),
			children: markDisabled(nodes || [])
		}
	];
}

async function loadParentTree(direction?: number, editingId?: number) {
	const params = direction ? { direction } : undefined;
	const tree = await categoryService.tree(params);
	parentTreeOptions.value = buildParentTreeOptions(tree || [], editingId);
}

function getRowDepth(row: LedgerCategoryItem & { _level?: number }) {
	if (typeof row._level === 'number') {
		return row._level;
	}
	if (row.level !== undefined && row.level !== null) {
		return Math.max(0, row.level - 1);
	}
	return row.parentId && row.parentId !== 0 ? 1 : 0;
}

function isChildRow(row: LedgerCategoryItem & { _level?: number }) {
	return getRowDepth(row) > 0;
}

function getTreeNameStyle(row: LedgerCategoryItem & { _level?: number }) {
	const depth = getRowDepth(row);
	if (depth <= 0) return undefined;
	const extra = (depth - 1) * 12;
	return {
		paddingLeft: `${12 + extra}px`,
		'--tree-guide-left': `${extra}px`
	};
}

function isLeafRow(
	row: LedgerCategoryItem & { _children?: LedgerCategoryItem[]; hasChildren?: boolean }
) {
	return !row.hasChildren && !(row.children?.length || row._children?.length);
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
	const rows = (Table.value?.data || []) as (LedgerCategoryItem & {
		_children?: LedgerCategoryItem[];
	})[];
	const nextExpanded = !isTreeExpanded.value;

	const walk = (list: (LedgerCategoryItem & { _children?: LedgerCategoryItem[] })[]) => {
		list.forEach(item => {
			const children = item.children?.length ? item.children : item._children;
			if (children?.length) {
				elTable?.toggleRowExpansion?.(item, nextExpanded);
				walk(children as (LedgerCategoryItem & { _children?: LedgerCategoryItem[] })[]);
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
		service: categoryService,
		dict: {
			label: {
				add: t('新增收支分类'),
				update: t('编辑分类')
			}
		},
		onRefresh(params, { render, done }) {
			categoryService
				.list(params)
				.then(res => {
					isTreeExpanded.value = false;
					const rows = (res || []).map((item: LedgerCategoryItem) => ({
						...item,
						id: item.id != null ? Number(item.id) : item.id,
						parentId: item.parentId != null ? Number(item.parentId) : 0,
						level: item.level != null ? Number(item.level) : 1
					}));
					render(rows);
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
			hidden: !categoryService._permission?.add,
			callback(done) {
				append(row);
				done();
			}
		}),
		'edit',
		row => ({
			label: t('删除'),
			hidden: !isLeafRow(row) || !categoryService._permission?.delete,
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
			selectable(row: LedgerCategoryItem) {
				return !row.isSystem;
			}
		},
		{
			prop: 'categoryName',
			label: t('分类名称'),
			align: 'left',
			minWidth: 300,
			fixed: 'left'
		},
		{
			prop: 'direction',
			label: t('收支方向'),
			width: 90,
			dict: directionOptions
		},
		{
			prop: 'nodeType',
			label: t('节点类型'),
			width: 85,
			dict: nodeTypeOptions
		},
		{
			prop: 'categoryCode',
			label: t('分类编码'),
			minWidth: 150,
			showOverflowTooltip: true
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
			prop: 'monthlyBudget',
			label: t('月度预算'),
			width: 120,
			sortable: 'custom'
		},
		{
			prop: 'features',
			label: t('统计属性'),
			minWidth: 175
		},
		{
			prop: 'isSelectable',
			label: t('允许选择'),
			width: 90,
			component: {
				name: 'cl-switch'
			}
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
			width: 245,
			buttons({ scope }) {
				const row = (scope as unknown as { row: LedgerCategoryItem }).row;

				return [
					{
						label: t('新增子级'),
						type: 'success',
						props: { icon: Plus, size: 'small' },
						hidden: !categoryService._permission?.add,
						onClick() {
							append(row);
						}
					},
					'edit',
					{
						label: t('删除'),
						type: 'danger',
						hidden: !isLeafRow(row) || !categoryService._permission?.delete,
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
		draggable: true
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
			prop: 'direction',
			label: t('收支方向'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: directionOptions,
				on: {
					change(val: number) {
						const form = Upsert.value?.form;
						if (form) {
							form.parentId = 0;
							if (val === 2) {
								form.monthlyBudget = null;
								form.overBudgetAlert = false;
							}
						}
						loadParentTree(val, Upsert.value?.mode === 'update' ? form?.id : undefined);
					}
				}
			}
		},
		{
			prop: 'parentId',
			label: t('上级分类'),
			value: 0,
			span: 12,
			component: {
				name: 'slot-parentId'
			}
		},
		{
			prop: 'categoryName',
			label: t('分类名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：餐饮美食、咖啡、工资薪酬')
				}
			}
		},
		{
			prop: 'categoryCode',
			label: t('分类编码'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('选填，预设分类唯一编码')
				}
			}
		},
		{
			prop: 'nodeType',
			label: t('节点类型'),
			value: 3,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: nodeTypeOptions
			}
		},
		{
			prop: 'badgeText',
			label: t('展示标签'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 32,
					placeholder: t('如：核心主业、固定账单')
				}
			}
		},
		{
			prop: 'keywords',
			label: t('匹配关键字'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 255,
					placeholder: t('逗号分隔，如：咖啡,星巴克,瑞幸')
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
			prop: 'monthlyBudget',
			label: t('每月预算限额'),
			span: 12,
			hidden: ({ scope }) => scope.direction === 2,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('留空表示不限额'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'overBudgetAlert',
			label: t('超支提醒'),
			value: false,
			span: 12,
			flex: false,
			hidden: ({ scope }) => scope.direction === 2,
			component: {
				name: 'el-switch'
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
			prop: 'isPinned',
			label: t('快捷记账置顶'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isFixed',
			label: t('固定收支'),
			value: false,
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
		() => ({
			prop: 'userId',
			label: t('所属用户ID'),
			hidden: true,
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					disabled: Upsert.value?.mode === 'update',
					'controls-position': 'right',
					placeholder: t('0 表示系统内置默认分类'),
					class: 'w-full'
				}
			}
		}),
		{
			prop: 'ledgerId',
			label: t('所属账本ID'),
			hidden: true,
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					'controls-position': 'right',
					placeholder: t('0 表示全局通用'),
					class: 'w-full'
				}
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
		const form = Upsert.value?.form;
		await Promise.all([
			loadDictOptions(),
			loadParentTree(
				form?.direction || 1,
				Upsert.value?.mode === 'update' ? form?.id : undefined
			)
		]);
	},

	async onOpened(data) {
		await loadParentTree(
			data?.direction || 1,
			Upsert.value?.mode === 'update' ? data?.id : undefined
		);
	},

	onSubmit(data, { next }) {
		const isExpense = (data.direction ?? 1) === 1;
		const payload: LedgerCategoryItem = {
			ledgerId: data.ledgerId ?? 0,
			parentId: data.parentId ?? 0,
			nodeType: data.nodeType ?? 3,
			direction: data.direction ?? 1,
			categoryCode: data.categoryCode?.trim() ?? '',
			categoryName: data.categoryName?.trim(),
			badgeText: data.badgeText ?? '',
			keywords: data.keywords ?? '',
			icon: data.icon ?? '',
			iconType: normalizeIconType(data.iconType),
			iconColor: data.iconColor || '#006A42',
			iconBgColor: (data.iconBgColor?.trim() || '#FFF1F2').toUpperCase(),
			monthlyBudget:
				isExpense && data.monthlyBudget !== '' && data.monthlyBudget !== undefined
					? data.monthlyBudget
					: null,
			overBudgetAlert: isExpense ? Boolean(data.overBudgetAlert) : false,
			includeInTotal: data.includeInTotal !== false,
			isPinned: Boolean(data.isPinned),
			isFixed: Boolean(data.isFixed),
			isSelectable: data.isSelectable !== false,
			isSystem: data.isSystem ?? true,
			sortOrder: data.sortOrder ?? 0,
			status: data.status ?? 1,
			remark: data.remark ?? ''
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		} else {
			payload.userId = data.userId ?? 0;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('categoryName')]
});

// 新增子级分类
function append(row: LedgerCategoryItem) {
	const nextNodeType = Math.min((row.nodeType ?? row.level ?? 1) + 1, 3);
	Crud.value?.rowAppend({
		parentId: row.id ?? 0,
		direction: row.direction ?? 1,
		nodeType: nextNodeType,
		userId: row.userId ?? 0,
		ledgerId: row.ledgerId ?? 0,
		iconType: 'svg',
		iconColor: row.iconColor || '#006A42',
		iconBgColor: row.iconBgColor || '#FFF1F2',
		monthlyBudget: null,
		overBudgetAlert: false,
		includeInTotal: true,
		isPinned: false,
		isFixed: false,
		isSelectable: true,
		isSystem: true,
		sortOrder: 0,
		status: 1
	});
}

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss" scoped>
:deep(.el-table__indent) {
	display: none !important;
}

:deep(.el-table__row--level-1) {
	background-color: var(--el-fill-color-blank);

	> td.el-table__cell {
		background-color: color-mix(in srgb, var(--el-fill-color-lighter) 55%, transparent);
	}
}

:deep(.el-table__row--level-2) {
	background-color: var(--el-fill-color-blank);

	> td.el-table__cell {
		background-color: color-mix(in srgb, var(--el-fill-color-light) 45%, transparent);
	}
}

:deep(.el-table__row--level-3),
:deep(.el-table__row--level-4),
:deep(.el-table__row--level-5),
:deep(.el-table__row--level-6) {
	background-color: var(--el-fill-color-blank);

	> td.el-table__cell {
		background-color: color-mix(in srgb, var(--el-fill-color-light) 65%, transparent);
	}
}

.category-name {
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

		.category-name__title {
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

.category-icon {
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

.budget-cell {
	display: flex;
	flex-direction: column;
	align-items: center;
	line-height: 1.3;

	&__amount {
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
}

.category-tags {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 4px;
}

.icon-field,
.color-field {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
}
</style>
