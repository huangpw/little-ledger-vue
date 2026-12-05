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
			<cl-search-key :placeholder="$t('搜索名称')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table" />
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<cl-upsert ref="Upsert">
			<template #slot-relevance="{ scope }">
				<div>
					<el-row>
						<cl-switch v-model="scope.relevance" />

						<span
							:style="{
								marginLeft: '10px',
								fontSize: '12px'
							}"
						>
							{{ t('是否关联上下级') }}
						</span>
					</el-row>

					<cl-dept-check
						v-model="scope.departmentIdList"
						:check-strictly="scope.relevance == 0"
					/>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'sys-role'
});

import { computed, onMounted } from 'vue';
import { useTable, useUpsert, useCrud } from '@cool-vue/crud';
import { useHpwtop } from '/@/hpwtop';
import { useI18n } from 'vue-i18n';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '/$/ledger/hooks/dict';

const { t } = useI18n();
const { service } = useHpwtop();

const allDataScopeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.roleDataScope, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.roleDataScope
});

// 暂先隐藏 2=部门及子部门数据、3=本部门数据、5=自定义部门数据，仅保留 1=全部数据 与 4=本人数据
const ENABLED_DATA_SCOPES = new Set([
	1,
	// 2, // 部门及子部门数据
	// 3, // 本部门数据
	4
	// 5  // 自定义部门数据
]);
const dataScopeOptions = computed(() =>
	allDataScopeOptions.value.filter(item => ENABLED_DATA_SCOPES.has(Number(item.value)))
);

// cl-crud
const Crud = useCrud({ service: service.base.sys.role }, app => {
	app.refresh();
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '800px'
	},

	items: [
		{
			prop: 'name',
			label: t('名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input'
			}
		},
		{
			prop: 'label',
			label: t('标识'),
			span: 12,
			required: true,
			component: {
				name: 'el-input'
			}
		},
		{
			prop: 'dataScope',
			label: t('数据权限'),
			value: 4,
			span: 24,
			required: true,
			hook: {
				bind(value) {
					return value ?? 4;
				}
			},
			component: {
				name: 'el-select',
				options: dataScopeOptions,
				props: {
					placeholder: t('请选择数据权限范围'),
					class: 'w-full'
				},
				on: {
					change(val: number) {
						if (val !== 5 && Upsert.value?.form) {
							Upsert.value.form.departmentIdList = [];
						}
					}
				}
			}
		},
		{
			label: t('自定义部门'),
			prop: 'relevance',
			value: 1,
			hidden: ({ scope }) => scope.dataScope !== 5,
			component: {
				name: 'slot-relevance'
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
					rows: 3
				}
			}
		},
		{
			label: t('功能权限'),
			prop: 'menuIdList',
			value: [],
			component: {
				name: 'cl-menu-check'
			}
		}
	],

	async onOpen() {
		await refreshLedgerDict([LEDGER_DICT_KEYS.roleDataScope]);
	},

	onSubmit(data, { next }) {
		const dataScope = data.dataScope ?? 4;
		next({
			...data,
			dataScope,
			departmentIdList: dataScope === 5 ? data.departmentIdList || [] : []
		});
	}
});

// cl-table
const Table = useTable({
	columns: [
		{
			type: 'selection',
			width: 60,
			selectable(row: Eps.BaseSysRoleEntity) {
				return row.id != 1 && row.label !== 'SUPER_ADMIN';
			}
		},
		{
			type: 'index',
			label: t('序号'),
			width: 60,
			align: 'center'
		},
		{
			prop: 'name',
			label: t('名称'),
			minWidth: 150
		},
		{
			prop: 'label',
			label: t('标识'),
			minWidth: 120
		},
		{
			prop: 'dataScope',
			label: t('数据权限'),
			minWidth: 145,
			dict: dataScopeOptions
		},
		{
			prop: 'remark',
			label: t('备注'),
			showOverflowTooltip: true,
			minWidth: 150
		},
		{
			prop: 'createTime',
			label: t('创建时间'),
			sortable: 'desc',
			minWidth: 170
		},
		{
			prop: 'updateTime',
			label: t('更新时间'),
			sortable: 'custom',
			minWidth: 170
		},
		{
			type: 'op',
			buttons({ scope }) {
				return scope.row.id == 1 || scope.row.label === 'SUPER_ADMIN'
					? []
					: ['edit', 'delete'];
			}
		}
	]
});

onMounted(() => {
	refreshLedgerDict([LEDGER_DICT_KEYS.roleDataScope]);
});
</script>
