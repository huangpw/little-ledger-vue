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
				:options="directionOptions"
				prop="direction"
				:width="160"
				:placeholder="$t('收支方向')"
			/>
			<cl-select
				:options="accountFilterOptions"
				prop="matchedAccountId"
				:width="160"
				:placeholder="$t('匹配账户')"
			/>
			<cl-search-key :placeholder="$t('搜索商家、分类、账户、备注、模型')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 小票截图 -->
				<template #column-imageUrl="{ scope }">
					<el-image
						v-if="scope.row.imageUrl"
						:src="scope.row.imageUrl"
						:preview-src-list="[scope.row.imageUrl]"
						preview-teleported
							hide-on-click-modal
						fit="cover"
						class="rec-ai-img"
					/>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 金额 -->
				<template #column-recognizedAmount="{ scope }">
					<span
						v-if="scope.row.recognizedAmount != null"
						class="rec-ai-amount"
						:class="scope.row.direction === 2 ? 'is-income' : 'is-expense'"
					>
						{{ scope.row.direction === 2 ? '+' : '-'
						}}{{ scope.row.currencyCode || 'CNY' }}
						{{ formatMoney(scope.row.recognizedAmount) }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 商家与备注 -->
				<template #column-merchantName="{ scope }">
					<div class="rec-ai-merchant">
						<div class="rec-ai-merchant__name">
							{{ scope.row.merchantName || $t('未识别商家') }}
						</div>
						<div v-if="scope.row.recognizedRemark" class="rec-ai-merchant__remark">
							{{ scope.row.recognizedRemark }}
						</div>
					</div>
				</template>

				<!-- 识别/匹配分类 -->
				<template #column-categoryInfo="{ scope }">
					<div class="rec-ai-pair">
						<div>
							{{
								scope.row.matchedCategoryName ||
								scope.row.recognizedCategoryName ||
								'-'
							}}
						</div>
						<div
							v-if="
								scope.row.matchedCategoryName &&
								scope.row.recognizedCategoryName &&
								scope.row.matchedCategoryName !== scope.row.recognizedCategoryName
							"
							class="rec-ai-pair__sub"
						>
							AI: {{ scope.row.recognizedCategoryName }}
						</div>
					</div>
				</template>

				<!-- 识别/匹配账户 -->
				<template #column-accountInfo="{ scope }">
					<div class="rec-ai-pair">
						<div v-if="scope.row.matchedAccountName" class="rec-ai-account">
							<span
								class="rec-ai-account__dot"
								:style="{
									backgroundColor: scope.row.matchedAccountThemeColor || '#006A42'
								}"
							/>
							<span>{{ scope.row.matchedAccountName }}</span>
						</div>
						<div v-else>{{ scope.row.recognizedAccountName || '-' }}</div>
						<div
							v-if="
								scope.row.matchedAccountName &&
								scope.row.recognizedAccountName &&
								scope.row.matchedAccountName !== scope.row.recognizedAccountName
							"
							class="rec-ai-pair__sub"
						>
							AI: {{ scope.row.recognizedAccountName }}
						</div>
					</div>
				</template>

				<!-- 识别账单时间 -->
				<template #column-recognizedDate="{ scope }">
					<span>
						{{
							scope.row.recognizedTime
								? formatDateTime(scope.row.recognizedTime)
								: scope.row.recognizedDate || '-'
						}}
					</span>
				</template>

				<!-- 置信度 -->
				<template #column-includeInTotal="{ scope }">
					<el-tag
						size="small"
						:type="scope.row.includeInTotal === false ? 'info' : 'success'"
						effect="light"
					>
						{{ scope.row.includeInTotal === false ? $t('不计入') : $t('计入') }}
					</el-tag>
				</template>
				<template #column-confidence="{ scope }">
					<span v-if="scope.row.confidence != null" class="tabular-nums">
						{{ (Number(scope.row.confidence) * 100).toFixed(1) }}%
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 模型与耗时 -->
				<template #column-modelInfo="{ scope }">
					<div class="rec-ai-model">
						<div class="rec-ai-model__name">{{ scope.row.modelName || '-' }}</div>
						<div
							v-if="scope.row.costMs != null || scope.row.totalTokens != null"
							class="rec-ai-model__stats"
						>
							<span v-if="scope.row.costMs != null">{{ scope.row.costMs }}ms</span>
							<span v-if="scope.row.costMs != null && scope.row.totalTokens != null">
								/
							</span>
							<span v-if="scope.row.totalTokens != null">
								{{ scope.row.totalTokens }} tok
							</span>
						</div>
					</div>
				</template>

				<!-- 采纳与关联流水 -->
				<template #column-adoptedInfo="{ scope }">
					<div class="rec-ai-adopted">
						<el-tag
							size="small"
							:type="scope.row.isAdopted ? 'success' : 'info'"
							effect="light"
						>
							{{ scope.row.isAdopted ? $t('已采纳') : $t('未采纳') }}
						</el-tag>
						<div v-if="scope.row.recordId" class="rec-ai-adopted__id">
							{{ $t('流水') }} #{{ scope.row.recordId }}
						</div>
					</div>
				</template>

				<!-- 创建时间 -->
				<template #column-createdAt="{ scope }">
					<span>{{ formatDateTime(scope.row.createdAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<template #slot-aiParse>
				<el-button
					type="primary"
					plain
					:loading="recognizing"
					:disabled="savingMode !== null || adoptingId !== null"
					@click="handleAiRecognize"
				>
					<cl-svg v-if="!recognizing" name="icon-light" class="mr-[5px]" />
					{{ $t('AI识图解析') }}
				</el-button>
			</template>
			<template #slot-saveAndSync>
				<el-button
					v-if="recordAiLogService._permission.adopt"
					type="success"
					:loading="savingMode === 'sync'"
					:disabled="recognizing || savingMode !== null || adoptingId !== null"
					@click="saveAndSync"
				>
					{{ $t('保存并同步记账') }}
				</el-button>
			</template>
			<!-- 小票截图上传（仅限单张，归类至 space_type = AI，上传后需点击「AI识图解析」触发识别） -->
			<template #slot-imageUrl="{ scope }">
				<div class="upload-field">
					<cl-upload
						:model-value="scope.imageUrl || ''"
						:limit="1"
						:data="{ spaceType: 'AI' }"
						:size="72"
						:text="$t('上传小票')"
						deletable
						@update:model-value="val => onImageUploadChange(val, scope)"
					/>
					<div v-if="recognizing" class="ai-recognizing-tip">
						<el-tag type="primary" effect="light">{{
							$t('AI 正在识别小票内容...')
						}}</el-tag>
					</div>
				</div>
			</template>

			<!-- 匹配分类树选择 -->
			<template #slot-matchedCategoryId="{ scope }">
				<el-tree-select
					v-model="scope.matchedCategoryId"
					:data="categoryTreeOptions"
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
					clearable
					class="w-full"
					:placeholder="$t('选填，选择系统内匹配的分类')"
				/>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-record-ai-log'
});

import { computed, onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage, ElMessageBox } from 'element-plus';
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
	categoryService,
	recordAiLogService,
	type LedgerAccountItem,
	type LedgerCategoryItem,
	type LedgerRecordAiLogItem
} from '../../service';

const { t } = useI18n();

const adoptingId = ref<number | null>(null);
const recognizing = ref(false);
const autoSavedLogId = ref<number | null>(null);
const savingMode = ref<'draft' | 'sync' | null>(null);
const directionOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.direction, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.direction
});
const recognizeStatusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishAiStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishAiStatus
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);
const includeInTotalOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.includeInTotal, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.includeInTotal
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

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.direction,
		LEDGER_DICT_KEYS.wishAiStatus,
		LEDGER_DICT_KEYS.currencyCode,
		LEDGER_DICT_KEYS.includeInTotal
	]);
}

async function loadAccounts() {
	const list = await accountService.list({ status: 1 });
	accountList.value = list || [];
}

async function loadCategories(direction?: number) {
	const tree = await categoryService.tree({ direction: direction ?? 1, status: 1 });
	const selectableTree = (nodes: LedgerCategoryItem[]): LedgerCategoryItem[] =>
		nodes.map(item => ({
			...item,
			disabled: !item.isSelectable || item.status !== 1,
			children: item.children ? selectableTree(item.children) : []
		}));
	categoryTreeOptions.value = selectableTree(tree || []);
}

function formatMoney(value?: number | null) {
	const num = Number(value ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

function onImageUploadChange(value: string | string[], scope: any) {
	const url = Array.isArray(value) ? value[0] || '' : value || '';
	scope.imageUrl = url;
}

async function handleAiRecognize() {
	const scope = Upsert.value?.form;
	if (!scope || recognizing.value) return;
	const url = String(scope.imageUrl || '').trim();
	if (!url) {
		ElMessage.warning(t('请先上传小票或账单图片'));
		return;
	}
	recognizing.value = true;
	try {
		const res = await recordAiLogService.recognize({
			id: scope.id || autoSavedLogId.value || undefined,
			imageUrl: url,
			ledgerId: scope.ledgerId ?? 0
		});
		if (res) {
			if (res.id) {
				autoSavedLogId.value = res.id;
				scope.id = res.id;
			}
			const dir = res.direction ?? 1;
			scope.direction = dir;
			await loadCategories(dir);
			scope.recognizedAmount = res.recognizedAmount ?? null;
			scope.currencyCode = res.currencyCode || 'CNY';
			scope.merchantName = res.merchantName || '';
			scope.recognizedCategoryName = res.recognizedCategoryName || '';
			scope.matchedCategoryId = res.matchedCategoryId ?? null;
			scope.recognizedAccountName = res.recognizedAccountName || '';
			scope.matchedAccountId = res.matchedAccountId ?? null;
			scope.recognizedDate = res.recognizedDate || null;
			scope.recognizedTime = res.recognizedTime
				? dayjs(res.recognizedTime).format('YYYY-MM-DDTHH:mm:ssZ')
				: null;
			scope.recognizeStatus = res.recognizeStatus ?? 1;
			scope.confidence = res.confidence ?? null;
			scope.modelName = res.modelName || scope.modelName || '';
			scope.costMs = res.costMs ?? null;
			scope.totalTokens = res.totalTokens ?? null;
			scope.recognizedRemark = res.recognizedRemark || '';
			scope.errorMsg = res.errorMsg || '';
			scope.rawResponseText =
				res.rawResponse && typeof res.rawResponse === 'object'
					? JSON.stringify(res.rawResponse, null, 2)
					: '{}';

			Crud.value?.refresh();
			if (res.recognizeStatus === 1) {
				ElMessage.success(t('AI识图解析完成，已自动填充表单并保存记录'));
			} else {
				ElMessage.warning(res.errorMsg || t('AI识图解析失败，已记录失败日志'));
			}
		}
	} catch (error) {
		ElMessage.error((error as Error).message || t('AI识图解析请求失败'));
	} finally {
		recognizing.value = false;
	}
}

async function adoptRecord(row: LedgerRecordAiLogItem) {
	if (!row.id || adoptingId.value != null) return;
	if (
		!row.recognizedAmount ||
		row.recognizedAmount <= 0 ||
		!row.matchedCategoryId ||
		!row.matchedAccountId
	) {
		ElMessage.warning(t('请先编辑草稿，填写大于 0 的金额并选择分类和账户'));
		return;
	}
	if (!row.recognizedDate && !row.recognizedTime) {
		ElMessage.warning(t('请先编辑草稿，填写账单日期或交易时间'));
		return;
	}
	try {
		await ElMessageBox.confirm(
			t('将按当前草稿创建正式流水并更新账户余额，请确认账单信息。'),
			t('保存记账'),
			{ confirmButtonText: t('保存记账'), cancelButtonText: t('取消'), type: 'warning' }
		);
	} catch {
		return;
	}
	if (adoptingId.value != null) return;
	adoptingId.value = row.id;
	try {
		const result = await recordAiLogService.adopt(row.id);
		ElMessage.success(t('已保存记账') + ` #${result.recordId}`);
		Crud.value?.refresh();
	} catch (error) {
		ElMessage.error((error as Error).message || t('保存失败，请重试'));
	} finally {
		adoptingId.value = null;
	}
}

// cl-crud
const Crud = useCrud(
	{
		service: recordAiLogService,
		dict: {
			label: {
				add: t('新增AI识图记账'),
				update: t('编辑AI识图记账')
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
			prop: 'imageUrl',
			label: t('小票截图'),
			width: 85,
			fixed: 'left'
		},
		{
			prop: 'direction',
			label: t('方向'),
			width: 80,
			dict: directionOptions
		},
		{
			prop: 'recognizedAmount',
			label: t('识别金额'),
			align: 'right',
			minWidth: 130,
			sortable: 'custom'
		},
		{
			prop: 'merchantName',
			label: t('商家 / 备注'),
			align: 'left',
			minWidth: 200
		},
		{
			prop: 'categoryInfo',
			label: t('分类'),
			minWidth: 125
		},
		{
			prop: 'accountInfo',
			label: t('账户'),
			minWidth: 135
		},
		{
			prop: 'recognizedDate',
			label: t('账单时间'),
			minWidth: 145,
			sortable: 'custom'
		},
		{
			prop: 'includeInTotal',
			label: t('计入总收支'),
			width: 110
		},
		{
			prop: 'confidence',
			label: t('置信度'),
			width: 85,
			sortable: 'custom'
		},
		{
			prop: 'recognizeStatus',
			label: t('识别状态'),
			width: 100,
			dict: recognizeStatusOptions,
			sortable: 'custom'
		},
		{
			prop: 'modelInfo',
			label: t('模型 / 耗时'),
			minWidth: 145
		},
		{
			prop: 'adoptedInfo',
			label: t('采纳状态'),
			minWidth: 115
		},
		{
			prop: 'createdAt',
			label: t('创建时间'),
			minWidth: 145,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 240,
			buttons({ scope }) {
				return [
					{
						label: t('保存记账'),
						type: 'success',
						hidden:
							!recordAiLogService._permission.adopt ||
							scope.row.isAdopted ||
							!!scope.row.recordId ||
							scope.row.recognizeStatus !== 1,
						props: {
							loading: adoptingId.value === scope.row.id,
							disabled: adoptingId.value != null
						},
						onClick({ scope }) {
							adoptRecord(scope.row);
						}
					},
					...(scope.row.isAdopted || scope.row.recordId ? [] : ['edit']),
					'delete'
				];
			}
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
		labelWidth: '110px'
	},
	op: {
		buttons: ['close', 'slot-aiParse', 'slot-saveAndSync']
	},
	items: [
		{
			prop: 'imageUrl',
			label: t('小票/账单图片'),
			span: 12,
			required: true,
			component: {
				name: 'slot-imageUrl'
			}
		},
		{
			prop: 'includeInTotalChoice',
			label: t('计入总收支'),
			value: 1,
			span: 12,
			component: {
				name: 'el-select',
				options: includeInTotalOptions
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
				options: directionOptions,
				on: {
					change(val: number) {
						if (Upsert.value?.form) Upsert.value.form.matchedCategoryId = null;
						loadCategories(val);
					}
				}
			}
		},
		{
			prop: 'recognizedAmount',
			label: t('识别金额'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 10,
					'controls-position': 'right',
					placeholder: t('选填'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'merchantName',
			label: t('商家名称'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 100,
					placeholder: t('如：瑞幸咖啡')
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
			prop: 'recognizedCategoryName',
			label: t('识别分类名'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：餐饮美食')
				}
			}
		},
		{
			prop: 'matchedCategoryId',
			label: t('匹配系统分类'),
			span: 12,
			component: {
				name: 'slot-matchedCategoryId'
			}
		},
		{
			prop: 'recognizedAccountName',
			label: t('识别账户名'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：微信支付、招商银行')
				}
			}
		},
		{
			prop: 'matchedAccountId',
			label: t('匹配资金账户'),
			span: 12,
			component: {
				name: 'el-select',
				options: accountFilterOptions,
				props: {
					filterable: true,
					clearable: true,
					placeholder: t('选填，自动匹配的用户账户')
				}
			}
		},
		{
			prop: 'recognizedDate',
			label: t('账单日期'),
			span: 12,
			component: {
				name: 'el-date-picker',
				props: {
					type: 'date',
					valueFormat: 'YYYY-MM-DD',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'recognizedTime',
			label: t('精确交易时间'),
			span: 12,
			component: {
				name: 'el-date-picker',
				props: {
					type: 'datetime',
					format: 'YYYY-MM-DD HH:mm:ss',
					valueFormat: 'YYYY-MM-DDTHH:mm:ssZ',
					clearable: true,
					class: 'w-full'
				}
			}
		},
		{
			prop: 'recognizeStatus',
			label: t('识别状态'),
			value: 1,
			span: 12,
			component: {
				name: 'el-select',
				options: recognizeStatusOptions
			}
		},
		{
			prop: 'confidence',
			label: t('置信度 (0~1)'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					max: 1,
					precision: 4,
					step: 0.05,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'modelName',
			label: t('视觉模型'),
			value: 'deepseek-flash',
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：deepseek-flash')
				}
			}
		},
		{
			prop: 'costMs',
			label: t('耗时 (ms)'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 0,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'totalTokens',
			label: t('消耗 Token'),
			span: 6,
			hidden: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 0,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'recognizedRemark',
			label: t('备注摘要'),
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 2,
					maxlength: 255,
					showWordLimit: true
				}
			}
		},
		{
			prop: 'errorMsg',
			label: t('错误信息'),
			span: 24,
			hidden: ({ scope }) => scope.recognizeStatus !== 2,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 2,
					maxlength: 500,
					showWordLimit: true
				}
			}
		},
		{
			prop: 'rawResponseText',
			label: t('AI原始JSON'),
			value: '{}',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					placeholder: '{}'
				}
			}
		}
	],

	async onOpen() {
		autoSavedLogId.value = null;
		const dir = Upsert.value?.form?.direction ?? 1;
		await Promise.all([loadDictOptions(), loadAccounts(), loadCategories(dir)]);
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			if (!form.rawResponseText) form.rawResponseText = '{}';
			if (!form.modelName) form.modelName = 'deepseek-flash';
		}
	},

	async onOpened(data) {
		await loadCategories(data?.direction ?? 1);
		data.includeInTotalChoice = data.includeInTotal === false ? 0 : 1;
		if (data?.recognizedTime) {
			data.recognizedTime = dayjs(data.recognizedTime).format('YYYY-MM-DDTHH:mm:ssZ');
		}
		data.rawResponseText =
			data?.rawResponse && typeof data.rawResponse === 'object'
				? JSON.stringify(data.rawResponse, null, 2)
				: '{}';
	},

	onClose(action, done) {
		if (savingMode.value !== null && action !== 'save') return;
		done();
	},

	onSubmit(data, { close, done }) {
		return persistDraft(data, { close, done });
	},

	plugins: [Plugins.Form.setFocus('merchantName')]
});

function saveAndSync() {
	if (recognizing.value || savingMode.value !== null || adoptingId.value !== null) return;
	Upsert.value?.submit(data =>
		persistDraft(
			data,
			{
				close: () => Upsert.value?.close('save'),
				done: () => Upsert.value?.done()
			},
			true
		)
	);
}

async function persistDraft(
	data: any,
	{ close, done }: { close: () => void; done: () => void },
	sync = false
) {
	if (savingMode.value !== null) return;
	if (recognizing.value || adoptingId.value !== null) {
		done();
		return;
	}
	savingMode.value = sync ? 'sync' : 'draft';
	let draftSaved = false;
	try {
		let rawResponse: Record<string, any> = {};
		if (data.rawResponseText && data.rawResponseText.trim()) {
			try {
				const parsed = JSON.parse(data.rawResponseText.trim());
				if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
					ElMessage.error(t('AI 原始 JSON 必须为合法的对象'));
					return;
				}
				rawResponse = parsed;
			} catch {
				ElMessage.error(t('AI 原始 JSON 格式不正确'));
				return;
			}
		}

		const recognizedTime = data.recognizedTime
			? dayjs(data.recognizedTime).format('YYYY-MM-DDTHH:mm:ssZ')
			: null;
		const recognizedDate =
			data.recognizedDate ||
			(recognizedTime ? dayjs(recognizedTime).format('YYYY-MM-DD') : null);

		const payload: LedgerRecordAiLogItem = {
			userId:
				data.userId ??
				accountList.value.find(item => item.id === data.matchedAccountId)?.userId,
			ledgerId:
				data.ledgerId ??
				accountList.value.find(item => item.id === data.matchedAccountId)?.ledgerId ??
				0,
			imageUrl: data.imageUrl?.trim(),
			direction: data.direction ?? 1,
			recognizedAmount: data.recognizedAmount ?? null,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			recognizedCategoryName: data.recognizedCategoryName?.trim() ?? '',
			matchedCategoryId: data.matchedCategoryId || null,
			recognizedAccountName: data.recognizedAccountName?.trim() ?? '',
			matchedAccountId: data.matchedAccountId || null,
			recognizedDate,
			recognizedTime,
			includeInTotal: data.includeInTotalChoice !== 0,
			merchantName: data.merchantName?.trim() ?? '',
			recognizedRemark: data.recognizedRemark?.trim() ?? '',
			confidence: data.confidence ?? null,
			recognizeStatus: data.recognizeStatus ?? 1,
			modelName: data.modelName?.trim() ?? '',
			rawResponse,
			errorMsg: data.recognizeStatus === 2 ? (data.errorMsg?.trim() ?? '') : '',
			costMs: data.costMs ?? null,
			totalTokens: data.totalTokens ?? null
		};

		if (sync) {
			if (!recordAiLogService._permission.adopt) {
				ElMessage.warning(t('无保存记账权限'));
				return;
			}
			if (payload.recognizeStatus !== 1) {
				ElMessage.warning(t('请先完成识别并核对账单信息'));
				return;
			}
			if (
				!payload.recognizedAmount ||
				payload.recognizedAmount <= 0 ||
				!payload.matchedCategoryId ||
				!payload.matchedAccountId
			) {
				ElMessage.warning(t('请填写大于 0 的金额并选择分类和账户'));
				return;
			}
			if (!recognizedDate && !recognizedTime) {
				ElMessage.warning(t('请填写账单日期或交易时间'));
				return;
			}
		}

		let id = Upsert.value?.mode === 'update' ? data.id : autoSavedLogId.value;
		if (id) {
			payload.id = id;
			await recordAiLogService.update(payload);
		} else {
			const result = await recordAiLogService.add(payload);
			id = result.id;
			if (!id) throw new Error(t('保存草稿未返回记录ID，请刷新列表后重试'));
			autoSavedLogId.value = id;
			Upsert.value?.setForm('id', id);
		}
		draftSaved = true;

		if (sync) {
			const result = await recordAiLogService.adopt(id);
			ElMessage.success(t('已保存并同步记账') + ` #${result.recordId}`);
		} else {
			ElMessage.success(t('草稿已保存'));
		}
		close();
		Crud.value?.refresh();
	} catch (error) {
		const message = (error as Error).message || t('请重试');
		ElMessage.error(
			draftSaved && sync ? `${t('草稿已保存，同步记账失败')}：${message}` : message
		);
		if (draftSaved) Crud.value?.refresh();
	} finally {
		savingMode.value = null;
		done();
	}
}

onMounted(() => {
	loadDictOptions();
	loadAccounts();
	loadCategories(1);
});
</script>

<style lang="scss" scoped>
.rec-ai-img {
	width: 36px;
	height: 36px;
	border-radius: 6px;
	cursor: pointer;
}

.rec-ai-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;

	&.is-expense {
		color: var(--el-color-danger);
	}

	&.is-income {
		color: var(--el-color-success);
	}
}

.rec-ai-merchant {
	display: flex;
	flex-direction: column;
	line-height: 1.4;

	&__name {
		font-weight: 500;
	}

	&__remark {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.rec-ai-pair {
	display: flex;
	flex-direction: column;
	align-items: center;
	line-height: 1.35;

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.rec-ai-account {
	display: inline-flex;
	align-items: center;
	gap: 5px;

	&__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}
}

.rec-ai-model {
	display: flex;
	flex-direction: column;
	align-items: center;
	line-height: 1.35;

	&__name {
		font-weight: 500;
	}

	&__stats {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		font-variant-numeric: tabular-nums;
	}
}

.rec-ai-adopted {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;

	&__id {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.upload-field {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
}
</style>
