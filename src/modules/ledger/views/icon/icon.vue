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
				:options="sceneOptions"
				prop="scene"
				:width="160"
				:placeholder="$t('适用场景')"
			/>
			<cl-select
				:options="groupOptions"
				prop="groupName"
				:width="160"
				:placeholder="$t('分组标签')"
			/>
			<cl-select
				:options="iconTypeOptions"
				prop="iconType"
				:width="160"
				:placeholder="$t('图标类型')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('状态')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、标识、分组')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 图标预览 -->
				<template #column-preview="{ scope }">
					<div class="icon-preview-wrap">
						<span class="icon-preview">
							<cl-svg
								v-if="
									!isImageIcon(scope.row.iconCode, scope.row.iconType) &&
									scope.row.iconType === 'svg' &&
									scope.row.iconCode
								"
								:name="scope.row.iconCode"
								:size="18"
							/>
							<el-image
								v-else-if="isImageIcon(scope.row.iconCode, scope.row.iconType)"
								:src="scope.row.iconCode"
								:preview-src-list="[scope.row.iconCode]"
								preview-teleported
							hide-on-click-modal
								fit="contain"
								class="icon-preview__img"
							/>
							<span v-else class="icon-preview__text">
								{{ scope.row.iconCode || scope.row.iconName?.slice(0, 1) || '' }}
							</span>
						</span>
					</div>
				</template>

				<template #column-iconType="{ scope }">
					<el-tag
						size="small"
						:type="
							normalizeIconType(scope.row.iconType) === 'svg' ? 'success' : 'warning'
						"
					>
						{{
							normalizeIconType(scope.row.iconType) === 'svg'
								? $t('SVG链接')
								: $t('图片链接')
						}}
					</el-tag>
				</template>

				<!-- 分组标签 -->
				<template #column-groupName="{ scope }">
					<el-tag size="small" effect="plain">
						{{ getGroupLabel(scope.row.groupName) }}
					</el-tag>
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
			<!-- 分组标签（数据源来自字典库） -->
			<template #slot-groupName="{ scope }">
				<el-select
					v-model="scope.groupName"
					filterable
					clearable
					class="w-full"
					:placeholder="$t('请选择分组标签')"
				>
					<el-option
						v-for="item in groupOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					/>
				</el-select>
			</template>

			<template #slot-iconLabel="{ scope }">
				<span class="icon-field-label">{{ $t('图标') }}</span>
				<el-button
					v-if="scope.iconCode && !iconUploading"
					class="icon-field-remove"
					text
					type="danger"
					size="small"
					@click.prevent="removeIcon(scope)"
				>
					{{ $t('移除图标') }}
				</el-button>
			</template>

			<template #slot-iconCode="{ scope }">
				<icon-upload
					v-model="scope.iconCode"
					:icon-type="normalizeIconType(scope.iconType)"
					@uploading-change="iconUploading = $event"
				/>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-icon'
});

import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import IconUpload from '../../components/icon-upload.vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import { useDeleteConfirm } from '/@/hpwtop/hooks/use-delete-confirm';
import { isImageIcon, normalizeIconType } from '../../hooks/icon';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import { iconService, type LedgerIconItem } from '../../service';

const { t } = useI18n();
const iconUploading = ref(false);
const confirmDelete = useDeleteConfirm();

async function removeIcon(scope: { iconCode?: string }) {
	const icon = scope.iconCode;
	if (await confirmDelete(t('确认移除当前图标吗？'))) {
		if (scope.iconCode === icon) scope.iconCode = '';
	}
}

const sceneOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.iconScene, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.iconScene
});
const groupOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.iconGroup);
const iconTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.iconType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.iconType
});
const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.status, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.status
});

function getGroupLabel(value?: string) {
	if (!value) return t('其他');
	const matched = groupOptions.value.find(item => item.value === value);
	return matched?.label || value;
}

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.iconScene,
		LEDGER_DICT_KEYS.iconGroup,
		LEDGER_DICT_KEYS.iconType,
		LEDGER_DICT_KEYS.status
	]);
}

function formatTime(value?: string) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : value;
}

// cl-crud
const Crud = useCrud(
	{
		service: iconService,
		dict: {
			label: {
				add: t('新增图标'),
				update: t('编辑')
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
			width: 55
		},
		{
			type: 'index',
			label: t('序号'),
			width: 60,
			align: 'center'
		},
		{
			prop: 'preview',
			label: t('预览'),
			width: 80
		},
		{
			prop: 'iconName',
			label: t('图标名称'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			prop: 'iconCode',
			label: t('图标'),
			width: 180,
			showOverflowTooltip: true
		},
		{
			prop: 'scene',
			label: t('适用场景'),
			width: 180,
			dict: sceneOptions,
			sortable: 'custom'
		},
		{
			prop: 'groupName',
			label: t('分组标签'),
			width: 180,
			sortable: 'custom'
		},
		{
			prop: 'iconType',
			label: t('图标类型'),
			width: 180,
			dict: iconTypeOptions
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 180,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序'),
			width: 180,
			sortable: 'custom'
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			width: 180,
			showOverflowTooltip: true,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 180
		}
	]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '720px',
		draggable: true,
		class: 'ledger-icon-upsert-dialog'
	},
	props: {
		labelWidth: '100px'
	},
	items: [
		{
			prop: 'iconCode',
			label: t('图标'),
			renderLabel: 'slot-iconLabel',
			span: 24,
			required: true,
			component: {
				name: 'slot-iconCode'
			}
		},
		{
			prop: 'iconType',
			label: t('图标类型'),
			value: 'svg',
			span: 12,
			required: true,
			hook: {
				bind(value) {
					return normalizeIconType(value);
				}
			},
			component: {
				name: 'el-select',
				options: iconTypeOptions,
				props: { class: 'w-full', placeholder: t('请选择图标类型') }
			}
		},
		{
			prop: 'scene',
			label: t('适用场景'),
			value: 'expense',
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: sceneOptions,
				props: { class: 'w-full', placeholder: t('请选择适用场景') }
			}
		},
		{
			prop: 'iconName',
			label: t('图标名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('请输入图标名称，如：餐饮')
				}
			}
		},
		{
			prop: 'groupName',
			label: t('分组标签'),
			value: '其他',
			span: 12,
			required: true,
			component: {
				name: 'slot-groupName'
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
				options: statusOptions,
				props: { class: 'w-full', placeholder: t('请选择状态') }
			}
		}
	],

	async onOpen() {
		if (Upsert.value?.mode === 'add' && !Upsert.value?.form?.iconType) {
			Upsert.value?.setForm('iconType', 'svg');
		}
		await loadDictOptions();
	},

	onSubmit(data, { next, done }) {
		if (iconUploading.value) {
			ElMessage.warning(t('请等待图标上传完成'));
			done();
			return;
		}
		const payload: LedgerIconItem = {
			scene: data.scene || 'expense',
			groupName: data.groupName?.trim() || '其他',
			iconName: data.iconName?.trim(),
			iconCode: data.iconCode?.trim(),
			iconType: normalizeIconType(data.iconType),
			sortOrder: data.sortOrder ?? 0,
			status: data.status ?? 1
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload).catch(() => {
			done();
		});
	},

	plugins: [Plugins.Form.setFocus('iconName')]
});

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss">
.ledger-icon-upsert-dialog {
	.el-form-item__label-wrap:has(.icon-field-label) {
		width: 100%;
		margin-left: 0 !important;
	}

	.el-form-item__label:has(.icon-field-label) {
		position: relative;
		display: flex !important;
		align-items: center;
		width: 100% !important;
		padding-right: 76px;
		box-sizing: border-box;
	}

	.icon-field-remove {
		position: absolute;
		top: 50%;
		right: 0;
		transform: translateY(-50%);
		padding: 0 2px;
		height: auto;
	}
}
</style>

<style lang="scss" scoped>

.icon-preview-wrap {
	display: flex;
	align-items: center;
	justify-content: center;
}

.icon-preview {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	border-radius: 8px;
	background-color: var(--el-fill-color-light);
	color: var(--el-color-primary);
	flex-shrink: 0;
	overflow: hidden;

	&__img {
		width: 24px;
		height: 24px;
		object-fit: contain;
	}

	&__text {
		font-size: 13px;
		font-weight: 600;
		line-height: 1;
		padding: 0 4px;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}
</style>
