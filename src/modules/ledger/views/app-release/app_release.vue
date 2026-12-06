<template>
	<cl-crud ref="Crud">
		<cl-row>
			<!-- 默认按钮顺序：新增、删除、刷新 -->
			<cl-add-btn>
				<cl-svg name="plus" class="mr-[5px]" />
				新增
			</cl-add-btn>
			<cl-multi-delete-btn>
				<cl-svg name="delete" class="mr-[5px]" />
				删除
			</cl-multi-delete-btn>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				刷新
			</cl-refresh-btn>
			<el-button :icon="Link" plain @click="openDownloadPage">下载中心</el-button>
			<cl-flex1 />
			<el-select
				v-model="filters.platform"
				clearable
				placeholder="全部平台"
				style="width: 170px; margin-right: 8px"
				@change="refreshTable"
			>
				<el-option
					v-for="item in PLATFORM_OPTIONS"
					:key="item.value"
					:label="item.label"
					:value="item.value"
				/>
			</el-select>
			<el-select
				v-model="filters.status"
				clearable
				placeholder="发布状态"
				style="width: 120px; margin-right: 8px"
				@change="refreshTable"
			>
				<el-option label="已发布" :value="1" />
				<el-option label="草稿/下架" :value="0" />
			</el-select>
			<cl-search-key placeholder="搜索版本号、文件名、更新日志" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 版本号 -->
				<template #column-version="{ scope }">
					<div class="ver-cell">
						<span class="ver-cell__num">v{{ scope.row.version }}</span>
						<el-tag
							v-if="scope.row.isLatest"
							size="small"
							type="success"
							effect="dark"
						>
							最新
						</el-tag>
						<el-tag
							v-if="scope.row.isForce"
							size="small"
							type="danger"
							effect="plain"
						>
							强制
						</el-tag>
					</div>
				</template>

				<!-- 平台 -->
				<template #column-platform="{ scope }">
					<el-tag size="small" :type="platformTagType(scope.row.platform)" effect="light">
						{{ scope.row.platformName || platformLabel(scope.row.platform) }}
					</el-tag>
				</template>

				<!-- 安装包信息 -->
				<template #column-fileName="{ scope }">
					<div class="pkg-cell">
						<div class="pkg-cell__name" :title="scope.row.fileName || scope.row.downloadUrl">
							{{ scope.row.fileName || '-' }}
						</div>
						<div class="pkg-cell__meta">
							<span v-if="scope.row.packageFormat">{{ scope.row.packageFormat }}</span>
							<span v-if="scope.row.fileSizeText">{{ scope.row.fileSizeText }}</span>
						</div>
					</div>
				</template>

				<!-- 状态 -->
				<template #column-status="{ scope }">
					<el-tag size="small" :type="scope.row.status === 1 ? 'success' : 'info'">
						{{ scope.row.status === 1 ? '已发布' : '草稿/下架' }}
					</el-tag>
				</template>

				<!-- 操作列 -->
				<template #slot-set-latest="{ scope }">
					<el-button
						v-if="!scope.row.isLatest"
						size="small"
						plain
						type="success"
						:icon="Top"
						@click="handleSetLatest(scope.row)"
					>
						设为最新
					</el-button>
					<el-button
						v-if="scope.row.downloadUrl"
						size="small"
						plain
						type="primary"
						:icon="CopyDocument"
						@click="copyDownloadUrl(scope.row)"
					>
						复制链接
					</el-button>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增 / 编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<template #slot-packageUpload="{ scope }">
				<div class="pkg-upload-box">
					<el-upload
						class="pkg-uploader"
						drag
						:show-file-list="false"
						:http-request="options => handlePackageUpload(options, scope)"
						:disabled="uploading"
						accept=".dmg,.exe,.msi,.ipa,.apk,.zip,.tar.gz,.AppImage"
					>
						<div class="pkg-uploader__inner">
							<el-icon class="pkg-uploader__icon"><UploadFilled /></el-icon>
							<div class="pkg-uploader__text">
								{{
									uploading
										? `正在上传安装包（${uploadPercent}%）...`
										: '点击或拖拽打包好的软件到此处上传'
								}}
							</div>
							<div class="pkg-uploader__tip">
								支持 Win (.exe/.msi)、Mac (.dmg)、iOS (.ipa)、Android (.apk)，上传后自动填充地址、大小、格式与 SHA-256
							</div>
						</div>
					</el-upload>
					<el-progress
						v-if="uploading"
						:percentage="uploadPercent"
						:stroke-width="6"
						class="mt-[8px]"
					/>
					<div v-if="scope.fileName" class="pkg-uploaded-info">
						<span>已关联文件：{{ scope.fileName }}</span>
						<span v-if="scope.fileSizeText">{{ scope.fileSizeText }}</span>
					</div>
				</div>
			</template>
		</cl-upsert>
	</cl-crud>
</template>

<script setup lang="ts">
defineOptions({
	name: 'ledger-app-release'
});

import { reactive, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage, ElMessageBox, type UploadRequestOptions } from 'element-plus';
import { CopyDocument, Link, Top, UploadFilled } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { config } from '/@/config';
import {
	appReleaseService,
	type LedgerAppReleaseItem
} from '../../service';

const PLATFORM_OPTIONS = [
	{
		value: 'macos-arm64',
		label: 'macOS (Apple Silicon)',
		desc: '适用于 M1 / M2 / M3 / M4 芯片 Mac，原生 Tauri 桌面端',
		format: '.dmg',
		tagType: 'success'
	},
	{
		value: 'macos-x64',
		label: 'macOS (Intel)',
		desc: '适用于 Intel 处理器 Mac，原生 Tauri 桌面端',
		format: '.dmg',
		tagType: 'success'
	},
	{
		value: 'windows-x64',
		label: 'Windows (64位)',
		desc: '适用于 Windows 10 / 11 (x64)，安装即用',
		format: '.exe',
		tagType: 'primary'
	},
	{
		value: 'ios',
		label: 'iOS 客户端',
		desc: '适用于 iPhone / iPad (iOS 14+)，支持 TestFlight / IPA',
		format: '.ipa',
		tagType: 'warning'
	},
	{
		value: 'android',
		label: 'Android 安卓客户端',
		desc: '适用于 Android 9.0 及以上手机与平板，直接安装 APK',
		format: '.apk',
		tagType: 'info'
	}
];

const filters = reactive<{ platform?: string; status?: number }>({
	platform: undefined,
	status: undefined
});

const uploading = ref(false);
const uploadPercent = ref(0);

function platformLabel(key?: string) {
	return PLATFORM_OPTIONS.find(p => p.value === key)?.label || key || '-';
}

function platformTagType(key?: string): any {
	return PLATFORM_OPTIONS.find(p => p.value === key)?.tagType || 'info';
}

function openDownloadPage() {
	const base = (config.baseUrl || '/dev').replace(/\/+$/, '');
	window.open(`${base}/download`, '_blank', 'noopener,noreferrer');
}

function refreshTable() {
	Crud.value?.refresh({
		page: 1,
		platform: filters.platform || undefined,
		status: filters.status
	});
}

async function handlePackageUpload(options: UploadRequestOptions, formScope: Record<string, any>) {
	uploading.value = true;
	uploadPercent.value = 0;
	try {
		const res = await appReleaseService.upload(options.file, percent => {
			uploadPercent.value = percent;
		});
		if (res?.url) {
			formScope.downloadUrl = res.url;
			formScope.fileName = res.fileName || options.file.name;
			formScope.fileSize = res.fileSize || options.file.size;
			formScope.fileSizeText = res.fileSizeText || '';
			if (res.packageFormat) formScope.packageFormat = res.packageFormat;
			if (res.sha256) formScope.sha256 = res.sha256;
			ElMessage.success('安装包上传成功，已自动回填文件信息');
		}
	} catch (err) {
		ElMessage.error((err as Error)?.message || '安装包上传失败');
	} finally {
		uploading.value = false;
	}
}

async function handleSetLatest(row: LedgerAppReleaseItem) {
	if (!row.id) return;
	try {
		await ElMessageBox.confirm(
			`确定将 ${row.platformName || row.platform} 的 v${row.version} 设为当前推荐最新版本吗？设置后下载页与桌面端更新检查将立即切换为该版本。`,
			'设为最新版本',
			{ type: 'info' }
		);
		await appReleaseService.setLatest(row.id);
		ElMessage.success('已设为该平台当前最新版本');
		Crud.value?.refresh();
	} catch {
		// 取消
	}
}

async function copyDownloadUrl(row: LedgerAppReleaseItem) {
	const base = (config.baseUrl || '/dev').replace(/\/+$/, '');
	const url =
		row.downloadUrl?.startsWith('http://') || row.downloadUrl?.startsWith('https://')
			? row.downloadUrl
			: `${window.location.origin}${base}/download/file/${row.id}`;
	try {
		await navigator.clipboard.writeText(url);
		ElMessage.success('下载地址已复制');
	} catch {
		ElMessage.info(url);
	}
}

const Crud = useCrud(
	{
		service: appReleaseService as any
	},
	app => {
		app.refresh();
	}
);

const Table = useTable({
	columns: [
		{
			type: 'selection',
			width: 55,
			fixed: 'left'
		},
		{
			type: 'index',
			label: '序号',
			width: 60,
			align: 'center',
			fixed: 'left'
		},
		{
			prop: 'version',
			label: '版本号',
			minWidth: 165,
			align: 'left',
			fixed: 'left'
		},
		{
			prop: 'platform',
			label: '目标平台',
			width: 175
		},
		{
			prop: 'fileName',
			label: '安装包信息',
			align: 'left',
			minWidth: 230
		},
		{
			prop: 'status',
			label: '发布状态',
			width: 105
		},
		{
			prop: 'downloadCount',
			label: '下载次数',
			width: 95
		},
		{
			prop: 'releaseDate',
			label: '发布日期',
			width: 120
		},
		{
			prop: 'releaseNotes',
			label: '更新日志',
			align: 'left',
			minWidth: 220,
			showOverflowTooltip: true
		},
		{
			type: 'op',
			width: 300,
			buttons: ['slot-set-latest', 'edit', 'delete']
		}
	]
});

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
			prop: 'version',
			label: '版本号',
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 32,
					placeholder: '如：1.0.2（SemVer 格式）'
				}
			}
		},
		{
			prop: 'platform',
			label: '目标平台',
			span: 12,
			value: 'macos-arm64',
			required: true,
			component: {
				name: 'el-select',
				options: PLATFORM_OPTIONS,
				props: {
					class: 'w-full',
					placeholder: '请选择目标平台',
					onChange(val: string) {
						const matched = PLATFORM_OPTIONS.find(p => p.value === val);
						if (matched && Upsert.value?.form) {
							Upsert.value.form.platformName = matched.label;
							Upsert.value.form.platformDesc = matched.desc;
							if (!Upsert.value.form.packageFormat) {
								Upsert.value.form.packageFormat = matched.format;
							}
						}
					}
				}
			}
		},
		{
			prop: 'packageUpload',
			label: '上传安装包',
			span: 24,
			component: {
				name: 'slot-packageUpload'
			}
		},
		{
			prop: 'downloadUrl',
			label: '下载地址',
			span: 24,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 1000,
					placeholder: '上传安装包后自动填充，也可手动填入 COS / App Store / 外部直链'
				}
			}
		},
		{
			prop: 'packageFormat',
			label: '安装包格式',
			span: 8,
			component: {
				name: 'el-input',
				props: {
					placeholder: '如：.dmg / .exe / .apk'
				}
			}
		},
		{
			prop: 'fileSizeText',
			label: '文件大小',
			span: 8,
			component: {
				name: 'el-input',
				props: {
					placeholder: '如：18.6 MB'
				}
			}
		},
		{
			prop: 'releaseDate',
			label: '发布日期',
			span: 8,
			value: dayjs().format('YYYY-MM-DD'),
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
			prop: 'platformDesc',
			label: '适用说明',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 160,
					placeholder: '如：适用于 Windows 10 / 11 (x64)，安装即用'
				}
			}
		},
		{
			prop: 'sha256',
			label: 'SHA-256',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 128,
					placeholder: '上传安装包后自动计算（选填）'
				}
			}
		},
		{
			prop: 'releaseNotes',
			label: '更新日志',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 4,
					placeholder: '每行一条更新说明，将同步展示在 /download 下载页与 Tauri 升级弹窗中'
				}
			}
		},
		{
			prop: 'isLatest',
			label: '设为最新版',
			span: 8,
			value: true,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isForce',
			label: '强制升级',
			span: 8,
			value: false,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'status',
			label: '发布状态',
			span: 8,
			value: 1,
			component: {
				name: 'el-select',
				options: [
					{ label: '已发布', value: 1 },
					{ label: '草稿/下架', value: 0 }
				],
				props: { class: 'w-full' }
			}
		},
		{
			prop: 'remark',
			label: '备注',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					maxlength: 255,
					placeholder: '内部发版备注（选填）'
				}
			}
		}
	],
	onOpen() {
		if (Upsert.value?.mode === 'add') {
			const matched = PLATFORM_OPTIONS[0];
			Upsert.value?.setForm('platform', matched.value);
			Upsert.value?.setForm('platformName', matched.label);
			Upsert.value?.setForm('platformDesc', matched.desc);
			Upsert.value?.setForm('packageFormat', matched.format);
			Upsert.value?.setForm('releaseDate', dayjs().format('YYYY-MM-DD'));
		}
	},
	onSubmit(data, { next }) {
		const matched = PLATFORM_OPTIONS.find(p => p.value === data.platform);
		next({
			...data,
			appName: data.appName || '拾账记',
			platformName: data.platformName || matched?.label || data.platform,
			platformDesc: data.platformDesc || matched?.desc || ''
		});
	}
});
</script>

<style lang="scss" scoped>
.ver-cell {
	display: inline-flex;
	align-items: center;
	gap: 6px;

	&__num {
		font-weight: 700;
		color: var(--el-text-color-primary);
	}
}

.pkg-cell {
	&__name {
		font-size: 13px;
		color: var(--el-text-color-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__meta {
		display: flex;
		gap: 10px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.pkg-upload-box {
	width: 100%;
}

.pkg-uploader {
	width: 100%;

	:deep(.el-upload-dragger) {
		padding: 16px 14px;
		border-radius: 10px;
	}

	&__icon {
		font-size: 32px;
		color: var(--el-color-primary);
		margin-bottom: 6px;
	}

	&__text {
		font-size: 13px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__tip {
		margin-top: 4px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.pkg-uploaded-info {
	display: flex;
	justify-content: space-between;
	margin-top: 8px;
	padding: 6px 10px;
	border-radius: 6px;
	background: var(--el-fill-color-light);
	font-size: 12px;
	color: var(--el-color-success);
}
</style>
