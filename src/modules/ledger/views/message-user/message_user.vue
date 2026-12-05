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
				:options="messageFilterOptions"
				prop="messageId"
				:width="160"
				:placeholder="$t('所属消息')"
			/>
			<cl-select
				:options="readStatusOptions"
				prop="isRead"
				:width="160"
				:placeholder="$t('阅读状态')"
			/>
			<cl-search-key :placeholder="$t('搜索消息标题、用户ID')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 关联消息 -->
				<template #column-messageTitle="{ scope }">
					<div class="msg-user-title">
						<div class="msg-user-title__main">
							<span>{{ scope.row.messageTitle || `#${scope.row.messageId}` }}</span>
							<el-tag
								v-if="scope.row.msgType"
								size="small"
								:type="getMsgTypeTagType(scope.row.msgType)"
								effect="light"
								class="ml-[6px]"
							>
								{{ getMsgTypeLabel(scope.row.msgType) }}
							</el-tag>
						</div>
						<div class="msg-user-title__sub">ID: #{{ scope.row.messageId }}</div>
					</div>
				</template>

				<!-- 阅读时间 -->
				<template #column-readAt="{ scope }">
					<span>{{ formatDateTime(scope.row.readAt) }}</span>
				</template>

				<!-- 创建时间 -->
				<template #column-createdAt="{ scope }">
					<span>{{ formatDateTime(scope.row.createdAt) }}</span>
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
	name: 'ledger-message-user'
});

import { computed, onMounted, ref } from 'vue';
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
	messageService,
	messageUserService,
	type LedgerMessageItem,
	type LedgerMessageUserItem
} from '../../service';

const { t } = useI18n();

const msgTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.msgType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.msgType
});

const readStatusOptions = [
	{ label: t('已读'), value: true },
	{ label: t('未读'), value: false }
];

const messageList = ref<LedgerMessageItem[]>([]);
const messageFilterOptions = computed(() =>
	messageList.value
		.filter(item => item.id !== undefined)
		.map(item => ({
			label: `[#${item.id}] ${item.title || ''}`,
			value: item.id!
		}))
);

async function loadMessages() {
	const list = await messageService.list();
	messageList.value = list || [];
}

function getMsgTypeLabel(msgType?: string) {
	const found = msgTypeOptions.value.find(item => item.value === msgType);
	return found ? found.label : msgType || '-';
}

function getMsgTypeTagType(msgType?: string): any {
	return (
		LEDGER_TAG_TYPE_MAPS.msgType[
			msgType as keyof typeof LEDGER_TAG_TYPE_MAPS.msgType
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
		service: messageUserService,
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
			prop: 'messageTitle',
			label: t('关联消息'),
			align: 'left',
			minWidth: 260,
			fixed: 'left'
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			width: 110,
			sortable: 'custom'
		},
		{
			prop: 'isRead',
			label: t('是否已读'),
			width: 100,
			sortable: 'custom',
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'readAt',
			label: t('阅读时间'),
			minWidth: 160,
			sortable: 'custom'
		},
		{
			prop: 'createdAt',
			label: t('创建时间'),
			minWidth: 160,
			sortable: 'custom'
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 160,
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
		width: '620px',
		draggable: true
	},
	props: {
		labelWidth: '100px'
	},
	items: [
		{
			prop: 'messageId',
			label: t('关联消息'),
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				options: messageFilterOptions,
				props: {
					filterable: true,
					placeholder: t('请选择消息')
				}
			}
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('留空默认当前用户'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'isRead',
			label: t('是否已读'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch',
				on: {
					change(val: boolean) {
						const form = Upsert.value?.form;
						if (!form) return;
						if (val && !form.readAt) {
							form.readAt = dayjs().format('YYYY-MM-DDTHH:mm:ssZ');
						} else if (!val) {
							form.readAt = null;
						}
					}
				}
			}
		},
		{
			prop: 'readAt',
			label: t('阅读时间'),
			span: 24,
			hidden: ({ scope }) => !scope.isRead,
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
		}
	],

	async onOpen() {
		await Promise.all([refreshLedgerDict([LEDGER_DICT_KEYS.msgType]), loadMessages()]);
	},

	async onOpened(data) {
		if (data?.readAt) {
			data.readAt = dayjs(data.readAt).format('YYYY-MM-DDTHH:mm:ssZ');
		}
	},

	onSubmit(data, { next }) {
		const isRead = Boolean(data.isRead);
		const payload: LedgerMessageUserItem = {
			messageId: data.messageId,
			userId: data.userId || undefined,
			isRead,
			readAt: isRead
				? data.readAt
					? dayjs(data.readAt).format('YYYY-MM-DDTHH:mm:ssZ')
					: dayjs().format('YYYY-MM-DDTHH:mm:ssZ')
				: null
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('messageId')]
});

onMounted(() => {
	refreshLedgerDict([LEDGER_DICT_KEYS.msgType]);
	loadMessages();
});
</script>

<style lang="scss" scoped>
.msg-user-title {
	display: flex;
	flex-direction: column;
	line-height: 1.4;

	&__main {
		display: flex;
		align-items: center;
		font-weight: 500;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}
</style>
