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
				:options="enabledOptions"
				prop="isEnabled"
				:width="160"
				:placeholder="$t('提醒开关')"
			/>
			<cl-select
				:options="repeatModeOptions"
				prop="repeatMode"
				:width="160"
				:placeholder="$t('重复周期')"
			/>
			<cl-select
				:options="soundCodeOptions"
				prop="soundCode"
				:width="160"
				:placeholder="$t('提示音')"
			/>
			<cl-search-key :placeholder="$t('搜索通知标题、正文、时区')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 用户名称 -->
				<template #column-userName="{ scope }">
					<span>{{ scope.row.userName || scope.row.userId || '-' }}</span>
				</template>

				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag v-if="scope.row.ledgerShortName" size="small" type="success" effect="plain">
						{{ scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 所属账本 -->
				<template #column-ledgerId="{ scope }">
					<el-tag v-if="!scope.row.ledgerId" size="small" type="info" effect="plain">
						{{ $t('全局 (0)') }}
					</el-tag>
					<span v-else>#{{ scope.row.ledgerId }}</span>
				</template>

				<!-- 提醒时间 -->
				<template #column-remindTime="{ scope }">
					<div class="reminder-time">
						<div class="reminder-time__main">
							{{ formatShortTime(scope.row.remindTime) }}
						</div>
						<div
							v-if="scope.row.weekendLightMode && scope.row.weekendRemindTime"
							class="reminder-time__sub"
						>
							{{ $t('周末') }} {{ formatShortTime(scope.row.weekendRemindTime) }}
						</div>
					</div>
				</template>

				<!-- 重复周期与星期 -->
				<template #column-repeatMode="{ scope }">
					<div class="reminder-repeat">
						<el-tag
							size="small"
							:type="getRepeatModeTagType(scope.row.repeatMode)"
							effect="light"
						>
							{{ getRepeatModeLabel(scope.row.repeatMode) }}
						</el-tag>
						<div class="reminder-repeat__days">
							{{ formatRepeatDays(scope.row.repeatDays) }}
						</div>
					</div>
				</template>

				<!-- 智能策略 -->
				<template #column-strategy="{ scope }">
					<div class="reminder-tags">
						<el-tag
							v-if="scope.row.smartSkipRecorded"
							size="small"
							type="success"
							effect="plain"
						>
							{{ $t('智能防漏记') }}
						</el-tag>
						<el-tag
							v-if="scope.row.weekendLightMode"
							size="small"
							type="warning"
							effect="plain"
						>
							{{ $t('周末轻量') }}
						</el-tag>
						<el-tag
							v-if="scope.row.followSleepFocus"
							size="small"
							type="info"
							effect="plain"
						>
							{{ $t('跟随睡眠') }}
						</el-tag>
						<el-tag
							v-if="scope.row.hapticEnabled"
							size="small"
							type="primary"
							effect="plain"
						>
							{{ $t('触感震动') }}
						</el-tag>
						<span
							v-if="
								!scope.row.smartSkipRecorded &&
								!scope.row.weekendLightMode &&
								!scope.row.followSleepFocus &&
								!scope.row.hapticEnabled
							"
							class="text-[var(--el-text-color-secondary)]"
						>
							-
						</span>
					</div>
				</template>

				<!-- 休假免打扰 -->
				<template #column-vacation="{ scope }">
					<div v-if="scope.row.vacationEnabled" class="reminder-vacation">
						<el-tag size="small" type="warning">{{ $t('休假中') }}</el-tag>
						<div
							v-if="scope.row.vacationStartDate || scope.row.vacationEndDate"
							class="reminder-vacation__dates"
						>
							{{ scope.row.vacationStartDate || '...' }} ~
							{{ scope.row.vacationEndDate || '...' }}
						</div>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">{{ $t('关闭') }}</span>
				</template>

				<!-- 通知文案 -->
				<template #column-notifyTitle="{ scope }">
					<div class="reminder-notify">
						<div class="reminder-notify__title">{{ scope.row.notifyTitle || '-' }}</div>
						<div v-if="scope.row.notifyContent" class="reminder-notify__content">
							{{ scope.row.notifyContent }}
						</div>
					</div>
				</template>

				<!-- 最近推送 -->
				<template #column-lastNotifiedAt="{ scope }">
					<span>{{ formatDateTime(scope.row.lastNotifiedAt) }}</span>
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
			<!-- 生效星期选择 -->
			<template #slot-repeatDays="{ scope }">
				<el-checkbox-group
					:model-value="parseRepeatDays(scope.repeatDays)"
					:disabled="scope.repeatMode !== 'custom'"
					@update:model-value="val => onRepeatDaysChange(val as string[], scope)"
				>
					<el-checkbox
						v-for="day in weekdayOptions"
						:key="day.value"
						:value="day.value"
						:label="day.value"
					>
						{{ day.label }}
					</el-checkbox>
				</el-checkbox-group>
			</template>

			<!-- 休假日期范围 -->
			<template #slot-vacationRange="{ scope }">
				<el-date-picker
					:model-value="getVacationRange(scope) ?? undefined"
					type="daterange"
					value-format="YYYY-MM-DD"
					:start-placeholder="$t('开始日期')"
					:end-placeholder="$t('结束日期')"
					clearable
					class="w-full"
					@update:model-value="val => onVacationRangeChange(val, scope)"
				/>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-reminder'
});

import { onMounted } from 'vue';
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
import { reminderService, type LedgerReminderItem } from '../../service';

const { t } = useI18n();

const DEFAULT_NOTIFY_TITLE = '今天有值得记录的美好生活吗?';
const DEFAULT_NOTIFY_CONTENT = '轻触开启，用 10 秒记下今日的咖啡与微风。';

const repeatModeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.reminderRepeatMode, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.reminderRepeatMode
});
const soundCodeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.reminderSoundCode, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.reminderSoundCode
});

const enabledOptions = [
	{ label: t('已开启'), value: true },
	{ label: t('已关闭'), value: false }
];

const weekdayOptions = [
	{ label: t('周一'), value: '1' },
	{ label: t('周二'), value: '2' },
	{ label: t('周三'), value: '3' },
	{ label: t('周四'), value: '4' },
	{ label: t('周五'), value: '5' },
	{ label: t('周六'), value: '6' },
	{ label: t('周日'), value: '7' }
];

const weekdayMap: Record<string, string> = {
	'1': '周一',
	'2': '周二',
	'3': '周三',
	'4': '周四',
	'5': '周五',
	'6': '周六',
	'7': '周日'
};

const timezoneOptions = [
	{ label: 'Asia/Shanghai (北京时间)', value: 'Asia/Shanghai' },
	{ label: 'Asia/Hong_Kong (香港)', value: 'Asia/Hong_Kong' },
	{ label: 'Asia/Taipei (台北)', value: 'Asia/Taipei' },
	{ label: 'Asia/Tokyo (东京)', value: 'Asia/Tokyo' },
	{ label: 'Asia/Singapore (新加坡)', value: 'Asia/Singapore' },
	{ label: 'America/Los_Angeles (洛杉矶)', value: 'America/Los_Angeles' },
	{ label: 'America/New_York (纽约)', value: 'America/New_York' },
	{ label: 'Europe/London (伦敦)', value: 'Europe/London' },
	{ label: 'UTC', value: 'UTC' }
];

function getRepeatDaysPreset(mode?: string): string {
	switch (mode) {
		case 'workdays':
			return '1,2,3,4,5';
		case 'weekends':
			return '6,7';
		case 'daily':
		default:
			return '1,2,3,4,5,6,7';
	}
}

function parseRepeatDays(raw?: string): string[] {
	if (!raw) return ['1', '2', '3', '4', '5', '6', '7'];
	return raw
		.split(',')
		.map(s => s.trim())
		.filter(Boolean);
}

function onRepeatDaysChange(values: string[], scope: LedgerReminderItem) {
	const sorted = [...new Set(values || [])].sort((a, b) => Number(a) - Number(b));
	scope.repeatDays = sorted.join(',');
}

function getVacationRange(scope: LedgerReminderItem): [string, string] | null {
	if (scope.vacationStartDate && scope.vacationEndDate) {
		return [scope.vacationStartDate, scope.vacationEndDate];
	}
	return null;
}

function onVacationRangeChange(val: [string, string] | null, scope: LedgerReminderItem) {
	scope.vacationStartDate = val?.[0] || null;
	scope.vacationEndDate = val?.[1] || null;
}

function getRepeatModeLabel(mode?: string) {
	const found = repeatModeOptions.value.find(item => item.value === mode);
	if (found) return found.label;
	const fallback: Record<string, string> = {
		daily: '每天',
		workdays: '仅工作日',
		weekends: '仅周末',
		custom: '自定义'
	};
	return fallback[mode || ''] || mode || '-';
}

function getRepeatModeTagType(mode?: string): any {
	return (
		LEDGER_TAG_TYPE_MAPS.reminderRepeatMode[
			mode as keyof typeof LEDGER_TAG_TYPE_MAPS.reminderRepeatMode
		] || 'info'
	);
}

function formatRepeatDays(raw?: string) {
	const list = parseRepeatDays(raw);
	if (list.length === 7) return t('周一至周日');
	if (list.join(',') === '1,2,3,4,5') return t('周一至周五');
	if (list.join(',') === '6,7') return t('周六、周日');
	return list.map(d => weekdayMap[d] || d).join('、') || '-';
}

function formatShortTime(value?: string) {
	if (!value) return '-';
	return value.length >= 5 ? value.slice(0, 5) : value;
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

// cl-crud
const Crud = useCrud(
	{
		service: reminderService,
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
			prop: 'userName',
			label: t('所属用户'),
			minWidth: 160,
			showOverflowTooltip: true,
			fixed: 'left'
		},
		{
			prop: 'ledgerId',
			label: t('账本'),
			width: 95
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'isEnabled',
			label: t('提醒开关'),
			width: 95,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'remindTime',
			label: t('提醒时间'),
			width: 115,
			sortable: 'custom'
		},
		{
			prop: 'repeatMode',
			label: t('重复周期'),
			minWidth: 150
		},
		{
			prop: 'soundCode',
			label: t('提示音'),
			width: 110,
			dict: soundCodeOptions
		},
		{
			prop: 'strategy',
			label: t('智能策略'),
			minWidth: 200
		},
		{
			prop: 'vacation',
			label: t('休假免打扰'),
			minWidth: 155
		},
		{
			prop: 'notifyTitle',
			label: t('通知文案'),
			align: 'left',
			minWidth: 220
		},
		{
			prop: 'timezone',
			label: t('时区'),
			minWidth: 130,
			showOverflowTooltip: true
		},
		{
			prop: 'lastNotifiedAt',
			label: t('最近推送'),
			minWidth: 145,
			sortable: 'custom'
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 145,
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
		labelWidth: '115px'
	},
	items: [
		{
			prop: 'userId',
			label: t('所属用户ID'),
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 1,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('留空默认当前登录用户'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'ledgerId',
			label: t('所属账本ID'),
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 0,
					'controls-position': 'right',
					placeholder: t('0 表示用户全局提醒'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'isEnabled',
			label: t('每日记账提醒'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'remindTime',
			label: t('提醒时间'),
			value: '21:30:00',
			span: 12,
			required: true,
			component: {
				name: 'el-time-picker',
				props: {
					format: 'HH:mm',
					valueFormat: 'HH:mm:ss',
					placeholder: t('请选择提醒时间'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'timezone',
			label: t('用户时区'),
			value: 'Asia/Shanghai',
			span: 12,
			component: {
				name: 'el-select',
				options: timezoneOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true
				}
			}
		},
		{
			prop: 'soundCode',
			label: t('提示音'),
			value: 'water_drop',
			span: 12,
			component: {
				name: 'el-select',
				options: soundCodeOptions,
				props: {
					placeholder: t('请选择提示音')
				}
			}
		},
		{
			prop: 'repeatMode',
			label: t('重复周期'),
			value: 'daily',
			span: 24,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: repeatModeOptions,
				on: {
					change(val: string) {
						const form = Upsert.value?.form;
						if (form && val !== 'custom') {
							form.repeatDays = getRepeatDaysPreset(val);
						}
					}
				}
			}
		},
		{
			prop: 'repeatDays',
			label: t('生效星期'),
			value: '1,2,3,4,5,6,7',
			span: 24,
			component: {
				name: 'slot-repeatDays'
			}
		},
		{
			prop: 'smartSkipRecorded',
			label: t('智能防漏记'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'hapticEnabled',
			label: t('触感震动反馈'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'weekendLightMode',
			label: t('周末轻量模式'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'weekendRemindTime',
			label: t('周末提醒时间'),
			value: '22:00:00',
			span: 12,
			hidden: ({ scope }) => !scope.weekendLightMode,
			component: {
				name: 'el-time-picker',
				props: {
					format: 'HH:mm',
					valueFormat: 'HH:mm:ss',
					placeholder: t('请选择周末提醒时间'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'followSleepFocus',
			label: t('跟随睡眠专注'),
			value: true,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'vacationEnabled',
			label: t('休假免打扰'),
			value: false,
			span: 12,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'vacationRange',
			label: t('休假日期范围'),
			span: 24,
			hidden: ({ scope }) => !scope.vacationEnabled,
			component: {
				name: 'slot-vacationRange'
			}
		},
		{
			prop: 'notifyTitle',
			label: t('通知标题'),
			value: DEFAULT_NOTIFY_TITLE,
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					showWordLimit: true,
					placeholder: DEFAULT_NOTIFY_TITLE
				}
			}
		},
		{
			prop: 'notifyContent',
			label: t('通知正文'),
			value: DEFAULT_NOTIFY_CONTENT,
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 200,
					showWordLimit: true,
					placeholder: DEFAULT_NOTIFY_CONTENT
				}
			}
		}
	],

	async onOpen() {
		await refreshLedgerDict([
			LEDGER_DICT_KEYS.reminderRepeatMode,
			LEDGER_DICT_KEYS.reminderSoundCode
		]);
	},

	onSubmit(data, { next }) {
		const repeatMode = data.repeatMode || 'daily';
		const repeatDays =
			repeatMode === 'custom' ? data.repeatDays || '' : getRepeatDaysPreset(repeatMode);

		const payload: LedgerReminderItem = {
			userId: data.userId || undefined,
			ledgerId: data.ledgerId ?? 0,
			isEnabled: data.isEnabled !== false,
			remindTime: data.remindTime || '21:30:00',
			timezone: data.timezone || 'Asia/Shanghai',
			repeatMode,
			repeatDays,
			smartSkipRecorded: data.smartSkipRecorded !== false,
			weekendLightMode: data.weekendLightMode !== false,
			weekendRemindTime: data.weekendRemindTime || '22:00:00',
			soundCode: data.soundCode || 'water_drop',
			hapticEnabled: data.hapticEnabled !== false,
			notifyTitle: (data.notifyTitle || DEFAULT_NOTIFY_TITLE).trim(),
			notifyContent: (data.notifyContent || DEFAULT_NOTIFY_CONTENT).trim(),
			followSleepFocus: data.followSleepFocus !== false,
			vacationEnabled: Boolean(data.vacationEnabled),
			vacationStartDate: data.vacationEnabled ? data.vacationStartDate || null : null,
			vacationEndDate: data.vacationEnabled ? data.vacationEndDate || null : null
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		next(payload);
	},

	plugins: [Plugins.Form.setFocus('notifyTitle')]
});

onMounted(() => {
	refreshLedgerDict([
		LEDGER_DICT_KEYS.reminderRepeatMode,
		LEDGER_DICT_KEYS.reminderSoundCode
	]);
});
</script>

<style lang="scss" scoped>
.reminder-time {
	display: flex;
	flex-direction: column;
	align-items: center;
	line-height: 1.35;

	&__main {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		font-variant-numeric: tabular-nums;
	}
}

.reminder-repeat {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;

	&__days {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.reminder-tags {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 4px;
}

.reminder-vacation {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;

	&__dates {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		font-variant-numeric: tabular-nums;
	}
}

.reminder-notify {
	display: flex;
	flex-direction: column;
	line-height: 1.4;

	&__title {
		font-weight: 500;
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
</style>
