<template>
	<div class="cl-upload-space-inner" @dragover="onDragover" @drop="onDrop">
		<cl-view-group ref="ViewGroup">
			<template #item-name="{ item }">
				<div class="space-tree-node">
					<span class="space-tree-node__label" :title="item.name">
						{{ item.name }}
						<span v-if="item.children?.length" class="space-tree-node__count">
							({{ item.children.length }})
						</span>
					</span>
					<span v-if="!selectable" class="space-tree-node__ops" @click.stop>
						<el-tooltip content="新增子分类" placement="top">
							<el-icon class="op-icon" @click="addChildCategory(item)">
								<plus />
							</el-icon>
						</el-tooltip>
						<el-tooltip content="编辑分类" placement="top">
							<el-icon class="op-icon" @click="ViewGroup?.edit(item)">
								<edit-pen />
							</el-icon>
						</el-tooltip>
						<el-tooltip content="删除分类" placement="top">
							<el-icon class="op-icon is-danger" @click="ViewGroup?.remove(item)">
								<delete />
							</el-icon>
						</el-tooltip>
					</span>
				</div>
			</template>

			<template #right-op>
				<el-button
					v-if="!selectable"
					size="small"
					text
					bg
					@click="sourceDialogVisible = true"
				>
					<el-icon class="mr-[4px]"><link-icon /></el-icon>
					图源
				</el-button>
			</template>

			<template #right>
				<div class="cl-upload-space-inner__right">
					<!-- 操作栏 -->
					<div class="cl-upload-space-inner__header">
						<div class="header-left">
							<cl-upload
								:ref="setRefs('upload')"
								menu="space"
								type="file"
								multiple
								:show-file-list="false"
								:limit="9999"
								:accept="accept"
								:data="uploadExtraData"
								@success="onSuccess"
								@upload="onUpload"
							>
								<el-button type="primary">
									<cl-svg name="plus" class="mr-[5px]" />
									{{ $t('点击上传') }}
								</el-button>
							</cl-upload>

							<template v-if="!selectable">
								<el-button
									:disabled="selection.length == 0"
									@click="openMoveDialog()"
								>
									<el-icon class="mr-[5px]"><folder-opened /></el-icon>
									{{ $t('移动分类') }}
								</el-button>

								<el-button
									type="danger"
									:disabled="selection.length == 0"
									@click="remove()"
								>
									<cl-svg name="delete" class="mr-[5px]" />
									{{ $t('删除选中文件') }}
								</el-button>
							</template>

							<el-button @click="refresh({ page: 1 })">
								<cl-svg name="refresh" class="mr-[5px]" /> {{ $t('刷新') }}
							</el-button>
						</div>

						<div class="header-right">
							<el-input
								v-model="keyWord"
								class="header-search"
								:placeholder="$t('搜索图片标题 / 原文件名')"
								clearable
								:prefix-icon="Search"
								@keyup.enter="refresh({ page: 1 })"
								@clear="refresh({ page: 1 })"
							/>

							<el-radio-group v-model="viewMode" size="default">
								<el-radio-button value="card">
									<el-icon><grid /></el-icon>
								</el-radio-button>
								<el-radio-button value="table">
									<el-icon><list-icon /></el-icon>
								</el-radio-button>
							</el-radio-group>
						</div>
					</div>

					<!-- 卡片视图 -->
					<el-scrollbar
						v-if="viewMode === 'card'"
						v-loading="loading"
						class="cl-upload-space-inner__file"
					>
						<template v-if="list.length > 0">
							<div
								class="cl-upload-space-inner__file-list"
								:class="{
									'is-mini': browser.isMini
								}"
							>
								<div
									v-for="item in list"
									:key="item.preload || item.id || item.url"
									class="cl-upload-space-inner__card"
									:class="{ 'is-selected': onIndex(item.id) > 0 }"
									@click="select(item)"
								>
									<div class="cl-upload-space-inner__card-thumb">
										<upload-item
											:item="item"
											:list="list"
											:editable="!selectable"
											@remove="remove"
											@edit="openEditDialog"
										/>

										<!-- 已选序号 -->
										<div
											v-show="onIndex(item.id)"
											class="cl-upload-space-inner__file-index"
										>
											<span>{{ onIndex(item.id) }}</span>
										</div>
									</div>

									<!-- 标题与文件名 -->
									<div class="cl-upload-space-inner__card-meta">
										<div
											class="meta-title"
											:title="item.title || item.name || item.url"
										>
											{{ item.title || item.name || '未命名' }}
										</div>
										<div class="meta-sub">
											<span class="meta-name" :title="item.name">
												{{ item.name || '-' }}
											</span>
											<el-tag
												v-if="item.classifyName"
												size="small"
												effect="plain"
												class="meta-tag"
											>
												{{ item.classifyName }}
											</el-tag>
										</div>
									</div>
								</div>
							</div>
						</template>

						<!-- 空态 -->
						<div v-else class="cl-upload-space-inner__file-empty">
							<el-icon class="el-icon--upload">
								<upload-filled />
							</el-icon>
							<p>{{ $t('将文件拖到此处，或点击按钮上传') }}</p>
						</div>
					</el-scrollbar>

					<!-- 列表视图 -->
					<div v-else v-loading="loading" class="cl-upload-space-inner__table">
						<el-table
							ref="tableRef"
							:data="list"
							height="100%"
							border
							stripe
							row-key="id"
							@selection-change="onTableSelectionChange"
						>
							<el-table-column type="selection" width="46" align="center" />
							<el-table-column type="index" label="序号" width="56" align="center" />
							<el-table-column label="预览" width="76" align="center">
								<template #default="{ row }">
									<el-image
										v-if="row.type === 'image'"
										:src="row.url"
										:preview-src-list="[row.url]"
										preview-teleported
										fit="cover"
										class="table-thumb"
									/>
									<el-tag v-else size="small">{{ row.type || 'file' }}</el-tag>
								</template>
							</el-table-column>
							<el-table-column
								prop="title"
								label="图片标题"
								min-width="140"
								show-overflow-tooltip
							>
								<template #default="{ row }">
									<span>{{ row.title || row.name || '-' }}</span>
								</template>
							</el-table-column>
							<el-table-column
								prop="name"
								label="原文件名"
								min-width="180"
								show-overflow-tooltip
							/>
							<el-table-column
								prop="classifyName"
								label="所属分类"
								width="110"
								align="center"
							>
								<template #default="{ row }">
									<el-tag v-if="row.classifyName" size="small" effect="plain">
										{{ row.classifyName }}
									</el-tag>
									<span v-else>-</span>
								</template>
							</el-table-column>
							<el-table-column
								prop="url"
								label="图片地址"
								min-width="240"
								show-overflow-tooltip
							>
								<template #default="{ row }">
									<div class="table-url">
										<span class="table-url__text">{{ row.url }}</span>
										<el-button
											link
											type="primary"
											size="small"
											@click.stop="copyUrl(row.url)"
										>
											复制
										</el-button>
									</div>
								</template>
							</el-table-column>
							<el-table-column label="大小" width="95" align="center">
								<template #default="{ row }">
									{{ formatSize(row.size) }}
								</template>
							</el-table-column>
							<el-table-column
								prop="orderNum"
								label="排序"
								width="72"
								align="center"
							/>
							<el-table-column
								v-if="!selectable"
								label="操作"
								width="135"
								align="center"
								fixed="right"
							>
								<template #default="{ row }">
									<el-button
										link
										type="primary"
										size="small"
										@click.stop="openEditDialog(row)"
									>
										编辑
									</el-button>
									<el-button
										link
										type="danger"
										size="small"
										@click.stop="remove(row)"
									>
										删除
									</el-button>
								</template>
							</el-table-column>
						</el-table>
					</div>

					<div class="cl-upload-space-inner__footer cl-pagination">
						<el-pagination
							v-model:current-page="pagination.page"
							v-model:page-size="pagination.size"
							:size="browser.isMini ? 'small' : 'default'"
							:total="pagination.total"
							:page-sizes="[20, 40, 80]"
							background
							layout="prev, pager, next, sizes"
							@current-change="refresh()"
							@size-change="refresh({ page: 1 })"
						/>

						<span v-show="!browser.isMini" class="total">{{
							$t('共 {total} 条', { total: pagination.total })
						}}</span>
					</div>
				</div>
			</template>
		</cl-view-group>

		<!-- 编辑文件/壁纸信息弹窗 -->
		<el-dialog
			v-model="editDialog.visible"
			title="编辑文件 / 壁纸信息"
			width="520px"
			destroy-on-close
		>
			<el-form
				ref="editFormRef"
				:model="editDialog.form"
				:rules="editRules"
				label-width="90px"
			>
				<el-form-item label="图片预览" v-if="editDialog.form.type === 'image'">
					<el-image
						:src="editDialog.form.url"
						:preview-src-list="[editDialog.form.url]"
						preview-teleported
						fit="cover"
						class="edit-preview-img"
					/>
				</el-form-item>
				<el-form-item label="图片标题" prop="title">
					<el-input
						v-model="editDialog.form.title"
						maxlength="128"
						placeholder="请输入图片标题（如：复古相机）"
						clearable
					/>
				</el-form-item>
				<el-form-item label="原文件名" prop="name">
					<el-input
						v-model="editDialog.form.name"
						maxlength="255"
						placeholder="请输入原文件名"
						clearable
					/>
				</el-form-item>
				<el-form-item label="所属分类" prop="classifyId">
					<el-tree-select
						v-model="editDialog.form.classifyId"
						:data="categoryTreeOptions"
						:props="{ label: 'name', value: 'id', children: 'children' }"
						check-strictly
						clearable
						placeholder="请选择所属分类"
						style="width: 100%"
					/>
				</el-form-item>
				<el-form-item label="排序序号" prop="orderNum">
					<el-input-number
						v-model="editDialog.form.orderNum"
						:min="0"
						:max="99999"
						controls-position="right"
					/>
				</el-form-item>
				<el-form-item label="图片地址">
					<el-input :model-value="editDialog.form.url" readonly>
						<template #append>
							<el-button @click="copyUrl(editDialog.form.url)">复制</el-button>
						</template>
					</el-input>
				</el-form-item>
				<el-form-item label="备注说明">
					<el-input
						v-model="editDialog.form.remark"
						type="textarea"
						:rows="2"
						maxlength="255"
						placeholder="选填备注"
					/>
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="editDialog.visible = false">取消</el-button>
				<el-button type="primary" :loading="editDialog.saving" @click="submitEdit">
					保存
				</el-button>
			</template>
		</el-dialog>

		<!-- 批量移动分类弹窗 -->
		<el-dialog
			v-model="moveDialog.visible"
			title="批量移动分类"
			width="420px"
			destroy-on-close
		>
			<el-form label-width="90px">
				<el-form-item label="已选文件">
					<span>共 {{ selection.length }} 个文件</span>
				</el-form-item>
				<el-form-item label="目标分类" required>
					<el-tree-select
						v-model="moveDialog.classifyId"
						:data="categoryTreeOptions"
						:props="{ label: 'name', value: 'id', children: 'children' }"
						check-strictly
						placeholder="请选择目标分类"
						style="width: 100%"
					/>
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="moveDialog.visible = false">取消</el-button>
				<el-button type="primary" :loading="moveDialog.saving" @click="submitMove">
					确认移动
				</el-button>
			</template>
		</el-dialog>

		<!-- 图源地址弹窗 -->
		<el-dialog
			v-model="sourceDialogVisible"
			title="图源地址"
			width="760px"
			top="8vh"
			destroy-on-close
		>
			<div class="space-source-size-tip">
				<div class="size-tip__label">壁纸常用尺寸规格：</div>
				<div class="size-tip__items">
					<el-tag size="small" type="info" effect="plain">宽 512px（512 × 279）</el-tag>
					<el-tag size="small" type="info" effect="plain">宽 640px（640 × 500）</el-tag>
				</div>
			</div>
			<div class="space-source-list">
				<div
					v-for="item in imageSources"
					:key="item.url"
					class="space-source-item"
					@click="openSourceFrame(item)"
				>
					<div class="space-source-item__main">
						<div class="space-source-item__title">
							<span>{{ item.name }}</span>
							<el-tag size="small" effect="plain">{{ item.tag }}</el-tag>
						</div>
						<div class="space-source-item__url">{{ item.url }}</div>
					</div>
					<div class="space-source-item__ops" @click.stop>
						<el-button link type="primary" size="small" @click="copyUrl(item.url)">
							复制
						</el-button>
						<el-button
							link
							type="primary"
							size="small"
							@click="openSourceFrame(item)"
						>
							打开
						</el-button>
					</div>
				</div>
			</div>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'cl-upload-space-inner'
});

import { computed, provide, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus';
import {
	UploadFilled,
	Search,
	Grid,
	List as ListIcon,
	FolderOpened,
	Plus,
	EditPen,
	Delete,
	Link as LinkIcon
} from '@element-plus/icons-vue';
import { useClipboard } from '@vueuse/core';
import { useHpwtop } from '/@/hpwtop';
import { useViewGroup } from '/@/plugins/view';
import UploadItem from '/@/plugins/upload/components/upload-item/index.vue';
import { useI18n } from 'vue-i18n';
import { assign } from 'lodash-es';

type SpaceItem = Eps.SpaceInfoEntity & {
	title?: string;
	orderNum?: number;
	remark?: string;
	classifyName?: string;
};

const props = defineProps({
	limit: {
		type: Number,
		default: 99
	},
	accept: String,
	selectable: Boolean
});

const emit = defineEmits(['selection-change', 'confirm']);

const { service, browser, refs, setRefs, router } = useHpwtop();
const { t } = useI18n();
const { copy } = useClipboard();

const keyWord = ref('');
const viewMode = ref<'card' | 'table'>('card');

const categoryTreeOptions = computed(() => {
	return ViewGroup.value?.list || [];
});

const uploadExtraData = computed(() => {
	const id = ViewGroup.value?.selected?.id;
	return id ? { classifyId: id } : {};
});

const { ViewGroup } = useViewGroup({
	label: t('分类'),
	title: t('文件列表'),
	service: service.space.type,
	tree: {
		visible: true,
		props: {
			label: 'name',
			children: 'children'
		}
	},
	onEdit(item) {
		const isEdit = Boolean(item?.id);
		return {
			width: '420px',
			props: {
				labelPosition: 'top'
			},
			dialog: {
				controls: ['close']
			},
			items: [
				{
					label: t('上级分类'),
					prop: 'parentId',
					value: item?.parentId ?? undefined,
					component: {
						name: 'el-tree-select',
						props: {
							data: categoryTreeOptions.value,
							props: { label: 'name', value: 'id', children: 'children' },
							checkStrictly: true,
							clearable: true,
							placeholder: t('留空表示顶级分类'),
							style: { width: '100%' }
						}
					}
				},
				{
					label: t('编码'),
					prop: 'code',
					value: '',
					required: true,
					component: {
						name: 'el-input',
						props: {
							maxlength: 64,
							clearable: !isEdit,
							disabled: isEdit,
							placeholder: t('请输入唯一编码，新增后不可修改')
						}
					}
				},
				{
					label: t('名称'),
					prop: 'name',
					value: '',
					required: true,
					component: {
						name: 'el-input',
						props: {
							maxlength: 20,
							clearable: true
						}
					}
				},
				{
					label: t('排序序号'),
					prop: 'orderNum',
					value: item?.orderNum ?? 0,
					component: {
						name: 'el-input-number',
						props: {
							min: 0,
							max: 99999,
							controlsPosition: 'right',
							style: { width: '100%' }
						}
					}
				}
			]
		};
	},
	onSelect(item) {
		selection.value = [];
		refresh({
			classifyId: item.id,
			page: 1
		});
	}
});

// 新增子分类
function addChildCategory(parent: any) {
	ViewGroup.value?.edit({
		parentId: parent.id,
		orderNum: 0
	});
}

// 是否加载中
const loading = ref(false);

// 已选列表
const selection = ref<SpaceItem[]>([]);

// 文件列表
const list = ref<SpaceItem[]>([]);

// 分页信息
const pagination = reactive({
	page: 1,
	size: 20,
	total: 0
});

// 清空选择
function clear() {
	selection.value = [];
}

// 上传成功
function onSuccess<T extends { id: number; name?: string; title?: string }>(data: T) {
	const rawName = data.name || '';
	const defaultTitle = rawName.includes('.')
		? rawName.slice(0, rawName.lastIndexOf('.'))
		: rawName;

	service.space.info
		.add({
			classifyId: ViewGroup.value?.selected?.id,
			title: data.title || defaultTitle,
			...data
		})
		.then(res => {
			data.id = res.id;
			refresh();
		})
		.catch(err => {
			ElMessage.error(err.message);
		});
}

// 上传时
function onUpload(data: any) {
	list.value.unshift(data);
}

// 请求参数
const reqParams: Record<string, any> = {
	page: 1
};

// 刷新列表
async function refresh(params?: any) {
	assign(reqParams, {
		type: props.accept?.split('/')[0].replace('*', '') || undefined,
		keyWord: keyWord.value.trim() || undefined,
		...pagination,
		...params
	});

	if (reqParams.page == 1) {
		loading.value = true;
	}

	try {
		const res = await service.space.info.page(reqParams);
		assign(pagination, res.pagination);
		list.value = (res.list || []) as SpaceItem[];
	} finally {
		loading.value = false;
	}
}

// 选择
function select(item: SpaceItem) {
	const index = selection.value.findIndex(e => e.id === item.id);

	if (index >= 0) {
		selection.value.splice(index, 1);
	} else {
		if (props.limit == 1) {
			selection.value = [item];
		} else {
			if (selection.value.length < props.limit) {
				selection.value.push(item);
			} else {
				ElMessage.warning(t('最多只能选择{limit}个文件', { limit: props.limit }));
			}
		}
	}
}

// 表格勾选同步
function onTableSelectionChange(rows: SpaceItem[]) {
	if (props.limit == 1 && rows.length > 1) {
		selection.value = [rows[rows.length - 1]];
		return;
	}
	selection.value = rows;
}

// 选择序号
function onIndex(id?: number) {
	return selection.value.findIndex(e => e.id === id) + 1;
}

// 删除选中
function remove(item?: SpaceItem) {
	const ids = item ? [item.id] : selection.value.map(e => e.id);

	ElMessageBox.confirm(t('此操作将删除文件, 是否继续?'), t('提示'), {
		type: 'warning'
	})
		.then(() => {
			service.space.info
				.delete({ ids })
				.then(() => {
					ElMessage.success(t('删除成功'));
					ids.forEach(id => {
						[list.value, selection.value].forEach(arr => {
							const index = arr.findIndex(e => e.id === id);
							if (index >= 0) {
								arr.splice(index, 1);
							}
						});
					});
					pagination.total = Math.max(0, pagination.total - ids.length);
				})
				.catch(err => {
					ElMessage.error(err.message);
				});
		})
		.catch(() => null);
}

// 编辑弹窗
const editFormRef = ref<FormInstance>();
const editDialog = reactive({
	visible: false,
	saving: false,
	form: {
		id: undefined as number | undefined,
		title: '',
		name: '',
		classifyId: undefined as number | undefined,
		orderNum: 0,
		remark: '',
		url: '',
		type: ''
	}
});

const editRules = {
	title: [{ required: true, message: '请输入图片标题', trigger: 'blur' }],
	name: [{ required: true, message: '请输入原文件名', trigger: 'blur' }]
};

function openEditDialog(item: SpaceItem) {
	editDialog.form = {
		id: item.id,
		title: item.title || item.name || '',
		name: item.name || '',
		classifyId: item.classifyId,
		orderNum: item.orderNum ?? 0,
		remark: item.remark || '',
		url: item.url || '',
		type: item.type || ''
	};
	editDialog.visible = true;
}

async function submitEdit() {
	const valid = await editFormRef.value?.validate().catch(() => false);
	if (!valid || !editDialog.form.id) return;

	editDialog.saving = true;
	try {
		await service.space.info.update({
			id: editDialog.form.id,
			title: editDialog.form.title.trim(),
			name: editDialog.form.name.trim(),
			classifyId: editDialog.form.classifyId,
			orderNum: editDialog.form.orderNum ?? 0,
			remark: editDialog.form.remark.trim()
		});
		ElMessage.success(t('保存成功'));
		editDialog.visible = false;
		await refresh();
	} catch (err: any) {
		ElMessage.error(err?.message || '保存失败');
	} finally {
		editDialog.saving = false;
	}
}

// 批量移动分类弹窗
const moveDialog = reactive({
	visible: false,
	saving: false,
	classifyId: undefined as number | undefined
});

function openMoveDialog() {
	moveDialog.classifyId = ViewGroup.value?.selected?.id;
	moveDialog.visible = true;
}

async function submitMove() {
	if (!moveDialog.classifyId) {
		ElMessage.warning('请选择目标分类');
		return;
	}
	const ids = selection.value.map(e => e.id).filter(Boolean);
	if (ids.length === 0) return;

	moveDialog.saving = true;
	try {
		await service.space.info.request({
			url: '/move',
			method: 'POST',
			data: {
				ids,
				classifyId: moveDialog.classifyId
			}
		});
		ElMessage.success('移动成功');
		moveDialog.visible = false;
		selection.value = [];
		await refresh({ page: 1 });
	} catch (err: any) {
		ElMessage.error(err?.message || '移动失败');
	} finally {
		moveDialog.saving = false;
	}
}

// 图源地址弹窗
interface ImageSourceItem {
	name: string;
	url: string;
	tag: string;
}

const sourceDialogVisible = ref(false);
const imageSources: ImageSourceItem[] = [
	{
		name: 'Google Stitch / AIDA 图床',
		url: 'https://lh3.googleusercontent.com',
		tag: '项目已用 18 张'
	},
	{
		name: 'Unsplash 图库主站',
		url: 'https://unsplash.com',
		tag: '项目已用 6 张'
	},
	{
		name: 'Unsplash 图片 CDN',
		url: 'https://images.unsplash.com',
		tag: '图片直链域名'
	},
	{
		name: 'Pexels 免费摄影图库',
		url: 'https://www.pexels.com',
		tag: '免费可商用'
	},
	{
		name: 'Pixabay 免版权素材库',
		url: 'https://pixabay.com',
		tag: '免费可商用'
	},
	{
		name: 'Wikimedia Commons 维基共享',
		url: 'https://commons.wikimedia.org',
		tag: '开源 CC / 公有领域'
	},
	{
		name: 'Openverse 开源媒体检索',
		url: 'https://openverse.org',
		tag: '开源 CC 协议'
	},
	{
		name: 'StockSnap CC0 图库',
		url: 'https://stocksnap.io',
		tag: 'CC0 开源免署名'
	},
	{
		name: 'Burst by Shopify',
		url: 'https://www.shopify.com/stock-photos',
		tag: '电商 / 实物摄影'
	},
	{
		name: 'Kaboompics 生活美学图库',
		url: 'https://kaboompics.com',
		tag: '家居 / 品质风格'
	}
];

function openSourceFrame(item: ImageSourceItem) {
	sourceDialogVisible.value = false;
	router.push({
		path: '/space/source-frame',
		query: {
			url: item.url,
			title: item.name
		}
	});
}

function copyUrl(url?: string) {
	if (!url) return;
	copy(url);
	ElMessage.success('复制成功');
}

function formatSize(size?: number) {
	if (!size || size <= 0) return '-';
	if (size < 1024) return `${size} B`;
	if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
	return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

// 拖拽
function onDragover(e: DragEvent) {
	e.preventDefault();
}

// 放下
function onDrop(e: DragEvent) {
	e.preventDefault();

	if (e.dataTransfer) {
		// @ts-expect-error
		e.dataTransfer.files.forEach((file: File, index: number) => {
			setTimeout(() => {
				refs.upload.upload(file);
			}, index * 10);
		});
	}
}

// 监听选择
watch(
	selection,
	val => {
		emit('selection-change', val);
	},
	{
		deep: true
	}
);

provide('space', {
	selection,
	refresh,
	loading,
	list
});

defineExpose({
	selection,
	clear,
	refresh
});
</script>

<style lang="scss">
.cl-upload-space-inner {
	height: 100%;
	user-select: none;

	.space-tree-node {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		overflow: hidden;
		padding-right: 6px;

		&__label {
			flex: 1;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			font-size: 13px;
		}

		&__count {
			color: var(--el-text-color-secondary);
			font-size: 12px;
			margin-left: 2px;
		}

		&__ops {
			display: none;
			align-items: center;
			gap: 6px;
			margin-left: 6px;

			.op-icon {
				font-size: 14px;
				color: var(--el-text-color-secondary);

				&:hover {
					color: var(--el-color-primary);
				}

				&.is-danger:hover {
					color: var(--el-color-danger);
				}
			}
		}

		&:hover .space-tree-node__ops {
			display: inline-flex;
		}
	}

	&__right {
		height: 100%;
		width: 100%;
		display: flex;
		flex-direction: column;
	}

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
		min-height: 50px;
		padding: 8px 12px;

		.header-left,
		.header-right {
			display: flex;
			align-items: center;
			gap: 8px;
			flex-wrap: wrap;
		}

		.header-left > .el-button {
			margin-left: 0;
		}

		.header-search {
			width: 220px;
		}
	}

	&__file {
		flex: 1;
		min-height: 0;
		padding: 0 12px;
		box-sizing: border-box;
		position: relative;

		&-list {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
			gap: 12px;
			padding-bottom: 12px;

			&.is-mini {
				grid-template-columns: repeat(2, minmax(0, 1fr));
			}
		}

		&-index {
			position: absolute;
			left: 0;
			top: 0;
			height: 100%;
			width: 100%;
			background-color: rgba(0, 0, 0, 0.35);
			border-radius: 6px;
			pointer-events: none;

			span {
				position: absolute;
				right: 6px;
				top: 6px;
				background-color: var(--el-color-success);
				color: #fff;
				display: inline-block;
				height: 20px;
				width: 20px;
				text-align: center;
				line-height: 20px;
				border-radius: 20px;
				font-size: 12px;
			}
		}

		&-empty {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			margin: auto;
			height: 180px;
			width: 360px;
			max-width: 80%;
			border-radius: 6px;
			border: 1px dashed var(--el-border-color);
			box-sizing: border-box;
			cursor: pointer;

			&:hover {
				border-color: var(--el-color-primary);
			}

			i {
				font-size: 67px;
				color: #c0c4cc;
			}

			p {
				font-size: 14px;
				margin-top: 15px;
				color: #999;
			}
		}
	}

	&__card {
		border: 1px solid var(--el-border-color-lighter);
		border-radius: 8px;
		overflow: hidden;
		background-color: var(--el-bg-color);
		transition: border-color 0.2s, box-shadow 0.2s;
		cursor: pointer;

		&:hover {
			border-color: var(--el-color-primary-light-5);
			box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
		}

		&.is-selected {
			border-color: var(--el-color-primary);
		}

		&-thumb {
			position: relative;
			width: 100%;
			padding-top: 75%;
		}

		&-meta {
			padding: 8px 10px;
			border-top: 1px solid var(--el-border-color-extra-light);

			.meta-title {
				font-size: 13px;
				font-weight: 500;
				color: var(--el-text-color-primary);
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
				line-height: 1.4;
			}

			.meta-sub {
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: 6px;
				margin-top: 4px;
			}

			.meta-name {
				flex: 1;
				min-width: 0;
				font-size: 11px;
				color: var(--el-text-color-secondary);
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}

			.meta-tag {
				flex-shrink: 0;
				height: 18px;
				line-height: 16px;
				padding: 0 5px;
				font-size: 11px;
			}
		}
	}

	&__table {
		flex: 1;
		min-height: 0;
		padding: 0 12px;

		.table-thumb {
			width: 48px;
			height: 36px;
			border-radius: 4px;
			vertical-align: middle;
		}

		.table-url {
			display: flex;
			align-items: center;
			gap: 6px;

			&__text {
				flex: 1;
				min-width: 0;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
				font-size: 12px;
				color: var(--el-text-color-secondary);
			}
		}
	}

	&__footer {
		height: 54px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		.total {
			font-size: 13px;
			margin: 0 10px;
			color: var(--el-text-color-secondary);
		}
	}

	.edit-preview-img {
		width: 140px;
		height: 105px;
		border-radius: 6px;
		border: 1px solid var(--el-border-color-lighter);
	}

	.space-source-size-tip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px;
		padding: 10px 12px;
		margin-bottom: 12px;
		border-radius: 8px;
		background-color: var(--el-fill-color-lighter);
		border: 1px solid var(--el-border-color-lighter);

		.size-tip__label {
			font-size: 13px;
			font-weight: 500;
			color: var(--el-text-color-regular);
		}

		.size-tip__items {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 8px;
		}
	}

	.space-source-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
		max-height: 68vh;
		overflow-y: auto;
		padding-right: 4px;
	}

	.space-source-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid var(--el-border-color-lighter);
		cursor: pointer;
		transition: border-color 0.2s, background-color 0.2s;

		&:hover {
			border-color: var(--el-color-primary-light-5);
			background-color: var(--el-fill-color-lighter);
		}

		&__main {
			flex: 1;
			min-width: 0;
		}

		&__title {
			display: flex;
			align-items: center;
			gap: 8px;
			font-size: 14px;
			font-weight: 500;
			color: var(--el-text-color-primary);
		}

		&__url {
			margin-top: 4px;
			font-size: 12px;
			color: var(--el-text-color-secondary);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__ops {
			display: flex;
			align-items: center;
			gap: 4px;
			flex-shrink: 0;
		}
	}
}
</style>
