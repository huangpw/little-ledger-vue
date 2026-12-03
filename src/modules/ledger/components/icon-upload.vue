<template>
	<div class="icon-upload">
		<cl-upload
			:model-value="modelValue"
			type="file"
			:accept="accept"
			:multiple="false"
			:limit="1"
			:show-file-list="false"
			:disabled="uploading"
			:before-upload="validateFile"
			@update:model-value="updateValue"
			@upload="setUploading(true)"
			@success="setUploading(false)"
			@error="setUploading(false)"
			@progress="onProgress"
		>
			<div class="icon-upload__card" :class="{ 'has-image': modelValue }">
				<div class="icon-upload__preview" :style="{ color, backgroundColor }">
					<ledger-icon
						:value="modelValue"
						:type="iconType"
						:size="36"
						:image-size="52"
						:color="color"
					>
						<el-icon :size="30"><picture-icon /></el-icon>
					</ledger-icon>
				</div>
				<div class="icon-upload__text">
					<strong>{{
						uploading ? $t('上传中…') : modelValue ? $t('更换图标') : $t('选择图标')
					}}</strong>
					<span>{{
						iconType === 'svg' ? $t('SVG 格式') : $t('PNG、JPG、WEBP 等图片格式')
					}}</span>
					<span>{{ $t('仅限 1 张，点击可重新选择') }}</span>
				</div>
				<el-icon class="icon-upload__action" :size="20"><upload-icon /></el-icon>
			</div>
		</cl-upload>
		<el-progress v-if="uploading" :percentage="progress" :stroke-width="4" />
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Picture as PictureIcon, Upload as UploadIcon } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import { type LedgerIconType } from '../hooks/icon';
import LedgerIcon from './ledger-icon.vue';

defineOptions({ name: 'ledger-icon-upload' });
const props = withDefaults(
	defineProps<{
		modelValue?: string;
		iconType?: LedgerIconType;
		color?: string;
		backgroundColor?: string;
	}>(),
	{ modelValue: '', iconType: 'svg' }
);
const emit = defineEmits<{
	'update:modelValue': [value: string];
	'uploading-change': [value: boolean];
}>();
const { t } = useI18n();
const uploading = ref(false);
const progress = ref(0);
const accept = computed(() => (props.iconType === 'svg' ? '.svg,image/svg+xml' : 'image/*'));

function validateFile(file: File) {
	const valid =
		props.iconType === 'svg'
			? file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)
			: file.type.startsWith('image/') ||
				/\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(file.name);
	if (!valid)
		ElMessage.warning(
			props.iconType === 'svg' ? t('请选择 SVG 格式的图标') : t('请选择图片文件')
		);
	return valid;
}

function setUploading(value: boolean) {
	uploading.value = value;
	if (value) progress.value = 0;
	emit('uploading-change', value);
}

function onProgress(item: { progress?: number }) {
	progress.value = Math.min(100, Math.max(0, item.progress || 0));
}

function updateValue(value: string | string[]) {
	emit('update:modelValue', Array.isArray(value) ? value[0] || '' : value);
}
</script>

<style scoped lang="scss">
.icon-upload {
	width: 100%;
	:deep(.cl-upload__file-btn),
	:deep(.el-upload) {
		width: 100%;
	}
	:deep(.el-upload.is-disabled) {
		cursor: progress;
	}
	&__card {
		display: flex;
		align-items: center;
		gap: 16px;
		width: 100%;
		min-height: 116px;
		padding: 18px 20px;
		box-sizing: border-box;
		border: 1px dashed var(--el-border-color);
		border-radius: 12px;
		background: var(--el-fill-color-lighter);
		transition:
			border-color 0.2s,
			background-color 0.2s;
		text-align: left;
		&:hover {
			border-color: var(--el-color-primary);
			background: var(--el-color-primary-light-9);
		}
		&.has-image {
			border-style: solid;
		}
	}
	&__preview {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 72px;
		height: 72px;
		flex-shrink: 0;
		border-radius: 10px;
		background: var(--el-bg-color);
		color: var(--el-color-primary);
		img {
			width: 52px;
			height: 52px;
			object-fit: contain;
		}
	}
	&__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 6px;
		strong {
			color: var(--el-text-color-primary);
			font-weight: 600;
			font-size: 14px;
		}
		span {
			color: var(--el-text-color-secondary);
			font-size: 12px;
			line-height: 1.4;
		}
	}
	&__action {
		flex-shrink: 0;
		color: var(--el-color-primary);
	}
	.el-progress {
		margin-top: 10px;
	}
}
</style>
