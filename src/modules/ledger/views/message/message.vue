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
				:options="msgTypeOptions"
				prop="msgType"
				:width="160"
				:placeholder="$t('消息类型')"
			/>
			<cl-select
				:options="targetScopeOptions"
				prop="targetScope"
				:width="160"
				:placeholder="$t('发送范围')"
			/>
			<cl-select
				:options="publishStatusOptions"
				prop="publishStatus"
				:width="160"
				:placeholder="$t('发布状态')"
			/>
			<cl-search-key :placeholder="$t('搜索标题、正文、跳转路径')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 消息标题与图标预览 -->
				<template #column-title="{ scope }">
					<div class="msg-title-cell">
						<span
							class="msg-icon"
							:style="{
								color: scope.row.iconColor || '#006A42',
								backgroundColor: scope.row.iconBgColor || '#FFF1F2'
							}"
						>
							<ledger-icon
								:value="scope.row.icon"
								:color="scope.row.iconColor || '#006A42'"
								:size="15"
								:image-size="18"
							>
								<span class="msg-icon__text">
									{{ scope.row.title?.slice(0, 1) || '消' }}
								</span>
							</ledger-icon>
						</span>

						<div class="msg-title-cell__body">
							<div class="msg-title-cell__title">{{ scope.row.title }}</div>
							<div class="msg-title-cell__content">{{ scope.row.content }}</div>
						</div>
					</div>
				</template>

				<!-- 跳转配置 -->
				<template #column-jumpType="{ scope }">
					<div class="msg-jump">
						<el-tag
							size="small"
							:type="getJumpTypeTagType(scope.row.jumpType)"
							effect="light"
						>
							{{ getJumpTypeLabel(scope.row.jumpType) }}
						</el-tag>
						<div
							v-if="scope.row.jumpUrl"
							class="msg-jump__url"
							:title="scope.row.jumpUrl"
						>
							{{ scope.row.jumpUrl }}
						</div>
					</div>
				</template>

				<!-- 关联业务ID -->
				<template #column-bizId="{ scope }">
					<span v-if="scope.row.bizId != null">#{{ scope.row.bizId }}</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 发布时间 -->
				<template #column-publishTime="{ scope }">
					<span>{{ formatDateTime(scope.row.publishTime) }}</span>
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
			<!-- 图标上传或标识 -->
			<template #slot-icon="{ scope }">
				<div class="icon-field">
					<cl-upload
						:model-value="isImageUrl(scope.icon) ? scope.icon : ''"
						type="file"
						accept="image/*"
						:show-file-list="false"
						:multiple="false"
						:limit="1"
						@update:model-value="val => onIconUploadChange(val, scope)"
					>
						<span
							class="msg-icon msg-icon--preview"
							:title="$t('上传图标')"
							:style="{ backgroundColor: scope.iconBgColor || '#FFF1F2' }"
						>
							<ledger-icon
								:value="scope.icon"
								:color="scope.iconColor || '#006A42'"
								:size="28"
								:image-size="48"
							>
								<span>{{ scope.title?.slice(0, 1) || '消' }}</span>
							</ledger-icon>
						</span>
					</cl-upload>
					<el-input
						v-model="scope.icon"
						clearable
						maxlength="128"
						class="flex-1"
						:placeholder="$t('可上传图标或输入图标标识（留空则按消息类型兜底）')"
					/>
				</div>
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
	name: 'ledger-message'
});

import { onMounted } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import LedgerIcon from '../../components/ledger-icon.vue';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import { messageService, type LedgerMessageItem } from '../../service';

const { t } = useI18n();

const msgTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.msgType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.msgType
});
const targetScopeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.msgTargetScope, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.msgTargetScope
});
const jumpTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.msgJumpType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.msgJumpType
});
const publishStatusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.msgPublishStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.msgPublishStatus
});

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.msgType,
		LEDGER_DICT_KEYS.msgTargetScope,
		LEDGER_DICT_KEYS.msgJumpType,
		LEDGER_DICT_KEYS.msgPublishStatus
	]);
}

function isImageUrl(value?: string) {
	return Boolean(value && /^(https?:\/\/|\/|data:image\/)/i.test(value.trim()));
}

function onIconUploadChange(value: string | string[], scope: LedgerMessageItem) {
	const url = Array.isArray(value) ? value[0] || '' : value || '';
	scope.icon = url;
}

function getJumpTypeLabel(jumpType?: string) {
	const found = jumpTypeOptions.value.find(item => item.value === jumpType);
	if (found) return found.label;
	const fallback: Record<string, string> = {
		none: '不跳转',
		page: '普通页',
		tab: 'Tab页',
		webview: '外链H5'
	};
	return fallback[jumpType || 'none'] || jumpType || '-';
}

function getJumpTypeTagType(jumpType?: string): any {
	return (
		LEDGER_TAG_TYPE_MAPS.msgJumpType[
			jumpType as keyof typeof LEDGER_TAG_TYPE_MAPS.msgJumpType
		] || 'info'
	);
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

// cl-crud
const Crud = useCrud(
	{
		service: messageService,
		dict: {
			label: {
				add: t('新增'),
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
			prop: 'title',
			label: t('消息内容'),
			align: 'left',
			minWidth: 260,
			fixed: 'left'
		},
		{
			prop: 'msgType',
			label: t('消息类型'),
			width: 110,
			dict: msgTypeOptions,
			sortable: 'custom'
		},
		{
			prop: 'targetScope',
			label: t('发送范围'),
			width: 105,
			dict: targetScopeOptions,
			sortable: 'custom'
		},
		{
			prop: 'jumpType',
			label: t('跳转配置'),
			minWidth: 185
		},
		{
			prop: 'bizId',
			label: t('业务ID'),
			width: 95
		},
		{
			prop: 'publishStatus',
			label: t('发布状态'),
			width: 100,
			dict: publishStatusOptions,
			sortable: 'custom'
		},
		{
			prop: 'publishTime',
			label: t('发布时间'),
			minWidth: 150,
			sortable: 'custom'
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
		width: '50%',
		draggable: true
	},
	props: {
		labelWidth: '105px'
	},
	items: [
		{
			prop: 'icon',
			label: t('图标标识'),
			span: 24,
			component: {
				name: 'slot-icon'
			}
		},
		{
			prop: 'msgType',
			label: t('消息类型'),
			value: 'system',
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: msgTypeOptions,
				props: {
					placeholder: t('请选择消息类型')
				}
			}
		},
		{
			prop: 'targetScope',
			label: t('发送范围'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: targetScopeOptions
			}
		},
		{
			prop: 'title',
			label: t('消息标题'),
			span: 24,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 100,
					showWordLimit: true,
					placeholder: t('如：新一月预算提醒')
				}
			}
		},
		{
			prop: 'content',
			label: t('消息正文'),
			span: 24,
			required: true,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 500,
					showWordLimit: true,
					placeholder: t('请输入消息正文内容')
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
			prop: 'jumpType',
			label: t('跳转方式'),
			value: 'none',
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: jumpTypeOptions,
				on: {
					change(val: string) {
						const form = Upsert.value?.form;
						if (form && val === 'none') {
							form.jumpUrl = '';
							form.jumpParamsText = '{}';
						}
					}
				}
			}
		},
		{
			prop: 'jumpUrl',
			label: t('跳转路径'),
			span: 24,
			hidden: ({ scope }) => !scope.jumpType || scope.jumpType === 'none',
			component: {
				name: 'el-input',
				props: {
					maxlength: 255,
					clearable: true,
					placeholder: t('如：/pkg/manage/budget/index 或 https://...')
				}
			}
		},
		{
			prop: 'jumpParamsText',
			label: t('跳转参数'),
			value: '{}',
			span: 24,
			hidden: ({ scope }) => !scope.jumpType || scope.jumpType === 'none',
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 2,
					placeholder: t('JSON 对象，如 {"month":"2026-12"}')
				}
			}
		},
		{
			prop: 'bizId',
			label: t('关联业务ID'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('选填，用于业务溯源或防重'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'publishStatus',
			label: t('发布状态'),
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: publishStatusOptions
			}
		},
		{
			prop: 'publishTime',
			label: t('发布时间'),
			span: 12,
			component: {
				name: 'el-date-picker',
				props: {
					type: 'datetime',
					format: 'YYYY-MM-DD HH:mm:ss',
					valueFormat: 'YYYY-MM-DDTHH:mm:ssZ',
					class: 'w-full'
				}
			}
		}
	],

	async onOpen() {
		await loadDictOptions();
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			if (!form.publishTime) {
				form.publishTime = dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
			}
			if (!form.jumpParamsText) {
				form.jumpParamsText = '{}';
			}
		}
	},

	async onOpened(data) {
		if (data?.publishTime) {
			data.publishTime = dayjs(data.publishTime).format('YYYY-MM-DDTHH:mm:ssZ');
		}
		data.jumpParamsText =
			data?.jumpParams && typeof data.jumpParams === 'object'
				? JSON.stringify(data.jumpParams, null, 2)
				: '{}';
	},

	onSubmit(data, { next, done }) {
		const jumpType = data.jumpType || 'none';
		let jumpParams: Record<string, any> = {};
		if (jumpType !== 'none' && data.jumpParamsText && data.jumpParamsText.trim()) {
			try {
				const parsed = JSON.parse(data.jumpParamsText.trim());
				if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
					ElMessage.error(t('跳转参数必须为合法的 JSON 对象'));
					done();
					return;
				}
				jumpParams = parsed;
			} catch {
				ElMessage.error(t('跳转参数 JSON 格式不正确'));
				done();
				return;
			}
		}

		const publishTime = data.publishTime
			? dayjs(data.publishTime).format('YYYY-MM-DDTHH:mm:ssZ')
			: dayjs().format('YYYY-MM-DDTHH:mm:ssZ');

		const payload: LedgerMessageItem = {
			msgType: data.msgType,
			title: data.title?.trim(),
			content: data.content?.trim(),
			icon: data.icon?.trim() ?? '',
			iconColor: data.iconColor?.trim() || '#006A42',
			iconBgColor: (data.iconBgColor?.trim() || '#FFF1F2').toUpperCase(),
			targetScope: data.targetScope ?? 1,
			jumpType,
			jumpUrl: jumpType === 'none' ? '' : (data.jumpUrl?.trim() ?? ''),
			jumpParams: jumpType === 'none' ? {} : jumpParams,
			bizId: data.bizId || null,
			publishStatus: data.publishStatus ?? 1,
			publishTime
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('title')]
});

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss" scoped>
.msg-icon.msg-icon--preview {
	width: 64px;
	height: 64px;
	flex-shrink: 0;
}

.msg-title-cell {
	display: flex;
	align-items: center;
	gap: 10px;

	&__body {
		min-width: 0;
		flex: 1;
		line-height: 1.4;
	}

	&__title {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__content {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.msg-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 30px;
	height: 30px;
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

.msg-jump {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 3px;

	&__url {
		max-width: 170px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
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
