<template>
	<div class="dash-page">
		<!-- 顶部欢迎与筛选条 -->
		<div class="dash-hero">
			<div class="dash-hero__left">
				<div class="dash-hero__title-row">
					<h2 class="dash-hero__title">{{ $t('拾账记') }} · {{ $t('全平台管理驾驶舱') }}</h2>
				</div>
				<div class="dash-hero__sub">
					{{ $t('欢迎回来') }}，{{ data.currentUserName }} · {{ $t('当前统计周期') }} {{ data.statMonth }} · {{ $t('今日新增记账') }}
					<b>{{ data.kpi.todayRecordCount }}</b> {{ $t('笔') }}，{{ $t('活跃提醒') }}
					<b>{{ data.kpi.activeReminderCount }}</b> {{ $t('条') }}，{{ $t('未读消息') }}
					<b>{{ data.kpi.unreadMessageCount }}</b> {{ $t('条') }}
				</div>
			</div>
			<div class="dash-hero__right">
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
				<el-button v-if="hasRoute('/ledger/record/expense')" type="primary" plain @click="go('/ledger/record/expense')">{{ $t('记账流水') }}</el-button>
				<el-button v-if="hasRoute('/ledger/wish')" type="success" plain @click="go('/ledger/wish')">{{ $t('心愿管理') }}</el-button>
				<el-button v-if="hasRoute('/ledger/record-ai-log')" type="warning" plain @click="go('/ledger/record-ai-log')">{{ $t('AI识图') }}</el-button>
			</div>
		</div>

		<!-- Web端桌面客户端下载提醒卡片 -->
		<DesktopDownloadBanner />

		<!-- Row 1: 6 栏核心 KPI（4×6 = 24，网格基准线 4/8/12/16/20） -->
		<el-row :gutter="12" class="dash-row">
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('全平台用户') }}</span>
						<span class="kpi-card__badge is-primary">{{ $t('月活') }} {{ data.kpi.activeUserCount }}</span>
					</div>
					<div class="kpi-card__val">{{ data.kpi.totalUserCount }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('资金账户总数') }}</span>
						<b>{{ data.kpi.accountCount }} {{ $t('个') }}</b>
					</div>
				</div>
			</el-col>
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('本月总支出') }}</span>
						<span class="kpi-card__badge" :class="expenseDeltaClass">
							{{ formatDelta(data.kpi.monthExpense, data.kpi.lastMonthExpense) }}
						</span>
					</div>
					<div class="kpi-card__val is-expense">¥{{ fmtMoney(data.kpi.monthExpense) }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('本月记账 / 总笔数') }}</span>
						<b>{{ data.kpi.monthRecordCount }} / {{ data.kpi.totalRecordCount }}</b>
					</div>
				</div>
			</el-col>
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('本月总收入') }}</span>
						<span class="kpi-card__badge is-success">
							{{ formatDelta(data.kpi.monthIncome, data.kpi.lastMonthIncome) }}
						</span>
					</div>
					<div class="kpi-card__val is-income">¥{{ fmtMoney(data.kpi.monthIncome) }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('本月净结余') }}</span>
						<b :class="Number(data.kpi.monthNet) >= 0 ? 'text-up' : 'text-down'">
							{{ Number(data.kpi.monthNet) >= 0 ? '+' : '' }}¥{{ fmtMoney(data.kpi.monthNet) }}
						</b>
					</div>
				</div>
			</el-col>
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('全平台净资产') }}</span>
						<span class="kpi-card__badge is-info">{{ $t('实时汇总') }}</span>
					</div>
					<div class="kpi-card__val">¥{{ fmtMoney(data.kpi.totalNetWorth) }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('资产') }} ¥{{ fmtCompact(data.kpi.totalAssets) }}</span>
						<span>{{ $t('负债') }} ¥{{ fmtCompact(data.kpi.totalLiabilities) }}</span>
					</div>
				</div>
			</el-col>
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('全平台心愿') }}</span>
						<span class="kpi-card__badge is-warning">{{ $t('已圆梦') }} {{ data.kpi.wishAchievedCount }}</span>
					</div>
					<div class="kpi-card__val">{{ data.kpi.wishTotalCount }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('金库已存 / 目标') }}</span>
						<b>{{ wishSavedRatio }}%</b>
					</div>
				</div>
			</el-col>
			<el-col :xl="4" :lg="8" :md="12" :xs="24">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('AI 智能识别') }}</span>
						<span class="kpi-card__badge is-purple">{{ $t('采纳') }} {{ aiAdoptRate }}%</span>
					</div>
					<div class="kpi-card__val">{{ data.kpi.aiTotalCalls }}</div>
					<div class="kpi-card__foot">
						<span>{{ $t('已采纳') }} {{ data.kpi.aiAdoptedCount }} {{ $t('次') }}</span>
						<span>{{ $t('均耗') }} {{ data.aiSummary.avgCostMs }}ms</span>
					</div>
				</div>
			</el-col>
		</el-row>

		<!-- Row 2: 16 + 8（严格对齐网格线 16） -->
		<el-row :gutter="12" class="dash-row">
			<el-col :lg="16" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<div class="panel-card__title-group">
							<span class="panel-card__title">
								{{ trendTab === 'month' ? $t('近 6 个月全平台收支与结余趋势') : `${data.statMonth} ${$t('全平台每日收支波动')}` }}
							</span>
							<span class="panel-card__meta">{{ $t('单位：元') }}</span>
						</div>
						<el-radio-group v-model="trendTab" size="small">
							<el-radio-button value="month">{{ $t('近 6 月') }}</el-radio-button>
							<el-radio-button value="day">{{ $t('本月每日') }}</el-radio-button>
						</el-radio-group>
					</div>
					<div class="panel-card__chart">
						<v-chart :option="trendTab === 'month' ? trendOption : dailyTrendOption" autoresize />
					</div>
				</div>
			</el-col>
			<el-col :lg="8" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('全平台支出分类占比') }}</span>
						<span class="panel-card__meta">Top {{ data.expenseCategories.length }}</span>
					</div>
					<div v-if="data.expenseCategories.length" class="panel-card__chart">
						<v-chart :option="categoryPieOption" autoresize />
					</div>
					<el-empty v-else :description="$t('暂无支出分类数据')" :image-size="72" />
				</div>
			</el-col>
		</el-row>

		<!-- Row 3: 8 + 8 + 8（严格对齐网格线 8 与 16） -->
		<el-row :gutter="12" class="dash-row">
			<el-col :lg="8" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('心愿清单状态分布') }}</span>
						<span class="panel-card__meta">{{ $t('已存') }} {{ wishSavedRatio }}%</span>
					</div>
					<div class="panel-card__chart is-sm">
						<v-chart :option="wishBarOption" autoresize />
					</div>
				</div>
			</el-col>
			<el-col :lg="8" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('记账录入方式分布') }}</span>
						<span class="panel-card__meta">{{ $t('共') }} {{ data.kpi.totalRecordCount }} {{ $t('笔') }}</span>
					</div>
					<div v-if="sourceStats.length" class="panel-card__chart is-sm">
						<v-chart :option="sourcePieOption" autoresize />
					</div>
					<el-empty v-else :description="$t('暂无记账来源数据')" :image-size="68" />
				</div>
			</el-col>
			<el-col :lg="8" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('AI 识图 & 识物运营指标') }}</span>
						<el-button link type="primary" size="small" @click="go('/ledger/ai-prompt')">
							{{ $t('提示词配置') }}
						</el-button>
					</div>
					<div class="ai-ops-stack">
						<div class="ai-ops-box">
							<div class="ai-ops-box__head">
								<span>{{ $t('AI 识图记账') }}</span>
								<el-tag size="small" type="primary" effect="plain">
									{{ data.aiSummary.billOcrTotal }} {{ $t('次') }}
								</el-tag>
							</div>
							<div class="ai-ops-box__line">
								<span>{{ $t('成功') }} {{ rate(data.aiSummary.billOcrSuccess, data.aiSummary.billOcrTotal) }}%</span>
								<span>{{ $t('采纳') }} {{ rate(data.aiSummary.billOcrAdopted, data.aiSummary.billOcrTotal) }}%</span>
							</div>
							<el-progress
								:percentage="rate(data.aiSummary.billOcrAdopted, data.aiSummary.billOcrTotal)"
								status="success"
								:stroke-width="6"
								:show-text="false"
							/>
						</div>
						<div class="ai-ops-box">
							<div class="ai-ops-box__head">
								<span>{{ $t('AI 识物添加') }}</span>
								<el-tag size="small" type="warning" effect="plain">
									{{ data.aiSummary.wishAiTotal }} {{ $t('次') }}
								</el-tag>
							</div>
							<div class="ai-ops-box__line">
								<span>{{ $t('成功') }} {{ rate(data.aiSummary.wishAiSuccess, data.aiSummary.wishAiTotal) }}%</span>
								<span>{{ $t('采纳') }} {{ rate(data.aiSummary.wishAiAdopted, data.aiSummary.wishAiTotal) }}%</span>
							</div>
							<el-progress
								:percentage="rate(data.aiSummary.wishAiAdopted, data.aiSummary.wishAiTotal)"
								color="#f59e0b"
								:stroke-width="6"
								:show-text="false"
							/>
						</div>
						<div class="ai-ops-foot">
							<span>{{ $t('平均响应') }} <b>{{ data.aiSummary.avgCostMs }}ms</b></span>
							<span>{{ $t('活跃提醒') }} <b>{{ data.kpi.activeReminderCount }}</b></span>
							<span>{{ $t('未读消息') }} <b>{{ data.kpi.unreadMessageCount }}</b></span>
						</div>
					</div>
				</div>
			</el-col>
		</el-row>

		<!-- Row 4: 12 + 12（严格对齐网格中线 12） -->
		<el-row :gutter="12" class="dash-row">
			<el-col :lg="12" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('全平台资金账户余额分布') }}</span>
						<el-button link type="primary" size="small" @click="go('/ledger/account')">
							{{ $t('账户管理') }}
						</el-button>
					</div>
					<div v-if="data.accounts.length" class="panel-card__chart is-sm">
						<v-chart :option="accountBarOption" autoresize />
					</div>
					<el-empty v-else :description="$t('暂无启用账户数据')" :image-size="68" />
				</div>
			</el-col>
			<el-col :lg="12" :xs="24">
				<div class="panel-card">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('全平台重点心愿进度墙') }}</span>
						<el-button link type="primary" size="small" @click="go('/ledger/wish')">
							{{ $t('全部心愿') }}
						</el-button>
					</div>
					<div v-if="data.featuredWishes.length" class="wish-wall">
						<div
							v-for="w in data.featuredWishes"
							:key="w.id"
							class="wish-wall-item"
							@click="go('/ledger/wish')"
						>
							<div class="wish-wall-item__top">
								<div class="wish-wall-item__name">
									<span>{{ w.wishName }}</span>
									<el-tag v-if="w.isPriority" size="small" type="danger" effect="plain">
										{{ $t('优先') }}
									</el-tag>
									<el-tag v-if="w.isPinnedHome" size="small" type="warning" effect="plain">
										{{ $t('置顶') }}
									</el-tag>
								</div>
								<span class="wish-wall-item__pct">{{ Number(w.progress || 0).toFixed(0) }}%</span>
							</div>
							<el-progress
								:percentage="Math.min(100, Number(w.progress || 0))"
								:stroke-width="6"
								:show-text="false"
								:status="Number(w.progress) >= 100 ? 'success' : undefined"
							/>
							<div class="wish-wall-item__foot">
								<span>{{ $t('已存') }} ¥{{ fmtMoney(w.savedAmount) }}</span>
								<span>{{ $t('目标') }} ¥{{ fmtMoney(w.targetAmount) }}</span>
							</div>
						</div>
					</div>
					<el-empty v-else :description="$t('暂无重点心愿数据')" :image-size="68" />
				</div>
			</el-col>
		</el-row>

		<!-- Row 5: 12 + 12（严格对齐网格中线 12） -->
		<el-row :gutter="12" class="dash-row">
			<el-col :lg="12" :xs="24">
				<div class="panel-card panel-card--table">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('用户记账活跃排行') }}</span>
						<span class="panel-card__meta">{{ $t('按记账笔数排序') }}</span>
					</div>
					<el-table :data="data.userRanking" size="small" stripe max-height="300">
						<el-table-column label="#" width="44" align="center">
							<template #default="{ $index }">
								<span class="rank-badge" :class="`is-${$index + 1}`">{{ $index + 1 }}</span>
							</template>
						</el-table-column>
						<el-table-column prop="userName" :label="$t('用户')" min-width="95" show-overflow-tooltip />
						<el-table-column prop="recordCount" :label="$t('笔数')" width="60" align="center" />
						<el-table-column :label="$t('本月支出')" min-width="92" align="right">
							<template #default="{ row }">
								<span class="text-down">¥{{ fmtMoney(row.monthExpense) }}</span>
							</template>
						</el-table-column>
						<el-table-column :label="$t('本月收入')" min-width="92" align="right">
							<template #default="{ row }">
								<span class="text-up">¥{{ fmtMoney(row.monthIncome) }}</span>
							</template>
						</el-table-column>
						<el-table-column :label="$t('净资产')" min-width="96" align="right">
							<template #default="{ row }">
								<span>¥{{ fmtMoney(row.netWorth) }}</span>
							</template>
						</el-table-column>
						<el-table-column prop="wishCount" :label="$t('心愿')" width="54" align="center" />
					</el-table>
				</div>
			</el-col>

			<el-col :lg="12" :xs="24">
				<div class="panel-card panel-card--table">
					<div class="panel-card__header">
						<span class="panel-card__title">{{ $t('全平台最新记账流水') }}</span>
						<el-button link type="primary" size="small" @click="go('/ledger/record/expense')">
							{{ $t('查看全部') }}
						</el-button>
					</div>
					<el-table :data="data.recentRecords" size="small" stripe max-height="300">
						<el-table-column type="index" :label="$t('序号')" width="52" align="center" />
						<el-table-column prop="userName" :label="$t('用户')" width="88" show-overflow-tooltip />
						<el-table-column :label="$t('分类 / 备注')" min-width="150" show-overflow-tooltip>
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
const { t, locale } = useI18n();
const isDark = useDark();
const trendTab = ref<'month' | 'day'>('month');

const textColor = computed(() => (isDark.value ? '#cfd3dc' : '#4b5563'));
const splitLineColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'));
const sourceStats = computed(() => props.data.recordSourceStats || []);
const dailyTrend = computed(() => props.data.dailyTrend || []);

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

function fmtCompact(v?: number | null) {
	const num = Number(v ?? 0);
	if (locale.value === 'en') {
		if (Math.abs(num) >= 1000) {
			return `${(num / 1000).toFixed(1)}k`;
		}
		return fmtMoney(num);
	}
	if (Math.abs(num) >= 10000) {
		return `${(num / 10000).toFixed(2)}万`;
	}
	return fmtMoney(num);
}

function rate(part: number, total: number) {
	if (!total) return 0;
	return Math.min(100, Math.round((part / total) * 100));
}

function formatDelta(curr: number, prev: number) {
	if (!prev) return curr > 0 ? t('较上月新增') : t('持平');
	const pct = ((curr - prev) / prev) * 100;
	return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

const expenseDeltaClass = computed(() => {
	const diff = Number(props.data.kpi.monthExpense) - Number(props.data.kpi.lastMonthExpense);
	return diff > 0 ? 'is-danger' : 'is-success';
});

const wishSavedRatio = computed(() => {
	const target = Number(props.data.kpi.wishTargetTotal || 0);
	const saved = Number(props.data.kpi.wishSavedTotal || 0);
	if (target <= 0) return 0;
	return Math.min(100, Number(((saved / target) * 100).toFixed(1)));
});

const aiAdoptRate = computed(() =>
	rate(props.data.kpi.aiAdoptedCount, props.data.kpi.aiTotalCalls)
);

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
			name: t('净结余'),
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

const categoryPieOption = computed(() => ({
	tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
	legend: {
		bottom: 0,
		type: 'scroll',
		textStyle: { color: textColor.value, fontSize: 12 }
	},
	series: [
		{
			name: t('支出分类'),
			type: 'pie',
			radius: ['42%', '68%'],
			center: ['50%', '44%'],
			itemStyle: { borderRadius: 6, borderColor: isDark.value ? '#1d1e1f' : '#fff', borderWidth: 2 },
			label: { show: false },
			data: props.data.expenseCategories.map(c => ({
				name: c.categoryName,
				value: Number(c.amount || 0),
				itemStyle: { color: c.color }
			}))
		}
	]
}));

const wishBarOption = computed(() => ({
	tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
	grid: { left: 36, right: 14, top: 14, bottom: 26 },
	xAxis: {
		type: 'category',
		data: props.data.wishStatusDistribution.map(w => t(w.label)),
		axisLabel: { color: textColor.value, fontSize: 11 },
		axisLine: { lineStyle: { color: splitLineColor.value } }
	},
	yAxis: {
		type: 'value',
		minInterval: 1,
		axisLabel: { color: textColor.value },
		splitLine: { lineStyle: { color: splitLineColor.value } }
	},
	series: [
		{
			name: t('心愿数量'),
			type: 'bar',
			barMaxWidth: 22,
			itemStyle: {
				borderRadius: [5, 5, 0, 0],
				color: (params: any) => {
					const colors = ['#4165d7', '#f59e0b', '#06b6d4', '#10b981', '#22c55e', '#94a3b8'];
					return colors[params.dataIndex % colors.length];
				}
			},
			data: props.data.wishStatusDistribution.map(w => Number(w.count || 0))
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
			name: t('录入方式'),
			type: 'pie',
			radius: ['38%', '65%'],
			center: ['50%', '43%'],
			itemStyle: { borderRadius: 5, borderColor: isDark.value ? '#1d1e1f' : '#fff', borderWidth: 2 },
			label: { show: false },
			data: sourceStats.value.map((s, idx) => ({
				name: t(s.label),
				value: Number(s.count || 0),
				itemStyle: {
					color: ['#4165d7', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'][idx % 5]
				}
			}))
		}
	]
}));

const accountBarOption = computed(() => ({
	tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
	grid: { left: 82, right: 24, top: 10, bottom: 24 },
	xAxis: {
		type: 'value',
		axisLabel: { color: textColor.value },
		splitLine: { lineStyle: { color: splitLineColor.value } }
	},
	yAxis: {
		type: 'category',
		inverse: true,
		data: props.data.accounts.map(a => a.accountName),
		axisLabel: { color: textColor.value, fontSize: 12 },
		axisLine: { lineStyle: { color: splitLineColor.value } }
	},
	series: [
		{
			name: t('当前余额'),
			type: 'bar',
			barMaxWidth: 16,
			itemStyle: {
				borderRadius: [0, 4, 4, 0],
				color: (params: any) => props.data.accounts[params.dataIndex]?.themeColor || '#4165d7'
			},
			data: props.data.accounts.map(a => Number(a.currentBalance || 0))
		}
	]
}));
</script>

<style lang="scss" scoped>
.dash-page {
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding-bottom: 12px;
}

.dash-hero {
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
		flex-wrap: wrap;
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

.dash-row {
	row-gap: 12px;
}

.kpi-card {
	padding: 14px 16px;
	border-radius: 10px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-bg-color);
	height: 100%;
	box-sizing: border-box;

	&__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
	}

	&__label {
		font-size: 13px;
		color: var(--el-text-color-secondary);
	}

	&__badge {
		font-size: 11px;
		padding: 2px 7px;
		border-radius: 999px;
		background-color: var(--el-fill-color-light);
		color: var(--el-text-color-secondary);

		&.is-primary {
			background-color: var(--el-color-primary-light-9);
			color: var(--el-color-primary);
		}
		&.is-success {
			background-color: var(--el-color-success-light-9);
			color: var(--el-color-success);
		}
		&.is-danger {
			background-color: var(--el-color-danger-light-9);
			color: var(--el-color-danger);
		}
		&.is-warning {
			background-color: var(--el-color-warning-light-9);
			color: var(--el-color-warning);
		}
		&.is-purple {
			background-color: rgba(139, 92, 246, 0.12);
			color: #8b5cf6;
		}
	}

	&__val {
		margin: 10px 0 8px;
		font-size: 24px;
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

.panel-card {
	padding: 16px 18px;
	border-radius: 10px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-bg-color);
	height: 100%;
	box-sizing: border-box;

	&--table {
		min-height: 280px;
		display: flex;
		flex-direction: column;
	}

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 12px;
	}

	&__title-group {
		display: flex;
		align-items: baseline;
		gap: 8px;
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
		height: 255px;
		width: 100%;

		&.is-sm {
			height: 215px;
		}
	}
}

.ai-ops-stack {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.ai-ops-box {
	padding: 10px 12px;
	border-radius: 8px;
	background-color: var(--el-fill-color-lighter);
	border: 1px solid var(--el-border-color-extra-light);

	&__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 13px;
		font-weight: 600;
		margin-bottom: 6px;
		color: var(--el-text-color-primary);
	}

	&__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-bottom: 5px;
	}
}

.ai-ops-foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-top: 6px;
	font-size: 12px;
	color: var(--el-text-color-secondary);

	b {
		color: var(--el-text-color-primary);
	}
}

.wish-wall {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 10px;
}

.wish-wall-item {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid var(--el-border-color-extra-light);
	background-color: var(--el-fill-color-lighter);
	cursor: pointer;
	transition: border-color 0.15s ease;

	&:hover {
		border-color: var(--el-color-primary-light-5);
	}

	&__top {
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

.rank-badge {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 20px;
	height: 20px;
	border-radius: 50%;
	font-size: 11px;
	font-weight: 600;
	background-color: var(--el-fill-color-light);
	color: var(--el-text-color-secondary);

	&.is-1 {
		background-color: #f59e0b;
		color: #fff;
	}
	&.is-2 {
		background-color: #94a3b8;
		color: #fff;
	}
	&.is-3 {
		background-color: #d97706;
		color: #fff;
	}
}

.text-up {
	color: var(--el-color-success);
}

.text-down {
	color: var(--el-color-danger);
}
</style>
