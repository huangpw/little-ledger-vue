<template>
	<cl-crud ref="Crud">
		<cl-row>
			<!-- 新增按钮 -->
			<cl-add-btn>
				<cl-svg name="plus" class="mr-[5px]" />
				{{ $t('新增') }}
			</cl-add-btn>

			<!-- 删除 -->
			<cl-multi-delete-btn>
				<cl-svg name="delete" class="mr-[5px]" />
				{{ $t('删除') }}
			</cl-multi-delete-btn>

			<!-- 刷新按钮 -->
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>

			<!-- 展开 / 折叠 -->
			<el-button :icon="isTreeExpanded ? ArrowUp : ArrowDown" @click="toggleExpandAll">
				{{ isTreeExpanded ? $t('折叠') : $t('展开') }}
			</el-button>

			<cl-flex1 />

			<!-- 导入 -->
			<menu-imp />

			<!-- 导出 -->
			<menu-exp :data="Table?.data" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table" :indent="12" @expand-change="onExpandChange">
				<!-- 名称 -->
				<template #column-name="{ scope }">
					<div
						class="menu-name"
						:class="{ 'is-child': isChildRow(scope.row) }"
						:style="getTreeNameStyle(scope.row)"
					>
						<span class="menu-name__title">{{ scope.row.name }}</span>
					</div>
				</template>

				<!-- 图标 -->
				<template #column-icon="{ scope }">
					<cl-svg :name="scope.row.icon" :size="16" />
				</template>

				<!-- 是否显示 -->
				<template #column-isShow="{ scope }">
					<cl-switch
						v-if="scope.row.type != 2"
						v-model="scope.row.isShow"
						:scope="scope.row"
						:column="scope.column"
					/>

					<span v-else></span>
				</template>

				<!-- 图标 -->
				<template #column-keepAlive="{ scope }">
					<cl-switch
						v-if="scope.row.type == 1"
						v-model="scope.row.keepAlive"
						:scope="scope.row"
						:column="scope.column"
					/>

					<span v-else></span>
				</template>

				<!-- 路由 -->
				<template #column-router="{ scope }">
					<el-link v-if="scope.row.type == 1" type="success" :href="scope.row.router">{{
						scope.row.router
					}}</el-link>
					<span v-else>{{ scope.row.router }}</span>
				</template>
			</cl-table>
		</cl-row>

		<!-- 新增、编辑 -->
		<cl-upsert ref="Upsert">
			<template #slot-parentId="{ scope }">
				<cl-menu-select v-model="scope.parentId" :type="scope.type" />
			</template>

			<template #slot-perms="{ scope }">
				<!-- 选择权限 -->
				<cl-menu-perms v-model="scope.perms" />
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue';

import { Plugins } from '/#/crud';
import { useStore } from '/$/base/store';
import { useHpwtop } from '/@/hpwtop';
import { useI18n } from 'vue-i18n';

import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ArrowDown, ArrowUp, Plus } from '@element-plus/icons-vue';

import MenuExp from './components/exp.vue';
import MenuImp from './components/imp.vue';

defineOptions({
	name: 'sys-menu'
});

const { service } = useHpwtop();
const { menu } = useStore();
const { t } = useI18n();

const options = reactive({
	type: [
		{
			label: t('目录'),
			value: 0,
			type: 'warning'
		},
		{
			label: t('菜单'),
			value: 1,
			type: 'success'
		},
		{
			label: t('权限'),
			value: 2,
			type: 'danger'
		}
	]
});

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
	const rows = (Table.value?.data || []) as (Eps.BaseSysMenuEntity & {
		children?: Eps.BaseSysMenuEntity[];
		_children?: Eps.BaseSysMenuEntity[];
	})[];
	const nextExpanded = !isTreeExpanded.value;

	const walk = (
		list: (Eps.BaseSysMenuEntity & {
			children?: Eps.BaseSysMenuEntity[];
			_children?: Eps.BaseSysMenuEntity[];
		})[]
	) => {
		list.forEach(item => {
			const children = item.children?.length ? item.children : item._children;
			if (children?.length) {
				elTable?.toggleRowExpansion?.(item, nextExpanded);
				walk(children as any[]);
			}
		});
	};

	walk(rows);
	isTreeExpanded.value = nextExpanded;
}

function getRowDepth(row: Eps.BaseSysMenuEntity & { _level?: number }) {
	if (typeof row._level === 'number') {
		return row._level;
	}
	return row.parentId && row.parentId !== 0 ? 1 : 0;
}

function isChildRow(row: Eps.BaseSysMenuEntity & { _level?: number }) {
	return getRowDepth(row) > 0;
}

function getTreeNameStyle(row: Eps.BaseSysMenuEntity & { _level?: number }) {
	const depth = getRowDepth(row);
	if (depth <= 0) return undefined;
	const extra = (depth - 1) * 12;
	return {
		paddingLeft: `${12 + extra}px`,
		'--tree-guide-left': `${extra}px`
	};
}

// cl-table
const Table = useTable({
	props: {
		indent: 12
	},
	contextMenu: [
		row => {
			return {
				label: t('新增'),
				hidden: !(row.type != 2 && service.base.sys.user._permission.add),
				callback(done) {
					append(row);
					done();
				}
			};
		},
		'update',
		'delete',
		row => {
			return {
				label: t('权限'),
				hidden: !(row.type != 2 && service.base.sys.user._permission.add),
				callback(done) {
					addPermission(row);
					done();
				}
			};
		}
	],
	columns: [
		{
			type: 'selection'
		},
		{
			prop: 'name',
			label: t('名称'),
			align: 'left',
			minWidth: 280,
			fixed: 'left'
		},
		{
			prop: 'isShow',
			label: t('是否显示'),
			width: 100
		},
		{
			prop: 'icon',
			label: t('图标'),
			width: 100
		},
		{
			prop: 'type',
			label: t('类型'),
			width: 110,
			dict: options.type
		},
		{
			prop: 'router',
			label: t('节点路由'),
			minWidth: 170
		},
		{
			prop: 'keepAlive',
			label: t('路由缓存'),
			width: 100
		},
		{
			prop: 'viewPath',
			label: t('文件路径'),
			minWidth: 200,
			showOverflowTooltip: true
		},
		{
			prop: 'perms',
			label: t('权限'),
			headerAlign: 'center',
			minWidth: 300,
			component: {
				name: 'cl-dict'
			}
		},
		{
			prop: 'orderNum',
			label: t('排序号'),
			width: 100,
			fixed: 'right',
			sortable: 'asc'
		},
		{
			prop: 'updateTime',
			label: t('更新时间'),
			sortable: 'custom',
			width: 170
		},
		{
			type: 'op',
			width: 250,
			buttons({ scope }) {
				return [
					{
						label: t('新增'),
						type: 'success',
						props: { icon: Plus, size: 'small' },
						hidden: !(service.base.sys.menu._permission.add && scope.row.type != 2),
						onClick({ scope }) {
							append(scope.row);
						}
					},
					'edit',
					'delete'
				];
			}
		}
	],
	plugins: [Plugins.Table.toTree()]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '800px',
		draggable: true
	},
	onOpen() {
		if (Upsert.value?.mode === 'add') {
			Upsert.value.setTitle(t('新增菜单'));
		} else if (Upsert.value?.mode === 'update') {
			Upsert.value.setTitle(t('编辑菜单'));
		}
	},
	items: [
		{
			prop: 'icon',
			label: t('图标'),
			hidden: ({ scope }) => scope.type == 2,
			component: {
				name: 'cl-menu-icon',
				props: {
					showIcon: true
				}
			}
		},
		{
			prop: 'type',
			value: 0,
			label: t('节点类型'),
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: options.type
			}
		},
		{
			prop: 'name',
			label: t('节点名称'),
			component: {
				name: 'el-input'
			},
			required: true
		},
		{
			prop: 'parentId',
			label: t('上级节点'),
			hook: {
				submit(value) {
					return value || null;
				}
			},
			component: {
				name: 'slot-parentId'
			}
		},
		{
			prop: 'router',
			label: t('节点路由'),
			hidden: ({ scope }) => scope.type != 1,
			component: {
				name: 'el-input',
				props: {
					placeholder: t('请输入节点路由，如：/test')
				}
			}
		},
		{
			prop: 'keepAlive',
			value: true,
			label: t('路由缓存'),
			hidden: ({ scope }) => scope.type != 1,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: [
					{
						label: t('开启'),
						value: true
					},
					{
						label: t('关闭'),
						value: false
					}
				]
			}
		},
		{
			prop: 'isShow',
			label: t('是否显示'),
			value: true,
			hidden: ({ scope }) => scope.type == 2,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'viewPath',
			label: t('文件路径'),
			hidden: ({ scope }) => scope.type != 1,
			component: {
				name: 'cl-menu-file'
			}
		},
		{
			prop: 'orderNum',
			label: t('排序号'),
			component: {
				name: 'el-input-number',
				props: {
					placeholder: t('请填写排序号'),
					min: 0,
					max: 99,
					'controls-position': 'right'
				}
			}
		},
		{
			prop: 'perms',
			label: '权限',
			hidden: ({ scope }) => scope.type != 2,
			component: {
				name: 'slot-perms'
			}
		}
	],
	plugins: [Plugins.Form.setFocus('name')]
});

// cl-crud
const Crud = useCrud(
	{
		service: service.base.sys.menu,
		onRefresh(params, { render }) {
			service.base.sys.menu.list(params).then(res => {
				isTreeExpanded.value = false;
				menu.get();
				render(res);
			});
		}
	},
	app => {
		app.refresh({
			prop: 'orderNum',
			order: 'asc'
		});
	}
);

// 子集新增
function append({ type = 0, id }: Eps.BaseSysMenuEntity) {
	Crud.value?.rowAppend({
		parentId: id,
		parentType: type,
		type: type + 1,
		keepAlive: true,
		isShow: true
	});
}

// 设置权限
function addPermission({ id }: Eps.BaseSysMenuEntity) {
	Crud.value?.rowAppend({
		parentId: id,
		type: 2
	});
}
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

.menu-name {
	display: inline-flex;
	align-items: center;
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

		.menu-name__title {
			font-weight: 400;
		}
	}

	&__title {
		font-weight: 600;
	}
}
</style>
