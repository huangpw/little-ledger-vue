<template>
	<cl-crud ref="Crud">
		<cl-row>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>
			<cl-flex1 />
			<cl-select
				:options="channelOptions"
				prop="channel"
				:width="160"
				:placeholder="$t('发送渠道')"
			/>
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('发送状态')"
			/>
			<cl-search-key :placeholder="$t('搜索手机号、邮箱、场景或请求ID')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<template #column-status="{ scope }">
					<el-tag
						size="small"
						:type="
							scope.row.status === 'success'
								? 'success'
								: scope.row.status === 'failed'
									? 'danger'
									: 'info'
						"
					>
						{{ statusLabels[scope.row.status] || scope.row.status }}
					</el-tag>
				</template>
				<template #column-error_message="{ scope }">
					<span :class="{ 'send-record-error': scope.row.status === 'failed' }">
						{{ scope.row.error_message || '-' }}
					</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({ name: 'sys-send-record' });

import { useCrud, useTable } from '@cool-vue/crud';
import { useI18n } from 'vue-i18n';
import dayjs from 'dayjs';
import { BaseService } from '/@/hpwtop/service';

const { t } = useI18n();
const api = new BaseService('admin/base/sys/sendRecord');
const channelOptions = [
	{ label: t('短信'), value: 'sms' },
	{ label: t('邮箱'), value: 'email' }
];
const statusOptions = [
	{ label: t('发送中'), value: 'sending' },
	{ label: t('通道已受理'), value: 'success' },
	{ label: t('发送失败'), value: 'failed' }
];
const statusLabels: Record<string, string> = {
	sending: t('发送中'),
	success: t('通道已受理'),
	failed: t('发送失败')
};
const sceneLabels: Record<string, string> = {
	verification: t('验证码'),
	text: t('文本邮件'),
	html: t('HTML邮件')
};

function formatTime(value?: string) {
	if (!value) return '-';
	const date = dayjs(value);
	return date.isValid() ? date.format('YYYY-MM-DD HH:mm:ss') : value;
}

const Crud = useCrud({ service: api }, app => {
	app.refresh();
});

const Table = useTable({
	contextMenu: ['refresh'],
	columns: [
		{ type: 'index', label: t('序号'), width: 60 },
		{ prop: 'id', label: 'ID', width: 90 },
		{ prop: 'channel', label: t('渠道'), width: 85, dict: channelOptions },
		{
			prop: 'scene',
			label: t('业务场景'),
			minWidth: 110,
			formatter: row => sceneLabels[row.scene] || row.scene || '-'
		},
		{ prop: 'recipient', label: t('接收人'), minWidth: 180, showOverflowTooltip: true },
		{ prop: 'subject', label: t('主题'), minWidth: 150, showOverflowTooltip: true },
		{ prop: 'status', label: t('状态'), width: 120 },
		{ prop: 'provider', label: t('服务商'), width: 90 },
		{ prop: 'request_id', label: t('请求ID'), minWidth: 150, showOverflowTooltip: true },
		{ prop: 'error_code', label: t('错误码'), minWidth: 130, showOverflowTooltip: true },
		{ prop: 'error_message', label: t('失败原因'), minWidth: 220, showOverflowTooltip: true },
		{
			prop: 'created_at',
			label: t('发送时间'),
			minWidth: 170,
			formatter: row => formatTime(row.created_at)
		},
		{
			prop: 'completed_at',
			label: t('完成时间'),
			minWidth: 170,
			formatter: row => formatTime(row.completed_at)
		},
		{
			prop: 'expire_at',
			label: t('验证码有效期'),
			minWidth: 170,
			formatter: row => formatTime(row.expire_at)
		},
		{ prop: 'duration_ms', label: t('耗时(ms)'), width: 110 }
	]
});
</script>

<style lang="scss" scoped>

.send-record-error {
	color: var(--el-color-danger);
}
</style>
