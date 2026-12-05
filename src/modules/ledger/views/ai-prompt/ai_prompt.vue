<template>
	<cl-crud ref="Crud">
		<!-- 状态页签：全部 / 已启用 / 已停用 -->
		<div class="prompt-tabs-bar">
			<el-tabs v-model="activeTab" class="prompt-tabs" @tab-change="onTabChange">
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
						<span>{{ $t('已启用') }}</span>
						<el-tag size="small" type="success" effect="plain" class="ml-[6px]">
							{{ summary.enabledCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="0">
					<template #label>
						<span>{{ $t('已停用') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.disabledCount }}
						</el-tag>
					</template>
				</el-tab-pane>
			</el-tabs>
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

			<cl-search-key :placeholder="$t('搜索场景编码、名称、模型、备注')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 名称与编码 -->
				<template #column-promptName="{ scope }">
					<div class="prompt-title">
						<div class="prompt-title__name">{{ scope.row.promptName }}</div>
						<el-tag size="small" type="primary" effect="plain" class="mt-[3px]">
							{{ scope.row.promptCode }}
						</el-tag>
					</div>
				</template>

				<!-- 指定模型 -->
				<template #column-modelName="{ scope }">
					<el-tag v-if="scope.row.modelName" size="small" type="info" effect="light">
						{{ scope.row.modelName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">
						{{ $t('系统默认') }}
					</span>
				</template>

				<!-- 温度 -->
				<template #column-temperature="{ scope }">
					<span class="tabular-nums">
						{{ Number(scope.row.temperature ?? 0.2).toFixed(2) }}
					</span>
				</template>

				<!-- 系统提示词摘要 -->
				<template #column-systemPrompt="{ scope }">
					<div class="prompt-preview" :title="scope.row.systemPrompt">
						{{ scope.row.systemPrompt || '-' }}
					</div>
				</template>

				<!-- 用户提示词摘要 -->
				<template #column-userPrompt="{ scope }">
					<div class="prompt-preview" :title="scope.row.userPrompt">
						{{ scope.row.userPrompt || '-' }}
					</div>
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
		<cl-upsert ref="Upsert" />
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-ai-prompt'
});

import { onMounted, ref } from 'vue';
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
	aiPromptService,
	type LedgerAiPromptItem,
	type LedgerAiPromptSummary
} from '../../service';

const { t } = useI18n();

const BUILTIN_PROMPT_CODES = new Set(['bill_ocr', 'wish_item_recognize', 'wish_link_parse']);
const activeTab = ref<string>('all');
const summary = ref<LedgerAiPromptSummary>({
	totalCount: 0,
	enabledCount: 0,
	disabledCount: 0
});

const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.status, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.status
});

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

function currentTabStatus(): number | undefined {
	return activeTab.value === 'all' ? undefined : Number(activeTab.value);
}

function onTabChange() {
	Crud.value?.refresh({
		page: 1,
		status: currentTabStatus()
	});
}

// cl-crud
const Crud = useCrud(
	{
		service: aiPromptService,
		dict: {
			label: {
				add: t('新增'),
				update: t('编辑')
			}
		},
		onRefresh(params, { next }) {
			const merged = {
				...params,
				status: currentTabStatus()
			};
			aiPromptService.summary(merged).then(res => {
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
			selectable(row: LedgerAiPromptItem) {
				return !BUILTIN_PROMPT_CODES.has(row.promptCode || '');
			},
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
			prop: 'promptName',
			label: t('提示词名称 / 编码'),
			align: 'left',
			minWidth: 200,
			fixed: 'left'
		},
		{
			prop: 'modelName',
			label: t('指定模型'),
			minWidth: 145
		},
		{
			prop: 'temperature',
			label: t('温度'),
			width: 85,
			sortable: 'custom'
		},
		{
			prop: 'systemPrompt',
			label: t('系统提示词'),
			align: 'left',
			minWidth: 220
		},
		{
			prop: 'userPrompt',
			label: t('用户提示词模板'),
			align: 'left',
			minWidth: 220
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
			prop: 'remark',
			label: t('备注'),
			minWidth: 160,
			showOverflowTooltip: true
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 160,
			buttons({ scope }: { scope: any }) {
				return BUILTIN_PROMPT_CODES.has(scope.row.promptCode || '')
					? ['edit']
					: ['edit', 'delete'];
			}
		}
	]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '860px',
		draggable: true
	},
	props: {
		labelWidth: '110px'
	},
	items: [
		{
			prop: 'promptCode',
			label: t('场景唯一编码'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					disabled: ({ scope }: any) =>
						Upsert.value?.mode === 'update' &&
						BUILTIN_PROMPT_CODES.has(scope?.promptCode || ''),
					placeholder: t('如：bill_ocr、wish_item_recognize')
				}
			}
		},
		{
			prop: 'promptName',
			label: t('提示词名称'),
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：AI识图记账、AI识物添加')
				}
			}
		},
		{
			prop: 'modelName',
			label: t('指定模型名'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					clearable: true,
					placeholder: t('留空使用系统默认模型，如 qwen-vl-max')
				}
			}
		},
		{
			prop: 'temperature',
			label: t('采样温度'),
			value: 0.2,
			span: 6,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					max: 2,
					precision: 2,
					step: 0.05,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'status',
			label: t('状态'),
			value: 1,
			span: 6,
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
			prop: 'systemPrompt',
			label: t('系统提示词'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 6,
					placeholder: t('角色设定、规则约束与 JSON 输出规范')
				}
			}
		},
		{
			prop: 'userPrompt',
			label: t('用户提示词模板'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 5,
					placeholder: t('支持模板占位符，如 {{categories}}、{{accounts}}')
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
					placeholder: t('可说明模板变量含义及适用场景')
				}
			}
		}
	],

	async onOpen() {
		await refreshLedgerDict([LEDGER_DICT_KEYS.status]);
	},

	onSubmit(data, { next }) {
		const payload: LedgerAiPromptItem = {
			promptCode: data.promptCode?.trim(),
			promptName: data.promptName?.trim(),
			modelName: data.modelName?.trim() ?? '',
			systemPrompt: data.systemPrompt ?? '',
			userPrompt: data.userPrompt ?? '',
			temperature: data.temperature ?? 0.2,
			status: data.status ?? 1,
			remark: data.remark?.trim() ?? ''
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('promptCode')]
});

onMounted(() => {
	refreshLedgerDict([LEDGER_DICT_KEYS.status]);
});
</script>

<style lang="scss" scoped>
.prompt-tabs-bar {
	margin-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.prompt-tabs {
	:deep(.el-tabs__header) {
		margin-bottom: 0;
	}

	:deep(.el-tabs__nav-wrap::after) {
		display: none;
	}
}

.prompt-title {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	line-height: 1.35;

	&__name {
		font-weight: 600;
	}
}

.prompt-preview {
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	font-size: 12px;
	line-height: 1.45;
	color: var(--el-text-color-regular);
	white-space: pre-wrap;
	word-break: break-word;
}
</style>
