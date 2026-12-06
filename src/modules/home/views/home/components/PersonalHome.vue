<template>
	<div class="personal-page">
		<!-- 个人欢迎与快捷操作 -->
		<div class="personal-hero">
			<div class="personal-hero__left">
				<div class="personal-hero__title-row">
					<h2 class="personal-hero__title">{{ greetingText }}，{{ data.currentUserName }}</h2>
					<el-tag v-if="personalBookName" type="success" effect="light" size="small">{{ personalBookName }}</el-tag>
				</div>
				<div class="personal-hero__sub">
					{{ $t('统计月份') }} {{ data.statMonth }} · {{ $t('本月已记账') }} <b>{{ data.kpi.monthRecordCount }}</b> {{ $t('笔') }} ·
					{{ $t('今日') }} <b>{{ data.kpi.todayRecordCount }}</b> {{ $t('笔') }} · {{ $t('进行中心愿') }}
					<b>{{ data.kpi.wishInProgressCount }}</b> {{ $t('个') }} · {{ $t('活跃提醒') }}
					<b>{{ data.kpi.activeReminderCount }}</b> {{ $t('条') }}
				</div>
			</div>
			<div class="personal-hero__right">
				<el-date-picker
					:model-value="month"
					type="month"
					value-format="YYYY-MM"
					:clearable="false"
					style="width: 132px"
					@update:model-value="val => emit('change-month', val)"
				/>
				<el-button :loading="loading" @click="emit('refresh')">
					<cl-svg name="refresh" class="mr-[4px]" />
					{{ $t('刷新') }}
				</el-button>
				<el-button v-if="hasRoute('/ledger/record/expense')" type="primary" @click="go('/ledger/record/expense')">{{ $t('记一笔') }}</el-button>
				<el-button v-if="hasRoute('/ledger/wish')" type="success" plain @click="go('/ledger/wish')">{{ $t('心愿管理') }}</el-button>
				<el-button v-if="hasRoute('/ledger/record-ai-log')" type="warning" plain @click="go('/ledger/record-ai-log')">{{ $t('AI识图记账') }}</el-button>
			</div>
		</div>

		<!-- Web端桌面客户端下载提醒卡片 -->
		<DesktopDownloadBanner />

		<!-- Row 1: 4 栏个人核心 KPI（6×4 = 24，网格基准线 6/12/18） -->
		<el-row :gutter="12" class="personal-row">
			<el-col :lg="6" :md="12" :xs="24">
				<div class="p-kpi-card">
					<div class="p-kpi-card__top">
						<span>{{ $t('净资产') }}</span>
						<el-tag size="small" type="info" effect="plain">
							{{ data.kpi.accountCount }} {{ $t('个账户') }}
						</el-tag>
					</div>
					<div class="p-kpi-card__val">¥{{ fmtMoney(data.kpi.totalNetWorth) }}</div>
					<div class="p-kpi-card__foot">
						<span>{{ $t('总资产') }} ¥{{ fmtMoney(data.kpi.totalAssets) }}</span>
						<span>{{ $t('负债') }} ¥{{ fmtMoney(data.kpi.totalLiabilities) }}</span>
					</div>
				</div>
			</el-col>
			<el-col :lg="6" :md="12" :xs="24">
				<div class="p-kpi-card">
					<div class="p-kpi-card__top">
						<span>{{ $t('本月支出') }}</span>
						<span class="p-kpi-card__delta" :class="expenseDeltaClass">
							{{ $t('较上月') }} {{ formatDelta(data.kpi.monthExpense, data.kpi.lastMonthExpense) }}
						</span>
					</div>
					<div class="p-kpi-card__val is-expense">¥{{ fmtMoney(data.kpi.monthExpense) }}</div>
					<div class="p-kpi-card__foot">
						<span>{{ $t('上月支出') }} ¥{{ fmtMoney(data.kpi.lastMonthExpense) }}</span>
						<span>{{ data.kpi.monthRecordCount }} {{ $t('笔') }}</span>
					</div>
				</div>
			</el-col>
			<el-col :lg="6" :md="12" :xs="24">
				<div class="p-kpi-card">
					<div class="p-kpi-card__top">
						<span>{{ $t('本月收入') }}</span>
						<span class="p-kpi-card__delta is-success">{{ $t('储蓄率') }} {{ savingRate }}%</span>
					</div>
					<div class="p-kpi-card__val is-income">¥{{ fmtMoney(data.kpi.monthIncome) }}</div>
					<div class="p-kpi-card__foot">
						<span>{{ $t('本月结余') }}</span>
						<b :class="Number(data.kpi.monthNet) >= 0 ? 'text-up' : 'text-down'">
							{{ Number(data.kpi.monthNet) >= 0 ? '+' : '' }}¥{{ fmtMoney(data.kpi.monthNet) }}
						</b>
					</div>
				</div>
			</el-col>
			<el-col :lg="6" :md="12" :xs="24">
				<div class="p-kpi-card">
					<div class="p-kpi-card__top">
						<span>{{ $t('心愿金库') }}</span>
						<el-tag size="small" type="warning" effect="light">
							{{ $t('已圆梦') }} {{ data.kpi.wishAchievedCount }} / {{ data.kpi.wishTotalCount }}
						</el-tag>
					</div>
					<div class="p-kpi-card__val">¥{{ fmtMoney(data.kpi.wishSavedTotal) }}</div>
					<el-progress :percentage="wishProgress" :stroke-width="6" class="mt-[4px]" />
				</div>
			</el-col>
		</el-row>

		<!-- Row 2: 12 + 12（严格对齐网格中线 12） -->
		<el-row :gutter="12" class="personal-row">
			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">
							{{ trendTab === 'month' ? $t('近 6 个月收支与结余趋势') : `${data.statMonth} ${$t('每日收支波动')}` }}
						</span>
						<el-radio-group v-model="trendTab" size="small">
							<el-radio-button value="month">{{ $t('近 6 月') }}</el-radio-button>
							<el-radio-button value="day">{{ $t('本月每日') }}</el-radio-button>
						</el-radio-group>
					</div>
					<div class="p-panel__chart">
						<v-chart :option="trendTab === 'month' ? trendOption : dailyTrendOption" autoresize />
					</div>
				</div>
			</el-col>
			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">
							{{ catTab === 'expense' ? $t('支出分类结构') : $t('收入分类结构') }}
						</span>
						<el-radio-group v-model="catTab" size="small">
							<el-radio-button value="expense">{{ $t('支出分类') }}</el-radio-button>
							<el-radio-button value="income">{{ $t('收入分类') }}</el-radio-button>
						</el-radio-group>
					</div>
					<div v-if="activeCategories.length" class="p-panel__chart">
						<v-chart :option="pieOption" autoresize />
					</div>
					<el-empty v-else :description="$t('当前暂无对应分类数据')" :image-size="72" />
				</div>
			</el-col>
		</el-row>

		<!-- Row 3: 12 + 12（严格对齐网格中线 12） -->
		<el-row :gutter="12" class="personal-row">
			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">{{ $t('资金账户与资产分布') }}</span>
						<div class="p-panel__links">
							<el-button v-if="hasRoute('/ledger/transfer')" link type="primary" size="small" @click="go('/ledger/transfer')">
								{{ $t('账户转账') }}
							</el-button>
							<el-button v-if="hasRoute('/ledger/account')" link type="primary" size="small" @click="go('/ledger/account')">
								{{ $t('管理账户') }}
							</el-button>
						</div>
					</div>
					<div v-if="data.accounts.length" class="account-grid">
						<div
							v-for="acc in data.accounts"
							:key="acc.id"
							class="account-item"
							@click="go('/ledger/account')"
						>
							<div class="account-item__left">
								<span
									class="account-item__dot"
									:style="{ backgroundColor: acc.themeColor || '#4165d7' }"
								/>
								<div class="account-item__info">
									<div class="account-item__name">
										<span>{{ acc.accountName }}</span>
										<el-tag v-if="acc.isDefault" size="small" type="success" effect="plain">
											{{ $t('默认') }}
										</el-tag>
									</div>
									<div class="account-item__sub">
										{{ acc.subtitle || acc.institutionName || acc.currencyCode }}
									</div>
								</div>
							</div>
							<div
								class="account-item__bal"
								:class="Number(acc.currentBalance) < 0 ? 'text-down' : ''"
							>
								¥{{ fmtMoney(acc.currentBalance) }}
							</div>
						</div>
					</div>
					<el-empty v-else :description="$t('暂无资金账户')" :image-size="68" />
				</div>
			</el-col>

			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">{{ $t('心愿状态与重点进度') }}</span>
						<el-button v-if="hasRoute('/ledger/wish')" link type="primary" size="small" @click="go('/ledger/wish')">
							{{ $t('全部心愿') }}
						</el-button>
					</div>
					<div class="wish-pills">
						<span
							v-for="st in data.wishStatusDistribution"
							:key="st.status"
							class="wish-pill"
						>
							{{ $t(st.label) }} <b>{{ st.count }}</b>
						</span>
					</div>
					<div v-if="data.featuredWishes.length" class="wish-grid">
						<div
							v-for="w in data.featuredWishes"
							:key="w.id"
							class="wish-card"
							@click="go('/ledger/wish')"
						>
							<div class="wish-card__head">
								<div class="wish-card__name">
									<span>{{ w.wishName }}</span>
									<el-tag v-if="w.isPriority" size="small" type="danger" effect="plain">
										{{ $t('优先') }}
									</el-tag>
									<el-tag v-if="w.isPinnedHome" size="small" type="warning" effect="plain">
										{{ $t('置顶') }}
									</el-tag>
								</div>
								<span class="wish-card__pct">{{ Number(w.progress || 0).toFixed(0) }}%</span>
							</div>
							<el-progress
								:percentage="Math.min(100, Number(w.progress || 0))"
								:stroke-width="6"
								:show-text="false"
								:status="Number(w.progress) >= 100 ? 'success' : undefined"
							/>
							<div class="wish-card__foot">
								<span>{{ $t('已存') }} ¥{{ fmtMoney(w.savedAmount) }}</span>
								<span>{{ $t('目标') }} ¥{{ fmtMoney(w.targetAmount) }}</span>
							</div>
						</div>
					</div>
					<el-empty v-else :description="$t('还没有添加心愿，快去许个愿吧')" :image-size="68" />
				</div>
			</el-col>
		</el-row>

		<!-- Row 4: 12 + 12（严格对齐网格中线 12） -->
		<el-row :gutter="12" class="personal-row">
			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">{{ $t('记账习惯 & AI 助手统计') }}</span>
						<span class="p-panel__meta">{{ $t('累计') }} {{ data.kpi.totalRecordCount }} {{ $t('笔') }}</span>
					</div>
					<div class="habit-wrap">
						<div class="habit-chart">
							<v-chart v-if="sourceStats.length" :option="sourcePieOption" autoresize />
							<el-empty v-else :description="$t('暂无记账方式统计')" :image-size="60" />
						</div>
						<div class="habit-metrics">
							<div class="habit-metric-box" @click="go('/ledger/record-ai-log')">
								<span>{{ $t('AI 识图记账') }}</span>
								<b>{{ data.aiSummary.billOcrTotal }} {{ $t('次') }}</b>
							</div>
							<div class="habit-metric-box" @click="go('/ledger/wish-ai-record')">
								<span>{{ $t('AI 识物添加') }}</span>
								<b>{{ data.aiSummary.wishAiTotal }} {{ $t('次') }}</b>
							</div>
							<div class="habit-metric-box" @click="go('/ledger/reminder')">
								<span>{{ $t('已开启记账提醒') }}</span>
								<b>{{ data.kpi.activeReminderCount }} {{ $t('条') }}</b>
							</div>
							<div class="habit-metric-box" @click="go('/ledger/message-user')">
								<span>{{ $t('未读消息通知') }}</span>
								<b>{{ data.kpi.unreadMessageCount }} {{ $t('条') }}</b>
							</div>
						</div>
					</div>
				</div>
			</el-col>

			<el-col :lg="12" :xs="24">
				<div class="p-panel">
					<div class="p-panel__header">
						<span class="p-panel__title">{{ $t('最近记账明细') }}</span>
						<el-button v-if="hasRoute('/ledger/record/expense')" link type="primary" size="small" @click="go('/ledger/record/expense')">
							{{ $t('查看全部流水') }}
						</el-button>
					</div>
					<el-table :data="data.recentRecords" size="small" stripe max-height="260">
						<el-table-column type="index" :label="$t('序号')" width="52" align="center" />
						<el-table-column :label="$t('方向')" width="66" align="center">
							<template #default="{ row }">
								<el-tag size="small" :type="row.direction === 2 ? 'success' : 'danger'" effect="light">
									{{ row.direction === 2 ? $t('收入') : $t('支出') }}
								</el-tag>
							</template>
						</el-table-column>
						<el-table-column :label="$t('分类 / 备注')" min-width="140" show-overflow-tooltip>
							<template #default="{ row }">
								<span class="font-medium">{{ row.categoryName }}</span>
								<span v-if="row.remark" class="ml-[6px] text-[12px] opacity-65">
									{{ row.remark }}
								</span>
							</template>
						</el-table-column>
						<el-table-column prop="accountName" :label="$t('账户')" width="96" show-overflow-tooltip />
						<el-table-column :label="$t('金额')" width="108" align="right">
							<template #default="{ row }">
								<span :class="row.direction === 2 ? 'text-up' : 'text-down'" class="font-semibold">
									{{ row.direction === 2 ? '+' : '-' }}¥{{ fmtMoney(row.amount) }}
								</span>
							</template>
						</el-table-column>
						<el-table-column prop="recordTime" :label="$t('时间')" width="128" align="center" />
					</el-table>
				</div>
			</el-col>
		</el-row>
	</div>
</template>

<script lang="ts" setup>
import DesktopDownloadBanner from './DesktopDownloadBanner.vue';
import { computed, ref } from 'vue';
import { useDark } from '@vueuse/core';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { LedgerDashboardOverview } from '/$/ledger/service';
import { useFamilyStore } from '/$/ledger/family/store';

const props = defineProps<{
	data: LedgerDashboardOverview;
	month: string;
	loading?: boolean;
}>();

const emit = defineEmits<{
	(e: 'change-month', val: string): void;
	(e: 'refresh'): void;
}>();

const router = useRouter();
const { t } = useI18n();
const familyStore = useFamilyStore();
const personalBookName = computed(() => familyStore.personalBook?.name || '');
const isDark = useDark();
const trendTab = ref<'month' | 'day'>('month');
const catTab = ref<'expense' | 'income'>('expense');

const textColor = computed(() => (isDark.value ? '#cfd3dc' : '#4b5563'));
const splitLineColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'));
const dailyTrend = computed(() => props.data.dailyTrend || []);
const sourceStats = computed(() => props.data.recordSourceStats || []);
const activeCategories = computed(() =>
	catTab.value === 'expense' ? props.data.expenseCategories : props.data.incomeCategories
);

const greetingText = computed(() => {
	const hour = new Date().getHours();
	if (hour < 12) return t('早上好');
	if (hour < 18) return t('下午好');
	return t('晚上好');
});

function hasRoute(path: string) {
	return router.getRoutes().some(r => r.path === path);
}

function go(path: string) {
	if (!hasRoute(path)) {
		ElMessage.warning(t('当前角色暂无该页面访问权限，请联系管理员在角色管理中分配对应菜单'));
		return;
	}
	router.push(path);
}

function fmtMoney(v?: number | null) {
	const num = Number(v ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDelta(curr: number, prev: number) {
	if (!prev) return curr > 0 ? t('新增') : t('持平');
	const pct = ((curr - prev) / prev) * 100;
	return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

const expenseDeltaClass = computed(() => {
	const diff = Number(props.data.kpi.monthExpense) - Number(props.data.kpi.lastMonthExpense);
	return diff > 0 ? 'is-danger' : 'is-success';
});

const savingRate = computed(() => {
	const inc = Number(props.data.kpi.monthIncome || 0);
	const net = Number(props.data.kpi.monthNet || 0);
	if (inc <= 0) return 0;
	return Math.max(0, Math.round((net / inc) * 100));
});

const wishProgress = computed(() => {
	const target = Number(props.data.kpi.wishTargetTotal || 0);
	const saved = Number(props.data.kpi.wishSavedTotal || 0);
	if (target <= 0) return 0;
	return Math.min(100, Number(((saved / target) * 100).toFixed(1)));
});

const trendOption = computed(() => ({
	tooltip: { trigger: 'axis' },
	legend: { top: 0, right: 8, textStyle: { color: textColor.value } },
	grid: { left: 52, right: 20, top: 34, bottom: 26 },
	xAxis: {
		type: 'category',
		data: props.data.monthlyTrend.map(i => i.month),
		axisLabel: { color: textColor.value },
		axisLine: { lineStyle: { color: splitLineColor.value } }
	},
	yAxis: {
		type: 'value',
		axisLabel: { color: textColor.value },
		splitLine: { lineStyle: { color: splitLineColor.value } }
	},
	series: [
		{
			name: t('支出'),
			type: 'bar',
			barMaxWidth: 22,
			itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
			data: props.data.monthlyTrend.map(i => Number(i.expense || 0))
		},
		{
			name: t('收入'),
			type: 'bar',
			barMaxWidth: 22,
			itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] },
			data: props.data.monthlyTrend.map(i => Number(i.income || 0))
		},
		{
			name: t('结余'),
			type: 'line',
			smooth: true,
			symbolSize: 7,
			lineStyle: { width: 2.5, color: '#4165d7' },
			itemStyle: { color: '#4165d7' },
			data: props.data.monthlyTrend.map(i => Number(i.net || 0))
		}
	]
}));

const dailyTrendOption = computed(() => ({
	tooltip: { trigger: 'axis' },
	legend: { top: 0, right: 8, textStyle: { color: textColor.value } },
	grid: { left: 52, right: 20, top: 34, bottom: 26 },
	xAxis: {
		type: 'category',
		data: dailyTrend.value.map(i => i.date),
		axisLabel: { color: textColor.value, interval: 4 },
		axisLine: { lineStyle: { color: splitLineColor.value } }
	},
	yAxis: {
		type: 'value',
		axisLabel: { color: textColor.value },
		splitLine: { lineStyle: { color: splitLineColor.value } }
	},
	series: [
		{
			name: t('日支出'),
			type: 'line',
			smooth: true,
			areaStyle: { color: 'rgba(239, 68, 68, 0.14)' },
			lineStyle: { width: 2, color: '#ef4444' },
			itemStyle: { color: '#ef4444' },
			data: dailyTrend.value.map(i => Number(i.expense || 0))
		},
		{
			name: t('日收入'),
			type: 'line',
			smooth: true,
			areaStyle: { color: 'rgba(16, 185, 129, 0.14)' },
			lineStyle: { width: 2, color: '#10b981' },
			itemStyle: { color: '#10b981' },
			data: dailyTrend.value.map(i => Number(i.income || 0))
		}
	]
}));

const pieOption = computed(() => ({
	tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
	legend: {
		bottom: 0,
		type: 'scroll',
		textStyle: { color: textColor.value, fontSize: 12 }
	},
	series: [
		{
			name: catTab.value === 'expense' ? t('支出分类') : t('收入分类'),
			type: 'pie',
			radius: ['42%', '68%'],
			center: ['50%', '44%'],
			itemStyle: { borderRadius: 6, borderColor: isDark.value ? '#1d1e1f' : '#fff', borderWidth: 2 },
			label: { show: false },
			data: activeCategories.value.map(c => ({
				name: c.categoryName,
				value: Number(c.amount || 0),
				itemStyle: { color: c.color }
			}))
		}
	]
}));

const sourcePieOption = computed(() => ({
	tooltip: { trigger: 'item', formatter: `{b}: {c} ${t('笔')} ({d}%)` },
	legend: {
		bottom: 0,
		type: 'scroll',
		textStyle: { color: textColor.value, fontSize: 11 }
	},
	series: [
		{
			name: t('记账方式'),
			type: 'pie',
			radius: ['40%', '68%'],
			center: ['50%', '42%'],
			itemStyle: { borderRadius: 5, borderColor: isDark.value ? '#1d1e1f' : '#fff', borderWidth: 2 },
			label: { show: false },
			data: sourceStats.value.map((s, idx) => ({
				name: s.label,
				value: Number(s.count || 0),
				itemStyle: {
					color: ['#4165d7', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'][idx % 5]
				}
			}))
		}
	]
}));
</script>

<style lang="scss" scoped>
.personal-page {
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding-bottom: 12px;
}

.personal-hero {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	padding: 16px 20px;
	border-radius: 10px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-bg-color);

	&__title-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	&__title {
		margin: 0;
		font-size: 18px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__sub {
		margin-top: 6px;
		font-size: 13px;
		color: var(--el-text-color-secondary);

		b {
			color: var(--el-text-color-primary);
		}
	}

	&__right {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
}

.personal-row {
	row-gap: 12px;
}

.p-kpi-card {
	padding: 16px 18px;
	border-radius: 10px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-bg-color);
	height: 100%;
	box-sizing: border-box;

	&__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 13px;
		color: var(--el-text-color-secondary);
	}

	&__delta {
		font-size: 11px;
		padding: 2px 7px;
		border-radius: 999px;

		&.is-success {
			background-color: var(--el-color-success-light-9);
			color: var(--el-color-success);
		}
		&.is-danger {
			background-color: var(--el-color-danger-light-9);
			color: var(--el-color-danger);
		}
	}

	&__val {
		margin: 10px 0 8px;
		font-size: 26px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--el-text-color-primary);

		&.is-expense {
			color: var(--el-color-danger);
		}
		&.is-income {
			color: var(--el-color-success);
		}
	}

	&__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		padding-top: 8px;
		border-top: 1px solid var(--el-border-color-extra-light);
	}
}

.p-panel {
	padding: 16px 18px;
	border-radius: 10px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-bg-color);
	height: 100%;
	box-sizing: border-box;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 12px;
	}

	&__links {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	&__title {
		font-size: 15px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__meta {
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}

	&__chart {
		height: 250px;
		width: 100%;
	}
}

.account-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 8px;
}

.account-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-fill-color-lighter);
	cursor: pointer;
	transition: border-color 0.15s ease;

	&:hover {
		border-color: var(--el-color-primary-light-5);
	}

	&__left {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}

	&__dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	&__name {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 13px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__sub {
		margin-top: 2px;
		font-size: 11px;
		color: var(--el-text-color-secondary);
	}

	&__bal {
		font-size: 13px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--el-text-color-primary);
		flex-shrink: 0;
	}
}

.wish-pills {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	margin-bottom: 10px;
}

.wish-pill {
	font-size: 12px;
	padding: 2px 8px;
	border-radius: 999px;
	background-color: var(--el-fill-color-light);
	color: var(--el-text-color-secondary);

	b {
		color: var(--el-text-color-primary);
		margin-left: 3px;
	}
}

.wish-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 10px;
}

.wish-card {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-fill-color-lighter);
	cursor: pointer;
	transition: border-color 0.15s ease;

	&:hover {
		border-color: var(--el-color-primary-light-5);
	}

	&__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		margin-bottom: 7px;
	}

	&__name {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 13px;
		font-weight: 600;
		color: var(--el-text-color-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__pct {
		font-size: 12px;
		font-weight: 600;
		color: var(--el-color-primary);
		flex-shrink: 0;
	}

	&__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 6px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.habit-wrap {
	display: grid;
	grid-template-columns: 1.15fr 1fr;
	gap: 12px;
	align-items: center;
}

.habit-chart {
	height: 220px;
	width: 100%;
}

.habit-metrics {
	display: grid;
	grid-template-columns: 1fr;
	gap: 8px;
}

.habit-metric-box {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px 12px;
	border-radius: 8px;
	background-color: var(--el-fill-color-lighter);
	border: 1px solid var(--el-border-color-extra-light);
	font-size: 13px;
	color: var(--el-text-color-secondary);
	cursor: pointer;
	transition: border-color 0.15s ease;

	&:hover {
		border-color: var(--el-color-primary-light-5);
	}

	b {
		font-size: 14px;
		color: var(--el-text-color-primary);
	}
}

.text-up {
	color: var(--el-color-success);
}

.text-down {
	color: var(--el-color-danger);
}
</style>
