<template>
	<cl-crud ref="Crud">
		<cl-row>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>
			<cl-multi-delete-btn>
				<cl-svg name="delete" class="mr-[5px]" />
				{{ $t('删除') }}
			</cl-multi-delete-btn>
			<el-button type="danger" plain @click="onClear">
				<cl-svg name="delete" class="mr-[5px]" />
				{{ $t('清空异常') }}
			</el-button>
			<el-button type="warning" plain :loading="testing" @click="onTestAlert">
				<el-icon v-if="!testing" class="mr-[5px]"><Bell /></el-icon>
				{{ $t('发送测试告警') }}
			</el-button>

			<cl-flex1 />

			<cl-select
				:options="mailStatusOptions"
				prop="mailStatus"
				:width="140"
				:placeholder="$t('邮件状态')"
			/>
			<cl-select
				:options="resolvedOptions"
				prop="resolved"
				:width="130"
				:placeholder="$t('处理状态')"
			/>
			<cl-search-key :placeholder="$t('搜索异常类、错误信息、接口路径、Logger')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<template #column-exception_class="{ scope }">
					<div class="error-class-cell">
						<span class="error-class-cell__short" :title="scope.row.exception_class">
							{{ shortExceptionName(scope.row.exception_class) }}
						</span>
						<span class="error-class-cell__logger" :title="scope.row.logger_name">
							{{ scope.row.logger_name || '-' }}
						</span>
					</div>
				</template>

				<template #column-error_message="{ scope }">
					<span class="error-msg-text">{{ scope.row.error_message || '-' }}</span>
				</template>

				<template #column-request_uri="{ scope }">
					<div v-if="scope.row.request_uri" class="req-cell">
						<el-tag size="small" type="info" effect="plain" class="mr-[6px]">
							{{ scope.row.request_method || 'HTTP' }}
						</el-tag>
						<span class="req-cell__uri" :title="scope.row.request_uri">
							{{ scope.row.request_uri }}
						</span>
					</div>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<template #column-user_name="{ scope }">
					<span v-if="scope.row.user_name || scope.row.user_id">
						{{ scope.row.user_name || scope.row.user_id }}
					</span>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<template #column-mail_status="{ scope }">
					<el-tooltip
						v-if="scope.row.mail_error"
						:content="scope.row.mail_error"
						placement="top"
					>
						<el-tag size="small" :type="mailStatusTagType(scope.row.mail_status)">
							{{ mailStatusLabels[scope.row.mail_status] || scope.row.mail_status }}
						</el-tag>
					</el-tooltip>
					<el-tag v-else size="small" :type="mailStatusTagType(scope.row.mail_status)">
						{{ mailStatusLabels[scope.row.mail_status] || scope.row.mail_status }}
					</el-tag>
				</template>

				<template #column-resolved="{ scope }">
					<el-switch
						:model-value="Boolean(scope.row.resolved)"
						@change="val => onToggleResolved(scope.row, Boolean(val))"
					/>
				</template>

				<template #slot-detail="{ scope }">
					<el-button text bg type="primary" size="small" @click="openDetail(scope.row.id)">
						<el-icon class="mr-[4px]"><Document /></el-icon>
						{{ $t('堆栈详情') }}
					</el-button>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 异常详情与堆栈弹窗 -->
		<el-dialog
			v-model="detailVisible"
			:title="$t('异常详情')"
			width="780px"
			destroy-on-close
		>
			<div v-loading="detailLoading" class="error-detail">
				<el-descriptions :column="2" border size="small">
					<el-descriptions-item :label="$t('异常ID')">
						{{ detail.id ?? '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('发生时间')">
						{{ formatTime(detail.created_at) }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('运行环境')">
						{{ detail.app_env || '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('来源')">
						{{ sourceLabels[detail.source] || detail.source || '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('异常类型')" :span="2">
						<span class="error-msg-text">{{ detail.exception_class || '-' }}</span>
					</el-descriptions-item>
					<el-descriptions-item :label="$t('错误信息')" :span="2">
						{{ detail.error_message || '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('请求接口')" :span="2">
						{{
							detail.request_uri
								? `${detail.request_method || ''} ${detail.request_uri}`.trim()
								: '-'
						}}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('触发用户')">
						{{
							detail.user_name || detail.user_id
								? `${detail.user_name || '-'} (${detail.user_id ?? '-'})`
								: '-'
						}}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('客户端IP')">
						{{ detail.client_ip || '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('Logger')" :span="2">
						{{ detail.logger_name || '-' }}
					</el-descriptions-item>
					<el-descriptions-item :label="$t('邮件状态')">
						<el-tag size="small" :type="mailStatusTagType(detail.mail_status)">
							{{ mailStatusLabels[detail.mail_status] || detail.mail_status || '-' }}
						</el-tag>
					</el-descriptions-item>
					<el-descriptions-item :label="$t('收件邮箱')">
						{{ detail.mail_to || '-' }}
					</el-descriptions-item>
					<el-descriptions-item v-if="detail.mail_error" :label="$t('邮件失败原因')" :span="2">
						<span class="error-msg-text">{{ detail.mail_error }}</span>
					</el-descriptions-item>
				</el-descriptions>

				<div class="error-detail__stack-header">
					<span>{{ $t('完整异常堆栈') }}</span>
					<el-button size="small" @click="copyStackTrace">
						<el-icon class="mr-[4px]"><CopyDocument /></el-icon>
						{{ $t('复制堆栈') }}
					</el-button>
				</div>
				<pre class="error-detail__stack">{{ detail.stack_trace || $t('无堆栈信息') }}</pre>
			</div>
		</el-dialog>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({ name: 'sys-error-log' });

import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Bell, CopyDocument, Document } from '@element-plus/icons-vue';
import { useCrud, useTable } from '@cool-vue/crud';
import { useI18n } from 'vue-i18n';
import dayjs from 'dayjs';
import { BaseService } from '/@/hpwtop/service';

const { t } = useI18n();

class SysErrorLogService extends BaseService {
	constructor() {
		super('admin/base/sys/errorLog');
	}

	resolve(ids: number[], resolved: boolean) {
		return this.request({
			url: '/resolve',
			method: 'POST',
			data: { ids, resolved }
		});
	}

	clear() {
		return this.request({
			url: '/clear',
			method: 'POST'
		});
	}

	test() {
		return this.request({
			url: '/test',
			method: 'POST'
		});
	}
}

const api = new SysErrorLogService();

const mailStatusOptions = [
	{ label: t('已发送'), value: 'sent' },
	{ label: t('限流跳过'), value: 'throttled' },
	{ label: t('发送失败'), value: 'failed' },
	{ label: t('未开启'), value: 'skipped' }
];

const resolvedOptions = [
	{ label: t('未处理'), value: 'false' },
	{ label: t('已处理'), value: 'true' }
];

const mailStatusLabels: Record<string, string> = {
	pending: t('发送中'),
	sent: t('已发送'),
	throttled: t('限流跳过'),
	failed: t('发送失败'),
	skipped: t('未开启')
};

const sourceLabels: Record<string, string> = {
	http: t('HTTP接口'),
	logback: t('后台日志'),
	test: t('测试告警')
};

function mailStatusTagType(status?: string): any {
	switch (status) {
		case 'sent':
			return 'success';
		case 'failed':
			return 'danger';
		case 'throttled':
			return 'warning';
		default:
			return 'info';
	}
}

function shortExceptionName(name?: string) {
	if (!name) return '-';
	const idx = name.lastIndexOf('.');
	return idx >= 0 ? name.slice(idx + 1) : name;
}

function formatTime(value?: string) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : value;
}

const Crud = useCrud(
	{
		service: api
	},
	app => {
		app.refresh();
	}
);

const Table = useTable({
	contextMenu: ['refresh', 'delete'],
	columns: [
		{ type: 'selection', width: 55, fixed: 'left' },
		{ type: 'index', label: t('序号'), width: 60, fixed: 'left' },
		{
			prop: 'created_at',
			label: t('发生时间'),
			minWidth: 165,
			fixed: 'left',
			formatter: row => formatTime(row.created_at)
		},
		{
			prop: 'exception_class',
			label: t('异常类型 / Logger'),
			align: 'left',
			minWidth: 210
		},
		{
			prop: 'error_message',
			label: t('错误信息'),
			align: 'left',
			minWidth: 240,
			showOverflowTooltip: true
		},
		{
			prop: 'request_uri',
			label: t('请求接口'),
			align: 'left',
			minWidth: 210
		},
		{
			prop: 'user_name',
			label: t('所属用户'),
			minWidth: 110,
			showOverflowTooltip: true
		},
		{
			prop: 'app_env',
			label: t('环境'),
			width: 80
		},
		{
			prop: 'mail_status',
			label: t('邮件告警'),
			width: 100
		},
		{
			prop: 'resolved',
			label: t('已处理'),
			width: 85
		},
		{
			type: 'op',
			width: 170,
			buttons: ['slot-detail', 'delete']
		}
	]
});

const detailVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<Record<string, any>>({});
const testing = ref(false);

async function openDetail(id: number) {
	detailVisible.value = true;
	detailLoading.value = true;
	detail.value = {};
	try {
		detail.value = (await api.info({ id })) || {};
	} finally {
		detailLoading.value = false;
	}
}

async function copyStackTrace() {
	const text = detail.value.stack_trace || '';
	if (!text) return;
	try {
		await navigator.clipboard.writeText(text);
		ElMessage.success(t('已复制到剪贴板'));
	} catch {
		ElMessage.warning(t('复制失败，请手动选中复制'));
	}
}

async function onToggleResolved(row: Record<string, any>, val: boolean) {
	await api.resolve([row.id], val);
	row.resolved = val;
	ElMessage.success(val ? t('已标记为已处理') : t('已标记为未处理'));
}

async function onClear() {
	await ElMessageBox.confirm(t('确定清空所有异常记录吗？'), t('提示'), {
		type: 'warning'
	});
	await api.clear();
	ElMessage.success(t('清空成功'));
	Crud.value?.refresh();
}

async function onTestAlert() {
	testing.value = true;
	try {
		const res: any = await api.test();
		if (res?.mailStatus === 'sent') {
			ElMessage.success(t('测试异常已入库，告警邮件已发送'));
		} else if (res?.mailStatus === 'failed') {
			ElMessage.warning(t('测试异常已入库，但邮件发送失败：') + (res?.mailError || ''));
		} else {
			ElMessage.info(t('测试异常已入库（当前邮件未开启或未配置）'));
		}
		Crud.value?.refresh();
	} finally {
		testing.value = false;
	}
}
</script>

<style lang="scss" scoped>
.error-class-cell {
	display: flex;
	flex-direction: column;
	line-height: 1.35;

	&__short {
		font-weight: 600;
		color: var(--el-color-danger);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__logger {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.error-msg-text {
	color: var(--el-color-danger);
}

.req-cell {
	display: flex;
	align-items: center;

	&__uri {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.error-detail {
	&__stack-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 14px 0 8px;
		font-size: 13px;
		font-weight: 600;
	}

	&__stack {
		margin: 0;
		padding: 12px;
		max-height: 380px;
		overflow: auto;
		border-radius: 6px;
		background: #111827;
		color: #f9fafb;
		font-size: 12px;
		line-height: 1.5;
		white-space: pre-wrap;
		word-break: break-all;
	}
}
</style>
