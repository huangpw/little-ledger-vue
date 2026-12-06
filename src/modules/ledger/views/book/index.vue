<template>
	<cl-crud ref="Crud">
		<cl-row>
			<el-tooltip
				:disabled="!createDisabled"
				content="每个用户最多只能拥有 1 个家庭账本"
				placement="top"
			>
				<span>
					<el-button
						type="primary"
						:disabled="busy || createDisabled"
						@click="openCreate"
					>
						<cl-svg name="plus" class="mr-[5px]" />
						{{ $t('创建账本') }}
					</el-button>
				</span>
			</el-tooltip>
			<el-button :disabled="busy" @click="openJoin">
				<el-icon class="mr-[5px]"><Link /></el-icon>
				{{ $t('加入家庭账本') }}
			</el-button>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>
			<el-button v-if="!store.isAdmin" :disabled="busy" @click="openPersonal">
				<el-icon class="mr-[5px]"><Notebook /></el-icon>
				{{ $t('进入个人账本') }}
			</el-button>
			<cl-flex1 />
			<cl-select
				:options="statusOptions"
				prop="status"
				:width="160"
				:placeholder="$t('状态')"
			/>
			<cl-select
				:options="roleOptions"
				prop="role"
				:width="160"
				:placeholder="$t('我的角色')"
			/>
			<cl-search-key :placeholder="$t('搜索家庭账本名称')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 家庭账本名称 + 图标 + 创建者副标题 -->
				<template #column-name="{ scope }">
					<div class="book-cell">
						<span class="book-icon">
							<el-icon :size="15"><Notebook /></el-icon>
						</span>
						<div class="book-cell__content">
							<div class="book-cell__title">
								<el-link
									type="primary"
									underline="never"
									class="book-name-btn"
									:disabled="busy"
									@click="openDetail(scope.row)"
								>
									{{ scope.row.name }}
								</el-link>
								<el-tag
									v-if="scope.row.is_system"
									size="small"
									type="info"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('预设') }}
								</el-tag>
								<el-tag
									v-if="store.currentId === scope.row.id"
									size="small"
									type="success"
									effect="dark"
									class="ml-[6px]"
								>
									{{ $t('当前') }}
								</el-tag>
							</div>
							<div class="book-cell__sub">
								{{ $t('创建者') }}：{{ scope.row.owner_name }} · {{ scope.row.currency_code }}
							</div>
						</div>
					</div>
				</template>

				<!-- 状态 -->
				<template #column-status="{ scope }">
					<el-tag size="small" :type="bookStatusTagType(scope.row.status)">
						{{ bookStatusLabel(scope.row.status) }}
					</el-tag>
				</template>

				<!-- 成员数：点击直接查看该账本所有成员列表 -->
				<template #column-member_count="{ scope }">
					<el-tooltip :content="$t('点击查看所有成员列表')" placement="top">
						<el-button
							link
							type="primary"
							:disabled="busy"
							@click="openDetail(scope.row)"
						>
							{{ scope.row.member_count ?? 0 }} {{ $t('人') }}
						</el-button>
					</el-tooltip>
				</template>

				<!-- 家庭净资产 -->
				<template #column-net_assets="{ scope }">
					<span
						class="balance-amount"
						:class="{ 'is-negative': Number(scope.row.net_assets || 0) < 0 }"
					>
						{{ scope.row.currency_code || 'CNY' }} {{ money(scope.row.net_assets) }}
					</span>
				</template>

				<!-- 创建时间 -->
				<template #column-created_at="{ scope }">
					<span>{{ date(scope.row.created_at) }}</span>
				</template>

				<!-- 操作列：详情 + 编辑 + 删除 / 恢复 -->
				<template #column-op="{ scope }">
					<el-button
						link
						type="primary"
						:icon="View"
						:disabled="busy"
						@click="openDetail(scope.row)"
					>
						{{ $t('详情') }}
					</el-button>
					<el-button
						v-if="canManageBookStatus(scope.row)"
						link
						type="primary"
						:icon="Edit"
						:disabled="busy"
						@click="openEdit(scope.row)"
					>
						{{ $t('编辑') }}
					</el-button>
					<el-button
						v-if="canManageBookStatus(scope.row) && scope.row.status !== 'deleted'"
						link
						type="danger"
						:icon="Delete"
						:disabled="busy"
						@click="deleteBook(scope.row)"
					>
						{{ $t('删除') }}
					</el-button>
					<el-button
						v-if="canManageBookStatus(scope.row) && scope.row.status !== 'active'"
						link
						type="success"
						:icon="RefreshLeft"
						:disabled="busy"
						@click="restoreBook(scope.row)"
					>
						{{ $t('恢复') }}
					</el-button>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 家庭账本详情弹窗（含所有成员列表与审批通过/拒绝加入） -->
		<el-dialog
			v-model="detailOpen"
			:title="detailBook ? `账本详情 · ${detailBook.name}` : '账本详情'"
			width="min(860px, 94vw)"
			destroy-on-close
		>
			<template v-if="detailBook">
				<el-descriptions :column="3" border size="small" class="detail-desc">
					<el-descriptions-item label="账本名称">
						{{ detailBook.name }}
					</el-descriptions-item>
					<el-descriptions-item label="中文简称">
						{{ detailBook.short_name || '-' }}
					</el-descriptions-item>
					<el-descriptions-item label="账本 ID">
						{{ detailBook.id }}
					</el-descriptions-item>
					<el-descriptions-item label="状态">
						<el-tag size="small" :type="bookStatusTagType(detailBook.status)">
							{{ bookStatusLabel(detailBook.status) }}
						</el-tag>
						<el-tag
							v-if="detailBook.is_system"
							size="small"
							type="info"
							effect="plain"
							class="ml-[6px]"
						>
							系统预设
						</el-tag>
					</el-descriptions-item>
					<el-descriptions-item label="创建者">
						{{ detailBook.owner_name }}
					</el-descriptions-item>
					<el-descriptions-item label="我的角色">
						{{ roles[detailBook.role] || detailBook.role }}
					</el-descriptions-item>
					<el-descriptions-item label="币种">
						{{ detailBook.currency_code || 'CNY' }}
					</el-descriptions-item>
					<el-descriptions-item label="成员 / 账户 / 账单">
						{{ detailBook.member_count }} 人 / {{ detailBook.account_count }} 户 /
						{{ detailBook.record_count }} 笔
					</el-descriptions-item>
					<el-descriptions-item label="家庭净资产">
						<span
							class="balance-amount"
							:class="{ 'is-negative': Number(detailBook.net_assets || 0) < 0 }"
						>
							{{ detailBook.currency_code || 'CNY' }}
							{{ money(detailBook.net_assets) }}
						</span>
					</el-descriptions-item>
					<el-descriptions-item label="创建时间">
						{{ date(detailBook.created_at, true) }}
					</el-descriptions-item>
				</el-descriptions>

				<div class="detail-members-head">
					<span class="detail-members-title">
						家庭成员列表（共 {{ detailMembers.length }} 人）
					</span>
					<el-button
						size="small"
						:loading="detailLoading"
						@click="loadDetailMembers(detailBook.id)"
					>
						<cl-svg name="refresh" class="mr-[4px]" />
						刷新成员
					</el-button>
				</div>

				<el-table
					v-loading="detailLoading"
					:data="detailMembers"
					border
					stripe
					size="small"
					max-height="360"
					empty-text="暂无成员记录"
				>
					<el-table-column type="index" label="序号" width="56" align="center" />
					<el-table-column label="成员姓名" min-width="130">
						<template #default="{ row }">
							<div class="member-cell">
								<span>{{ row.display_name || row.username }}</span>
								<el-tag
									v-if="row.is_guardian"
									size="small"
									type="warning"
									effect="plain"
									class="ml-[6px]"
								>
									家长
								</el-tag>
							</div>
						</template>
					</el-table-column>
					<el-table-column prop="username" label="账号" min-width="120" />
					<el-table-column label="角色" width="100" align="center">
						<template #default="{ row }">
							{{ roles[row.role] || row.role }}
						</template>
					</el-table-column>
					<el-table-column label="成员状态" width="95" align="center">
						<template #default="{ row }">
							<el-tag
								size="small"
								:type="row.status === 'active' ? 'success' : 'info'"
							>
								{{ memberStatusLabel(row.status) }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column label="审批状态" width="100" align="center">
						<template #default="{ row }">
							<el-tag
								size="small"
								:type="approvalTagType(row.approval_status)"
							>
								{{ approvalStatusLabel(row.approval_status) }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column label="审批时间" width="150" align="center">
						<template #default="{ row }">
							{{ row.approved_at ? date(row.approved_at, true) : '-' }}
						</template>
					</el-table-column>
					<el-table-column label="审批操作" width="160" align="center" fixed="right">
						<template #default="{ row }">
							<template
								v-if="
									detailIsGuardian &&
									row.status === 'active' &&
									row.approval_status === 'pending' &&
									!row.is_guardian
								"
							>
								<el-button
									link
									type="success"
									:disabled="busy"
									@click="reviewMember(row, 'approved')"
								>
									审批通过
								</el-button>
								<el-button
									link
									type="danger"
									:disabled="busy"
									@click="reviewMember(row, 'rejected')"
								>
									拒绝加入
								</el-button>
							</template>
							<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
						</template>
					</el-table-column>
				</el-table>
			</template>
			<template #footer>
				<el-button @click="detailOpen = false">关闭</el-button>
			</template>
		</el-dialog>

		<!-- 创建账本弹窗（含系统预设字段） -->
		<el-dialog
			v-model="createOpen"
			:title="isEditing ? '编辑账本' : '创建账本'"
			width="min(480px, 94vw)"
			:close-on-click-modal="false"
			:close-on-press-escape="!busy"
			:show-close="!busy"
		>
			<el-form label-position="top" @submit.prevent="saveCreate">
				<el-form-item label="账本名称" required>
					<el-input
						v-model="name"
						maxlength="64"
						show-word-limit
						placeholder="例如：我们的小家"
						autofocus
						:disabled="busy"
					/>
				</el-form-item>
				<el-form-item label="中文简称">
					<el-input
						v-model="shortName"
						maxlength="16"
						show-word-limit
						placeholder="留空则自动截取账本名称前两位中文"
						:disabled="busy"
					/>
				</el-form-item>
				<el-form-item label="账本类型" required>
					<el-select
						v-model="bookType"
						placeholder="请选择账本类型"
						style="width: 100%"
						:disabled="busy"
					>
						<el-option
							v-for="item in bookTypeOptions"
							:key="item.value"
							:label="item.label"
							:value="item.value"
						/>
					</el-select>
				</el-form-item>
				<el-form-item label="系统预设">
					<el-switch v-model="isSystem" :disabled="busy" />
				</el-form-item>
				<p class="secondary">
					每个普通用户最多只能拥有 1 个家庭账本；开启“系统预设”用于后台预置账本。
				</p>
			</el-form>
			<template #footer>
				<el-button :disabled="busy" @click="createOpen = false">取消</el-button>
				<el-button type="primary" :loading="busy" @click="saveCreate">
					{{ isEditing ? '保存' : '创建' }}
				</el-button>
			</template>
		</el-dialog>

		<!-- 加入家庭账本弹窗（提交申请，由家长在详情页审批） -->
		<el-dialog
			v-model="joinOpen"
			title="加入家庭账本"
			width="min(460px, 94vw)"
			:close-on-click-modal="false"
			:close-on-press-escape="!busy"
			:show-close="!busy"
		>
			<el-form label-position="top" @submit.prevent="submitJoin">
				<el-form-item label="家庭账本 ID">
					<el-input
						v-model="joinBookId"
						placeholder="请输入家人分享的家庭账本 ID"
						:disabled="busy"
					/>
				</el-form-item>
				<p class="secondary">
					提交申请后，家庭账本家长可在账本详情成员列表中审批通过或拒绝加入。
				</p>
			</el-form>
			<template #footer>
				<el-button :disabled="busy" @click="joinOpen = false">取消</el-button>
				<el-button
					type="primary"
					:loading="busy"
					:disabled="!joinBookId.trim()"
					@click="submitJoin"
				>
					提交加入申请
				</el-button>
			</template>
		</el-dialog>
	</cl-crud>
</template>

<script setup lang="ts">
defineOptions({
	name: 'ledger-book'
});

import { computed, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useCrud, useTable } from '@cool-vue/crud';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Notebook, Link, View, Edit, Delete, RefreshLeft } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import {
	familyService,
	type ManagedLedgerBook,
	type FamilyMember
} from '../../family/service';
import { useFamilyStore } from '../../family/store';
import {
	LEDGER_DICT_KEYS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';

dayjs.extend(utc);
dayjs.extend(timezone);

const store = useFamilyStore();
const router = useRouter();
const { t } = useI18n();

const roles = computed<Record<string, string>>(() => ({
	owner: t('创建者'),
	admin: t('管理员'),
	editor: t('记账成员'),
	viewer: t('只读成员')
}));

const statusOptions = computed(() => [
	{ label: t('使用中'), value: 'active', type: 'success' },
	{ label: t('已归档'), value: 'archived', type: 'info' },
	{ label: t('已删除'), value: 'deleted', type: 'danger' }
]);

const roleOptions = computed(() => [
	{ label: t('创建者'), value: 'owner' },
	{ label: t('管理员'), value: 'admin' },
	{ label: t('记账成员'), value: 'editor' },
	{ label: t('只读成员'), value: 'viewer' }
]);

const busy = ref(false);
const totalBooks = ref(0);
const createOpen = ref(false);
const editingBookId = ref<string | null>(null);
const isEditing = computed(() => Boolean(editingBookId.value));
const name = ref('');
const shortName = ref('');
const bookTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.ledgerBookType);
const bookType = ref<'personal' | 'family'>('family');
const isSystem = ref(true);
const joinOpen = ref(false);
const joinBookId = ref('');

// 详情弹窗状态
const detailOpen = ref(false);
const detailLoading = ref(false);
const detailBook = ref<ManagedLedgerBook | null>(null);
const detailMembers = ref<FamilyMember[]>([]);
const detailIsGuardian = ref(false);

// 普通用户最多只能拥有 1 个家庭账本；管理员允许继续创建系统预设账本
const hasFamilyBook = computed(() => store.books.some(b => b.book_type === 'family'));
const createDisabled = computed(() => !store.isAdmin && hasFamilyBook.value);

function error(e: unknown) {
	ElMessage.error((e as Error)?.message || '操作失败，请重试');
}

function date(value: string, withTime = false) {
	if (!value) return '-';
	return dayjs(value)
		.tz('Asia/Shanghai')
		.format(withTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD');
}

function money(value: string) {
	const [whole, fraction = ''] = String(value ?? '0').split('.');
	return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${fraction.padEnd(2, '0')}`;
}

function memberStatusLabel(status?: string) {
	if (status === 'active') return '在组';
	if (status === 'left') return '已退出';
	return status || '-';
}

function approvalStatusLabel(status?: string) {
	if (status === 'approved') return '已通过';
	if (status === 'pending') return '待审批';
	if (status === 'rejected') return '已拒绝';
	return status || '-';
}

function approvalTagType(status?: string) {
	if (status === 'approved') return 'success';
	if (status === 'pending') return 'warning';
	if (status === 'rejected') return 'danger';
	return 'info';
}

// 适配 @cool-vue/crud 的标准分页服务
const bookCrudService = {
	async page(params: Record<string, any> = {}) {
		const page = Number(params.page || 1);
		const size = Number(params.size || 20);
		const [result] = await Promise.all([
			familyService
				.management({
					keyword: String(params.keyWord || ''),
					status: String(params.status || 'all'),
					role: String(params.role || 'all'),
					page,
					size
				})
				.catch(() => ({ list: [], total: '0' })),
			store.load().catch(() => null)
		]);
		let list = result?.list || [];
		let total = Number(result?.total || 0);
		const noFilter =
			!params.keyWord &&
			(!params.status || params.status === 'all') &&
			(!params.role || params.role === 'all');
		if (list.length === 0 && noFilter && store.personalBook) {
			list = [
				{
					...(store.personalBook as any),
					owner_name: (store.personalBook as any).owner_name || '-',
					currency_code: (store.personalBook as any).currency_code || 'CNY',
					member_count: (store.personalBook as any).member_count ?? '0',
					account_count: (store.personalBook as any).account_count ?? '0',
					record_count: (store.personalBook as any).record_count ?? '0',
					net_assets: (store.personalBook as any).net_assets ?? '0'
				}
			];
			total = 1;
		}
		if (noFilter) {
			totalBooks.value = total;
		}
		return {
			list,
			pagination: {
				page,
				size,
				total
			}
		};
	}
};

// cl-crud
const Crud = useCrud(
	{
		service: bookCrudService as any
	},
	app => {
		app.refresh();
	}
);

// cl-table
const Table = useTable({
	columns: [
		{
			type: 'index',
			label: t('序号'),
			width: 60,
			align: 'center',
			fixed: 'left'
		},
		{
			prop: 'name',
			label: t('账本名称'),
			align: 'left',
			minWidth: 240,
			fixed: 'left'
		},
		{
			prop: 'short_name',
			label: t('中文简称'),
			width: 120,
			showOverflowTooltip: true,
			formatter(row) {
				return row.short_name || '-';
			}
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 95
		},
		{
			prop: 'member_count',
			label: t('成员'),
			width: 90
		},
		{
			prop: 'account_count',
			label: t('可用账户'),
			width: 95
		},
		{
			prop: 'record_count',
			label: t('账单'),
			width: 85
		},
		{
			prop: 'net_assets',
			label: t('家庭净资产'),
			minWidth: 155,
			align: 'right'
		},
		{
			prop: 'created_at',
			label: t('创建时间'),
			minWidth: 130
		},
		{
			prop: 'op',
			label: t('操作'),
			width: 210,
			fixed: 'right'
		}
	]
});

function refreshList(resetPage = false) {
	Crud.value?.refresh(resetPage ? { page: 1 } : undefined);
}

function openCreate() {
	if (createDisabled.value) {
		ElMessage.warning('每个用户最多只能拥有 1 个家庭账本，无法重复创建');
		return;
	}
	refreshLedgerDict([LEDGER_DICT_KEYS.ledgerBookType]);
	editingBookId.value = null;
	name.value = '';
	shortName.value = '';
	bookType.value = 'family';
	isSystem.value = true;
	createOpen.value = true;
}

function openEdit(row: ManagedLedgerBook) {
	refreshLedgerDict([LEDGER_DICT_KEYS.ledgerBookType]);
	editingBookId.value = row.id;
	name.value = row.name || '';
	shortName.value = row.short_name || '';
	bookType.value = row.book_type === 'personal' ? 'personal' : 'family';
	isSystem.value = Boolean(row.is_system);
	createOpen.value = true;
}

function openJoin() {
	joinBookId.value = '';
	joinOpen.value = true;
}

// 切换右上角账本下拉框为“个人账本”并进入个人首页
async function openPersonal() {
	if (busy.value) return;
	store.select('');
	ElMessage.success('已切换至个人账本');
	await router.push('/');
}

function bookStatusLabel(status?: string) {
	if (status === 'active') return t('使用中');
	if (status === 'deleted') return t('已删除');
	return t('已归档');
}

function bookStatusTagType(status?: string) {
	if (status === 'active') return 'success';
	if (status === 'deleted') return 'danger';
	return 'info';
}

function canManageBookStatus(row: ManagedLedgerBook) {
	return row.role === 'owner' || store.isAdmin;
}

async function deleteBook(row: ManagedLedgerBook) {
	if (busy.value) return;
	try {
		await ElMessageBox.confirm(
			`确认删除家庭账本「${row.name}」吗？删除后可在列表中随时恢复。`,
			'删除确认',
			{ type: 'warning' }
		);
	} catch {
		return;
	}
	busy.value = true;
	try {
		await familyService.action(row.id, 'delete', {});
		if (store.currentId === row.id) {
			store.select('');
		}
		ElMessage.success('账本已删除');
		refreshList();
	} catch (e) {
		error(e);
	} finally {
		busy.value = false;
	}
}

async function restoreBook(row: ManagedLedgerBook) {
	if (busy.value) return;
	try {
		await ElMessageBox.confirm(
			`确认恢复家庭账本「${row.name}」为使用中状态吗？`,
			'恢复确认',
			{ type: 'info' }
		);
	} catch {
		return;
	}
	busy.value = true;
	try {
		await familyService.action(row.id, 'restore', {});
		ElMessage.success('账本已恢复');
		refreshList();
	} catch (e) {
		error(e);
	} finally {
		busy.value = false;
	}
}

async function openDetail(row: ManagedLedgerBook) {
	detailBook.value = row;
	detailMembers.value = [];
	detailIsGuardian.value = false;
	detailOpen.value = true;
	await loadDetailMembers(row.id);
}

async function loadDetailMembers(bookId: string) {
	detailLoading.value = true;
	try {
		const res = await familyService.members(bookId);
		detailMembers.value = res.members || [];
		detailIsGuardian.value = Boolean(res.isGuardian);
	} catch (e) {
		error(e);
	} finally {
		detailLoading.value = false;
	}
}

async function reviewMember(member: FamilyMember, decision: 'approved' | 'rejected') {
	if (busy.value || !detailBook.value) return;
	const actionText = decision === 'approved' ? '审批通过' : '拒绝加入';
	try {
		await ElMessageBox.confirm(
			`确认对成员「${member.display_name || member.username}」执行「${actionText}」操作吗？`,
			'成员审批确认',
			{ type: decision === 'approved' ? 'info' : 'warning' }
		);
	} catch {
		return;
	}
	busy.value = true;
	try {
		await familyService.action(detailBook.value.id, 'member-review', {
			userId: member.user_id,
			approvalStatus: decision
		});
		ElMessage.success(`已${actionText}`);
		await loadDetailMembers(detailBook.value.id);
		refreshList();
	} catch (e) {
		error(e);
	} finally {
		busy.value = false;
	}
}

function resolveShortName(bookName: string, inputShortName: string) {
	const manual = inputShortName.trim();
	if (manual) return manual;
	const zh = (bookName.match(/[\u4e00-\u9fa5]/g) || []).slice(0, 2).join('');
	return zh || bookName.trim().slice(0, 2);
}

async function saveCreate() {
	if (busy.value) return;
	if (!isEditing.value && !isSystem.value && bookType.value === 'family' && hasFamilyBook.value) {
		ElMessage.warning('每个用户最多只能拥有 1 个非系统预设家庭账本');
		return;
	}
	const trimmedName = name.value.trim();
	if (!trimmedName) return ElMessage.warning('请输入账本名称');
	if (!bookType.value) return ElMessage.warning('请选择账本类型');
	const finalShortName = resolveShortName(trimmedName, shortName.value);
	busy.value = true;
	try {
		if (editingBookId.value) {
			await familyService.action(editingBookId.value, 'update', {
				name: trimmedName,
				shortName: finalShortName,
				bookType: bookType.value,
				isSystem: isSystem.value
			});
			createOpen.value = false;
			editingBookId.value = null;
			refreshList();
			ElMessage.success('账本已更新');
		} else {
			await familyService.create(
				trimmedName,
				bookType.value,
				isSystem.value,
				finalShortName
			);
			createOpen.value = false;
			refreshList(true);
			ElMessage.success('账本已创建');
		}
	} catch (e) {
		error(e);
	} finally {
		busy.value = false;
	}
}

async function submitJoin() {
	if (busy.value) return;
	const id = joinBookId.value.trim();
	if (!/^\d+$/.test(id)) {
		ElMessage.warning('请输入有效的数字家庭账本 ID');
		return;
	}
	busy.value = true;
	try {
		await familyService.action(id, 'apply', {});
		joinOpen.value = false;
		refreshList(true);
		ElMessage.success('加入申请已提交，等待家庭家长审批');
	} catch (e) {
		error(e);
	} finally {
		busy.value = false;
	}
}

onBeforeRouteLeave(async () => {
	if (busy.value) return false;
	if ((createOpen.value && name.value.trim()) || (joinOpen.value && joinBookId.value.trim())) {
		try {
			await ElMessageBox.confirm('离开将关闭未完成的账本操作，是否继续？', '离开账本管理');
		} catch {
			return false;
		}
	}
	return true;
});
</script>

<style lang="scss" scoped>
:deep(.cl-search-key .el-input) {
	width: 160px;
}

.book-cell {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	vertical-align: middle;

	&__content {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
	}

	&__title {
		display: flex;
		align-items: center;
	}

	&__sub {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 2px;
	}
}

.book-name-btn {
	padding: 0;
	height: auto;
	font-weight: 500;
}

.book-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 8px;
	flex-shrink: 0;
	color: #006a42;
	background-color: #e6f0ec;
}

.balance-amount {
	font-weight: 600;
	font-variant-numeric: tabular-nums;

	&.is-negative {
		color: var(--el-color-danger);
	}
}

.detail-desc {
	margin-bottom: 16px;
}

.detail-members-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 10px;
}

.detail-members-title {
	font-size: 14px;
	font-weight: 600;
	color: var(--el-text-color-primary);
}

.member-cell {
	display: inline-flex;
	align-items: center;
}

.secondary {
	margin: 0;
	color: var(--el-text-color-secondary);
	font-size: 12px;
	line-height: 1.6;
}
</style>
