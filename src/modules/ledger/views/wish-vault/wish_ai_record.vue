<template>
	<cl-crud ref="Crud">
		<!-- 状态页签：全部 / 想要 / 对比中 / 进行中 / 已存满 / 已圆梦 / 已取消 -->
		<div class="ai-tabs-bar">
			<el-tabs v-model="activeStatusTab" class="ai-tabs" @tab-change="onTabChange">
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
						<span>{{ $t('想要') }}</span>
						<el-tag size="small" type="primary" effect="plain" class="ml-[6px]">
							{{ summary.wantCount ?? summary.needCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="2">
					<template #label>
						<span>{{ $t('对比中') }}</span>
						<el-tag size="small" type="warning" effect="plain" class="ml-[6px]">
							{{ summary.comparingCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="3">
					<template #label>
						<span>{{ $t('进行中') }}</span>
						<el-tag size="small" type="primary" effect="light" class="ml-[6px]">
							{{ summary.inProgressCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="4">
					<template #label>
						<span>{{ $t('已存满') }}</span>
						<el-tag size="small" type="success" effect="light" class="ml-[6px]">
							{{ summary.fullCount ?? summary.savedFullCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="5">
					<template #label>
						<span>{{ $t('已圆梦') }}</span>
						<el-tag size="small" type="success" effect="plain" class="ml-[6px]">
							{{ summary.achievedCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="6">
					<template #label>
						<span>{{ $t('已取消') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.cancelledCount }}
						</el-tag>
					</template>
				</el-tab-pane>
			</el-tabs>

			<div class="ai-summary">
				<el-tag type="success" effect="light" class="mr-[6px]">
					{{ $t('识别成功') }} {{ summary.successCount }}
				</el-tag>
				<el-tag type="primary" effect="light">
					{{ $t('已采纳') }} {{ summary.adoptedCount }}
				</el-tag>
			</div>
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

			<cl-select
				:options="recognizeStatusOptions"
				prop="recognizeStatus"
				:width="160"
				:placeholder="$t('识别状态')"
			/>
			<cl-select
				:options="adoptedOptions"
				prop="isAdopted"
				:width="160"
				:placeholder="$t('采纳状态')"
			/>
			<cl-select
				:options="categoryOptions"
				prop="recognizedCategory"
				:width="160"
				:placeholder="$t('识别分类')"
			/>
			<cl-search-key :placeholder="$t('搜索名称、品牌、型号、模型')" />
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

				<!-- 上传图片 -->
				<template #column-imageUrls="{ scope }">
					<div v-if="scope.row.imageUrls?.length" class="ai-images">
						<el-image
							v-for="(url, idx) in scope.row.imageUrls.slice(0, 3)"
							:key="url + idx"
							:src="url"
							:preview-src-list="scope.row.imageUrls"
							:initial-index="idx"
							preview-teleported
							hide-on-click-modal
							fit="cover"
							class="ai-images__img"
						/>
						<span v-if="scope.row.imageUrls.length > 3" class="ai-images__more">
							+{{ scope.row.imageUrls.length - 3 }}
						</span>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 识别结果 -->
				<template #column-recognizedName="{ scope }">
					<div class="ai-result">
						<div class="ai-result__title">
							{{ scope.row.recognizedName || $t('未识别出名称') }}
						</div>
						<div
							v-if="scope.row.brand || scope.row.modelSpec"
							class="ai-result__meta"
						>
							<span v-if="scope.row.brand">{{ scope.row.brand }}</span>
							<span v-if="scope.row.brand && scope.row.modelSpec"> · </span>
							<span v-if="scope.row.modelSpec">{{ scope.row.modelSpec }}</span>
						</div>
						<div v-if="scope.row.recognizedTags?.length" class="ai-result__tags">
							<el-tag
								v-for="tag in scope.row.recognizedTags.slice(0, 4)"
								:key="tag"
								size="small"
								type="info"
								effect="plain"
							>
								{{ tag }}
							</el-tag>
						</div>
					</div>
				</template>

				<!-- 参考金额 -->
				<template #column-recognizedAmount="{ scope }">
					<span v-if="scope.row.recognizedAmount != null" class="ai-amount">
						{{ scope.row.currencyCode || 'CNY' }}
						{{ formatMoney(scope.row.recognizedAmount) }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 分类 -->
				<template #column-recognizedCategory="{ scope }">
					<el-tag
						v-if="scope.row.recognizedCategory"
						size="small"
						type="info"
						effect="plain"
					>
						{{ getCategoryLabel(scope.row.recognizedCategory) }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 置信度 -->
				<template #column-confidence="{ scope }">
					<span v-if="scope.row.confidence != null" class="tabular-nums">
						{{ (Number(scope.row.confidence) * 100).toFixed(1) }}%
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 模型与耗时 -->
				<template #column-modelInfo="{ scope }">
					<div class="ai-model">
						<div class="ai-model__name">{{ scope.row.modelName || '-' }}</div>
						<div
							v-if="scope.row.costMs != null || scope.row.totalTokens != null"
							class="ai-model__stats"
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

				<!-- 采纳与关联心愿 -->
				<template #column-adoptedInfo="{ scope }">
					<div class="ai-adopted">
						<el-tag
							size="small"
							:type="scope.row.isAdopted ? 'success' : 'info'"
							effect="light"
						>
							{{ scope.row.isAdopted ? $t('已采纳') : $t('未采纳') }}
						</el-tag>
						<div v-if="scope.row.wishId" class="ai-adopted__wish">
							{{ scope.row.wishName || `#${scope.row.wishId}` }}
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
			<!-- 底部按钮：AI识物解析（位于取消和保存并同步心愿之间） -->
			<template #slot-aiParse>
				<el-button
					v-if="!isInfoMode"
					type="primary"
					plain
					:loading="recognizing"
					:disabled="savingMode !== null"
					@click="handleAiRecognize"
				>
					<cl-svg v-if="!recognizing" name="icon-light" class="mr-[5px]" />
					{{ $t('AI识物解析') }}
				</el-button>
			</template>
			<template #slot-saveAndSync>
				<el-button
					v-if="!isInfoMode && wishAiRecordService._permission.adopt"
					type="success"
					:loading="savingMode === 'sync'"
					:disabled="recognizing || savingMode !== null"
					@click="saveAndSync"
				>
					{{ $t('保存并同步心愿') }}
				</el-button>
			</template>

			<!-- 物品图片上传 + 右侧多图列表（支持预览和删除） -->
			<template #slot-imageUrls="{ scope }">
				<div class="ai-upload-wrap">
					<cl-upload
						:model-value="normalizeImageUrls(scope.imageUrls)"
						multiple
						:limit="9"
						:size="72"
						:show-file-list="false"
						:data="{ spaceType: 'AI' }"
						:text="$t('上传图片')"
						:disabled="isInfoMode"
						@update:model-value="val => onImageUrlsChange(val, scope)"
					/>
					<div
						v-if="!normalizeImageUrls(scope.imageUrls).length || !isInfoMode || recognizing"
						class="ai-upload-actions"
						style="display: flex; flex-direction: column; align-items: flex-start; gap: 6px; flex: 1; min-width: 0"
					>
						<div
							v-if="!normalizeImageUrls(scope.imageUrls).length"
							class="ai-upload-empty"
							style="width: 100%; text-align: left; line-height: 1.5"
						>
							{{ $t('支持上传多张物品图片（最多 9 张），上传后点击底部「AI识物解析」综合识别') }}
						</div>
						<el-button
							v-if="!isInfoMode"
							type="primary"
							plain
							:loading="recognizing"
							:disabled="savingMode !== null"
							@click="handleAiRecognize"
						>
							<cl-svg v-if="!recognizing" name="icon-light" class="mr-[5px]" />
							{{ $t('AI识物解析') }}
						</el-button>
						<div v-if="recognizing" class="ai-recognizing-tip">
							<el-tag type="primary" effect="light">{{
								$t('AI 正在识别物品内容...')
							}}</el-tag>
						</div>
					</div>
					<div
						v-if="normalizeImageUrls(scope.imageUrls).length"
						class="ai-upload-list"
					>
						<div
							v-for="(url, idx) in normalizeImageUrls(scope.imageUrls)"
							:key="`${url}-${idx}`"
							class="ai-upload-item"
						>
							<el-image
								:src="url"
								:preview-src-list="normalizeImageUrls(scope.imageUrls)"
								:initial-index="idx"
								fit="cover"
								preview-teleported
								hide-on-click-modal
								class="ai-upload-item__img"
							/>
							<button
								v-if="!isInfoMode"
								type="button"
								class="ai-upload-item__remove"
								:title="$t('删除图片')"
								@click.stop="removeImageUrl(scope, idx)"
							>
								×
							</button>
						</div>
					</div>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-wish-ai-record'
});

import { computed, onMounted, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage } from 'element-plus';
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
	wishAiRecordService,
	wishService,
	type LedgerWishAiRecordItem,
	type LedgerWishAiRecordSummary,
	type LedgerWishItem
} from '../../service';

const { t } = useI18n();
const recognizing = ref(false);
const autoSavedRecordId = ref<number | null>(null);
const savingMode = ref<'draft' | 'sync' | null>(null);
const isInfoMode = computed(() => Upsert.value?.mode === 'info');

const activeStatusTab = ref<string>('all');
const summary = ref<LedgerWishAiRecordSummary>({
	totalCount: 0,
	needCount: 0,
	comparingCount: 0,
	inProgressCount: 0,
	fullCount: 0,
	achievedCount: 0,
	cancelledCount: 0,
	adoptedCount: 0,
	successCount: 0
});

const categoryOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishCategory);
const recognizeStatusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishAiStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishAiStatus
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

const adoptedOptions = [
	{ label: t('已采纳'), value: true },
	{ label: t('未采纳'), value: false }
];

const wishList = ref<LedgerWishItem[]>([]);
const wishOptions = computed(() =>
	wishList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: `[#${item.id}] ${item.wishName || ''}`,
			value: item.id!
		}))
);

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.wishCategory,
		LEDGER_DICT_KEYS.wishAiStatus,
		LEDGER_DICT_KEYS.currencyCode
	]);
}

async function loadWishes() {
	const list = await wishService.list();
	wishList.value = list || [];
}

function getCategoryLabel(code?: string) {
	if (!code) return '-';
	const found = categoryOptions.value.find(item => item.value === code);
	if (found) return found.label;
	const legacyMap: Record<string, string> = {
		digital: '数码3C',
		life: '品质生活',
		home: '居家改善',
		travel: '户外旅行',
		study: '知识资产',
		desk: '桌面好物'
	};
	return legacyMap[code] || code;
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

function currentTabWishStatus(): number | undefined {
	return activeStatusTab.value === 'all' ? undefined : Number(activeStatusTab.value);
}

function onTabChange() {
	Crud.value?.refresh({
		page: 1,
		wishStatus: currentTabWishStatus()
	});
}

function normalizeImageUrls(val: unknown): string[] {
	if (Array.isArray(val)) {
		return val.map(item => String(item || '').trim()).filter(Boolean);
	}
	if (typeof val === 'string' && val.trim()) {
		return val
			.split(',')
			.map(item => item.trim())
			.filter(Boolean);
	}
	return [];
}

function onImageUrlsChange(val: unknown, scope: LedgerWishAiRecordItem) {
	const list = normalizeImageUrls(val);
	scope.imageUrls = list.slice(0, 9);
	scope.imageCount = scope.imageUrls.length;
}

function removeImageUrl(scope: LedgerWishAiRecordItem, idx: number) {
	const list = [...normalizeImageUrls(scope.imageUrls)];
	list.splice(idx, 1);
	scope.imageUrls = list;
	scope.imageCount = list.length;
}

async function handleAiRecognize() {
	const form = Upsert.value?.form;
	if (!form) return;
	const urls = normalizeImageUrls(form.imageUrls);
	if (!urls.length) {
		ElMessage.warning(t('请先上传至少一张物品图片'));
		return;
	}
	recognizing.value = true;
	try {
		const res = await wishAiRecordService.recognize({
			id: form.id || autoSavedRecordId.value || undefined,
			imageUrls: urls,
			ledgerId: form.ledgerId ?? 0,
			modelName: form.modelName?.trim() || undefined
		});
		if (res.id) {
			autoSavedRecordId.value = res.id;
			form.id = res.id;
		}
		form.imageUrls = normalizeImageUrls(res.imageUrls?.length ? res.imageUrls : urls);
		form.imageCount = form.imageUrls.length;
		form.recognizedName = res.recognizedName || form.recognizedName || '';
		form.recognizedAmount = res.recognizedAmount ?? form.recognizedAmount ?? null;
		form.currencyCode = res.currencyCode || form.currencyCode || 'CNY';
		form.recognizedCategory = res.recognizedCategory ?? form.recognizedCategory ?? '';
		form.brand = res.brand ?? form.brand ?? '';
		form.modelSpec = res.modelSpec ?? form.modelSpec ?? '';
		form.recognizedTags = Array.isArray(res.recognizedTags) ? res.recognizedTags : [];
		form.recognizedRemark = res.recognizedRemark ?? form.recognizedRemark ?? '';
		form.confidence = res.confidence ?? null;
		form.recognizeStatus = res.recognizeStatus ?? 1;
		form.modelName = res.modelName || form.modelName || '';
		form.costMs = res.costMs ?? null;
		form.totalTokens = res.totalTokens ?? null;
		form.errorMsg = res.errorMsg ?? '';
		form.rawResponse = res.rawResponse ?? {};
		form.rawResponseText = JSON.stringify(res.rawResponse ?? {}, null, 2);

		Crud.value?.refresh();
		if (res.recognizeStatus === 2) {
			ElMessage.warning(res.errorMsg || t('AI识物解析失败，已记录失败日志'));
		} else {
			ElMessage.success(t('AI识物解析完成，已自动填充表单并保存记录'));
		}
	} catch (error) {
		ElMessage.error((error as Error).message || t('AI识物解析失败'));
	} finally {
		recognizing.value = false;
	}
}

// cl-crud
const Crud = useCrud(
	{
		service: wishAiRecordService,
		dict: {
			label: {
				add: t('新增AI识物'),
				update: t('编辑AI识物'),
				info: t('查看AI识物详情')
			}
		},
		onRefresh(params, { next }) {
			const merged = {
				...params,
				wishStatus: currentTabWishStatus()
			};
			wishAiRecordService.summary(merged).then(res => {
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
			prop: 'imageUrls',
			label: t('上传图片'),
			minWidth: 130,
			fixed: 'left'
		},
		{
			prop: 'recognizedName',
			label: t('识别商品信息'),
			align: 'left',
			minWidth: 230
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'recognizedAmount',
			label: t('参考金额'),
			align: 'right',
			minWidth: 125,
			sortable: 'custom'
		},
		{
			prop: 'recognizedCategory',
			label: t('识别分类'),
			width: 105
		},
		{
			prop: 'confidence',
			label: t('置信度'),
			width: 90,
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
			label: t('视觉模型 / 耗时'),
			minWidth: 155
		},
		{
			prop: 'adoptedInfo',
			label: t('采纳与心愿'),
			minWidth: 150
		},
		{
			prop: 'createdAt',
			label: t('创建时间'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 170,
			buttons({ scope }) {
				return [
					scope.row.isAdopted || scope.row.wishId ? 'info' : 'edit',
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
			prop: 'imageUrls',
			label: t('物品图片'),
			value: [],
			span: 24,
			component: {
				name: 'slot-imageUrls'
			}
		},
		{
			prop: 'recognizedName',
			label: t('识别商品名称'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 100,
					placeholder: t('如：富士微单相机 X100V')
				}
			}
		},
		{
			prop: 'recognizedAmount',
			label: t('参考金额'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('选填'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'recognizedCategory',
			label: t('识别分类'),
			span: 12,
			component: {
				name: 'el-select',
				options: categoryOptions,
				props: {
					filterable: true,
					allowCreate: true,
					clearable: true,
					placeholder: t('请选择或输入分类编码')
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
			prop: 'brand',
			label: t('识别品牌'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					placeholder: t('如：富士 Fujifilm')
				}
			}
		},
		{
			prop: 'modelSpec',
			label: t('型号规格'),
			span: 12,
			component: {
				name: 'el-input',
				props: {
					maxlength: 128,
					placeholder: t('如：X100V 银色 单机')
				}
			}
		},
		{
			prop: 'recognizedTags',
			label: t('识别标签'),
			value: [],
			span: 24,
			component: {
				name: 'el-select',
				props: {
					multiple: true,
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true,
					placeholder: t('输入标签后按回车添加，如：数码、微单、复古')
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
				props: {
					multiple: false,
					class: 'w-full'
				},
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
					placeholder: t('如：gemini-2.5-flash / qwen-vl-max')
				}
			}
		},
		{
			prop: 'costMs',
			label: t('耗时 (ms)'),
			span: 6,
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
			prop: 'isAdopted',
			label: t('是否已采纳'),
			value: false,
			span: 12,
			flex: false,
			hidden: true,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'wishId',
			label: t('关联心愿'),
			span: 12,
			hidden: true,
			component: {
				name: 'el-select',
				options: wishOptions,
				props: {
					filterable: true,
					clearable: true,
					placeholder: t('选填，采纳后关联的心愿商品')
				}
			}
		},
		{
			prop: 'recognizedRemark',
			label: t('综合备注摘要'),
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
		autoSavedRecordId.value = null;
		await Promise.all([loadDictOptions(), loadWishes()]);
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form && !form.rawResponseText) {
			form.rawResponseText = '{}';
		}
	},

	async onOpened(data) {
		if (!Array.isArray(data.imageUrls)) {
			data.imageUrls = [];
		}
		if (!Array.isArray(data.recognizedTags)) {
			data.recognizedTags = [];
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

	plugins: [Plugins.Form.setFocus('recognizedName')]
});

async function saveAndSync() {
	if (recognizing.value || savingMode.value !== null) return;
	const form = Upsert.value?.form;
	if (!form) return;
	await persistDraft(
		form,
		{
			close: () => Upsert.value?.close('save'),
			done: () => Upsert.value?.done()
		},
		true
	);
}

async function persistDraft(
	data: any,
	{ close, done }: { close: () => void; done: () => void },
	sync = false
) {
	if (savingMode.value !== null) return;
	if (recognizing.value) {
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

		const imageUrls = normalizeImageUrls(data.imageUrls);
		const payload: LedgerWishAiRecordItem = {
			ledgerId: data.ledgerId ?? 0,
			imageUrls,
			imageCount: Math.max(1, imageUrls.length),
			recognizedName: data.recognizedName?.trim() ?? '',
			recognizedAmount: data.recognizedAmount ?? null,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			recognizedCategory: data.recognizedCategory?.trim() ?? '',
			recognizedTags: Array.isArray(data.recognizedTags) ? data.recognizedTags : [],
			brand: data.brand?.trim() ?? '',
			modelSpec: data.modelSpec?.trim() ?? '',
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
			if (!wishAiRecordService._permission.adopt) {
				ElMessage.warning(t('无同步心愿权限'));
				return;
			}
			if (payload.recognizeStatus !== 1) {
				ElMessage.warning(t('请先完成识别并核对商品信息'));
				return;
			}
			if (
				!payload.recognizedName ||
				!payload.recognizedAmount ||
				payload.recognizedAmount <= 0
			) {
				ElMessage.warning(t('请填写商品名称和大于 0 的参考金额'));
				return;
			}
		}

		let id = Upsert.value?.mode === 'update' ? data.id : (autoSavedRecordId.value || data.id);
		if (id) {
			payload.id = id;
			await wishAiRecordService.update(payload);
		} else {
			const result = await wishAiRecordService.add(payload);
			id = result.id;
			if (!id) throw new Error(t('保存草稿未返回记录ID，请刷新列表后重试'));
			autoSavedRecordId.value = id;
			Upsert.value?.setForm('id', id);
		}
		draftSaved = true;

		if (sync) {
			await wishAiRecordService.adopt(id);
			ElMessage.success(t('已保存并同步心愿'));
		} else {
			ElMessage.success(t('草稿已保存'));
		}
		close();
		Crud.value?.refresh();
	} catch (error) {
		const message = (error as Error).message || t('请重试');
		ElMessage.error(
			draftSaved && sync ? `${t('草稿已保存，同步心愿失败')}：${message}` : message
		);
		if (draftSaved) Crud.value?.refresh();
	} finally {
		savingMode.value = null;
		done();
	}
}

onMounted(() => {
	loadDictOptions();
	loadWishes();
});
</script>

<style lang="scss" scoped>
.ai-tabs-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.ai-tabs {
	flex: 1;
	min-width: 0;

	:deep(.el-tabs__header) {
		margin-bottom: 0;
	}

	:deep(.el-tabs__nav-wrap::after) {
		display: none;
	}
}

.ai-summary {
	display: inline-flex;
	align-items: center;
	flex-shrink: 0;
	padding-bottom: 6px;
}

.ai-images {
	display: inline-flex;
	align-items: center;
	gap: 4px;

	&__img {
		width: 32px;
		height: 32px;
		border-radius: 6px;
		cursor: pointer;
	}

	&__more {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.ai-result {
	display: flex;
	flex-direction: column;
	gap: 3px;
	line-height: 1.35;

	&__title {
		font-weight: 600;
	}

	&__meta {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}

	&__tags {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
}

.ai-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	color: var(--el-color-primary);
}

.ai-model {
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

.ai-adopted {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 3px;

	&__wish {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		max-width: 140px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.ai-upload-wrap {
	display: flex;
	align-items: flex-start;
	flex-wrap: wrap;
	gap: 10px;
	width: 100%;
}

.ai-upload-actions {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 6px;
}

.ai-upload-list {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
	flex: 1;
	min-width: 0;
}

.ai-upload-item {
	position: relative;
	width: 72px;
	height: 72px;
	border-radius: 6px;
	overflow: hidden;
	border: 1px solid var(--el-border-color-lighter);
	background-color: var(--el-fill-color-lighter);

	&__img {
		width: 100%;
		height: 100%;
		display: block;
	}

	&__remove {
		position: absolute;
		top: 2px;
		right: 2px;
		width: 18px;
		height: 18px;
		border: 0;
		border-radius: 50%;
		background-color: rgba(0, 0, 0, 0.58);
		color: #fff;
		font-size: 13px;
		line-height: 18px;
		text-align: center;
		cursor: pointer;
		padding: 0;
		transition: background-color 0.15s ease;

		&:hover {
			background-color: var(--el-color-danger);
		}
	}
}

.ai-upload-empty {
	font-size: 12px;
	line-height: 1.5;
	color: var(--el-text-color-secondary);
	text-align: left;
}
</style>
