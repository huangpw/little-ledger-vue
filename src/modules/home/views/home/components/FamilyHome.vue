<template>
	<div class="family-home">
		<!-- 无家庭账本时的引导空态 -->
		<div v-if="!data || !data.hasFamilyBook" class="family-empty-card">
			<el-empty :description="$t('你尚未创建或加入任何家庭账本')">
				<el-button type="primary" @click="go('/ledger/book')">
					{{ $t('前往账本管理（创建 / 加入家庭账本）') }}
				</el-button>
			</el-empty>
		</div>

		<template v-else-if="data.book && data.kpi">
			<!-- 顶部家庭账本概览栏 -->
			<div class="family-hero">
				<div class="family-hero__left">
					<div class="family-hero__title-row">
						<h2 class="family-hero__title">
							{{ data.book.bookName }} · {{ $t('家庭财务全景') }}
						</h2>
						<el-tag v-if="data.book.bookName" type="success" effect="light" size="small">
							{{ data.book.bookName }}
						</el-tag>
					</div>
					<div class="family-hero__sub">
						创建者 <b>{{ data.book.ownerName }}</b> · 统计月份
						<b>{{ data.statMonth }}</b> · 家庭成员
						<b>{{ data.kpi.memberCount }}</b> 人（本月活跃
						<b>{{ data.kpi.activeMemberCount }}</b> 人）· 本月记账
						<b>{{ data.kpi.monthRecordCount }}</b> 笔 · 今日
						<b>{{ data.kpi.todayRecordCount }}</b> 笔
					</div>
				</div>

				<div class="family-hero__right">
					<el-select
						v-if="data.availableBooks.length > 0"
						:model-value="data.book.ledgerId"
						style="width: 190px"
						:placeholder="$t('切换家庭账本')"
						@change="val => emit('change-book', Number(val))"
					>
						<el-option
							v-for="b in data.availableBooks"
							:key="b.ledgerId"
							:label="`${b.bookName}${b.status === 'archived' ? '（已归档）' : ''}`"
							:value="b.ledgerId"
						/>
					</el-select>

					<el-date-picker
						:model-value="month"
						type="month"
						value-format="YYYY-MM"
						:clearable="false"
						style="width: 132px"
						@update:model-value="val => emit('change-month', val)"
					/>

					<el-button :loading="loading" @click="emit('refresh')">
						<cl-svg name="refresh" class="mr-[5px]" />
						{{ $t('刷新') }}
					</el-button>

					<el-button plain @click="go('/ledger/book')">{{ $t('账本管理') }}</el-button>
				</div>
			</div>

			<!-- Web端桌面客户端下载提醒卡片 -->
			<DesktopDownloadBanner class="mb-[14px]" />

			<!-- 第一排：6 张家庭核心 KPI 卡片 -->
			<div class="kpi-grid">
				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('家庭净资产') }}</span>
						<el-tag size="small" type="info" effect="plain">
							{{ data.kpi.accountCount }} 个账户
						</el-tag>
					</div>
					<div class="kpi-card__value">
						{{ fmtMoney(data.kpi.totalNetWorth, data.book.currencyCode) }}
					</div>
					<div class="kpi-card__foot">
						<span>资产 {{ fmtMoney(data.kpi.totalAssets, data.book.currencyCode) }}</span>
						<span>负债 {{ fmtMoney(data.kpi.totalLiabilities, data.book.currencyCode) }}</span>
					</div>
				</div>

				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('本月家庭总支出') }}</span>
						<el-tag
							size="small"
							:type="expenseMom.type"
							effect="light"
						>
							{{ expenseMom.text }}
						</el-tag>
					</div>
					<div class="kpi-card__value is-expense">
						{{ fmtMoney(data.kpi.monthExpense, data.book.currencyCode) }}
					</div>
					<div class="kpi-card__foot">
						<span>上月 {{ fmtMoney(data.kpi.lastMonthExpense, data.book.currencyCode) }}</span>
						<span>人均 {{ fmtMoney(data.kpi.avgExpensePerMember, data.book.currencyCode) }}</span>
					</div>
				</div>

				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('本月家庭总收入') }}</span>
						<el-tag
							size="small"
							:type="incomeMom.type"
							effect="light"
						>
							{{ incomeMom.text }}
						</el-tag>
					</div>
					<div class="kpi-card__value is-income">
						{{ fmtMoney(data.kpi.monthIncome, data.book.currencyCode) }}
					</div>
					<div class="kpi-card__foot">
						<span>上月 {{ fmtMoney(data.kpi.lastMonthIncome, data.book.currencyCode) }}</span>
						<span>储蓄率 {{ Number(data.kpi.savingRate || 0).toFixed(1) }}%</span>
					</div>
				</div>

				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('本月家庭净结余') }}</span>
						<el-tag
							size="small"
							:type="Number(data.kpi.monthNet || 0) >= 0 ? 'success' : 'danger'"
							effect="light"
						>
							{{ Number(data.kpi.monthNet || 0) >= 0 ? '正向结余' : '收支赤字' }}
						</el-tag>
					</div>
					<div
						class="kpi-card__value"
						:class="Number(data.kpi.monthNet || 0) >= 0 ? 'is-income' : 'is-expense'"
					>
						{{ Number(data.kpi.monthNet || 0) >= 0 ? '+' : '' }}{{ fmtMoney(data.kpi.monthNet, data.book.currencyCode) }}
					</div>
					<div class="kpi-card__foot">
						<span>本月 {{ data.kpi.monthRecordCount }} 笔</span>
						<span>累计 {{ data.kpi.totalRecordCount }} 笔</span>
					</div>
				</div>

				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('家庭成员与参与度') }}</span>
						<el-tag size="small" type="primary" effect="light">
							活跃 {{ memberActivePct }}%
						</el-tag>
					</div>
					<div class="kpi-card__value">
						{{ data.kpi.memberCount }} <small>人</small>
					</div>
					<div class="kpi-card__foot">
						<span>本月记账 {{ data.kpi.activeMemberCount }} 人</span>
						<span>今日新增 {{ data.kpi.todayRecordCount }} 笔</span>
					</div>
				</div>

				<div class="kpi-card">
					<div class="kpi-card__top">
						<span class="kpi-card__label">{{ $t('家庭共同心愿') }}</span>
						<el-tag size="small" type="warning" effect="light">
							已圆梦 {{ data.kpi.wishAchievedCount }}
						</el-tag>
					</div>
					<div class="kpi-card__value">
						{{ data.kpi.wishTotalCount }} <small>个</small>
					</div>
					<div class="kpi-card__foot">
						<span>进行中 {{ data.kpi.wishInProgressCount }} 个</span>
						<span>已存 {{ wishPct }}%</span>
					</div>
				</div>
			</div>

			<!-- 第二排：家庭收支趋势（左） + 分类占比环形图（右） -->
			<el-row :gutter="14" class="mt-[14px]">
				<el-col :xs="24" :lg="16">
					<div class="panel-card">
						<div class="panel-card__head">
							<div>
								<span class="panel-card__title">{{ $t('家庭收支与结余趋势') }}</span>
								<span class="panel-card__sub">单位：{{ data.book.currencyCode }}</span>
							</div>
							<el-radio-group v-model="trendTab" size="small">
								<el-radio-button value="month">近 6 月</el-radio-button>
								<el-radio-button value="day">本月每日</el-radio-button>
							</el-radio-group>
						</div>
						<div class="chart-box chart-box--lg">
							<v-chart
								:option="trendTab === 'month' ? monthlyTrendOption : dailyTrendOption"
								autoresize
							/>
						</div>
					</div>
				</el-col>

				<el-col :xs="24" :lg="8">
					<div class="panel-card">
						<div class="panel-card__head">
							<span class="panel-card__title">
								{{ catTab === 'expense' ? $t('家庭支出分类占比') : $t('家庭收入分类占比') }}
							</span>
							<el-radio-group v-model="catTab" size="small">
								<el-radio-button value="expense">支出</el-radio-button>
								<el-radio-button value="income">收入</el-radio-button>
							</el-radio-group>
						</div>
						<div class="chart-box chart-box--lg">
							<v-chart v-if="activeCategories.length" :option="categoryPieOption" autoresize />
							<el-empty v-else :image-size="70" description="本月暂无分类数据" />
						</div>
					</div>
				</el-col>
			</el-row>

			<!-- 第三排：家庭成员收支对比柱状图（左） + 家庭成员财务贡献明细表（右） -->
			<el-row :gutter="14" class="mt-[14px]">
				<el-col :xs="24" :lg="11">
					<div class="panel-card">
						<div class="panel-card__head">
							<span class="panel-card__title">{{ $t('家庭成员本月收支对比') }}</span>
							<span class="panel-card__sub">
								共 {{ data.memberStats.length }} 位成员
							</span>
						</div>
						<div class="chart-box chart-box--md">
							<v-chart v-if="data.memberStats.length" :option="memberBarOption" autoresize />
							<el-empty v-else :image-size="64" description="暂无成员统计数据" />
						</div>
					</div>
				</el-col>

				<el-col :xs="24" :lg="13">
					<div class="panel-card">
						<div class="panel-card__head">
							<span class="panel-card__title">{{ $t('家庭成员财务贡献明细') }}</span>
							<span class="panel-card__sub">按本月支出降序</span>
						</div>
						<el-table
							:data="data.memberStats"
							size="small"
							border
							stripe
							max-height="290"
							empty-text="暂无成员数据"
						>
							<el-table-column type="index" label="序号" width="56" align="center" />
							<el-table-column label="成员" min-width="130">
								<template #default="{ row }">
									<div class="member-name-cell">
										<span class="member-avatar">
											{{ row.memberName?.slice(0, 1) || '成' }}
										</span>
										<span class="member-name-text">{{ row.memberName }}</span>
										<el-tag size="small" effect="plain" class="ml-[4px]">
											{{ roleLabel(row.role) }}
										</el-tag>
									</div>
								</template>
							</el-table-column>
							<el-table-column label="本月支出 / 占比" min-width="155" align="right">
								<template #default="{ row }">
									<div class="num-col is-expense">
										{{ fmtMoney(row.monthExpense, data.book?.currencyCode) }}
									</div>
									<el-progress
										:percentage="Number(row.expenseRatio || 0)"
										:stroke-width="5"
										:show-text="true"
										color="#ef4444"
									/>
								</template>
							</el-table-column>
							<el-table-column label="本月收入" min-width="115" align="right">
								<template #default="{ row }">
									<span class="num-col is-income">
										{{ fmtMoney(row.monthIncome, data.book?.currencyCode) }}
									</span>
								</template>
							</el-table-column>
							<el-table-column label="净贡献" min-width="115" align="right">
								<template #default="{ row }">
									<span
										class="num-col"
										:class="Number(row.monthNet || 0) >= 0 ? 'is-income' : 'is-expense'"
									>
										{{ Number(row.monthNet || 0) >= 0 ? '+' : '' }}{{ fmtMoney(row.monthNet, data.book?.currencyCode) }}
									</span>
								</template>
							</el-table-column>
							<el-table-column label="本月/累计笔数" width="105" align="center">
								<template #default="{ row }">
									<span>{{ row.monthRecordCount }} / {{ row.totalRecordCount }}</span>
								</template>
							</el-table-column>
						</el-table>
					</div>
				</el-col>
			</el-row>

			<!-- 第四排：家庭资金账户余额分布（左） + 家庭共同心愿进度墙（右） -->
			<el-row :gutter="14" class="mt-[14px]">
				<el-col :xs="24" :lg="12">
					<div class="panel-card">
						<div class="panel-card__head">
							<span class="panel-card__title">{{ $t('家庭资金账户余额分布') }}</span>
							<el-button link type="primary" size="small" @click="go('/ledger/account')">
								账户管理 →
							</el-button>
						</div>
						<div v-if="data.accounts.length" class="account-list">
							<div
								v-for="acc in data.accounts"
								:key="acc.id"
								class="account-row"
							>
								<div class="account-row__top">
									<div class="account-row__name">
										<span
											class="account-dot"
											:style="{ backgroundColor: acc.themeColor || '#006a42' }"
										/>
										<span>{{ acc.accountName }}</span>
										<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
											{{ acc.ownerName }}
										</el-tag>
									</div>
									<span
										class="account-row__bal"
										:class="{ 'is-expense': Number(acc.currentBalance) < 0 }"
									>
										{{ fmtMoney(acc.currentBalance, acc.currencyCode) }}
									</span>
								</div>
								<el-progress
									:percentage="calcAccountBarPct(acc.currentBalance)"
									:stroke-width="7"
									:show-text="false"
									:color="acc.themeColor || '#006a42'"
								/>
							</div>
						</div>
						<el-empty v-else :image-size="64" description="当前家庭账本暂无资金账户" />
					</div>
				</el-col>

				<el-col :xs="24" :lg="12">
					<div class="panel-card">
						<div class="panel-card__head">
							<span class="panel-card__title">{{ $t('家庭重点心愿进度墙') }}</span>
							<el-button link type="primary" size="small" @click="go('/ledger/wish')">
								全部心愿 →
							</el-button>
						</div>
						<div v-if="data.featuredWishes.length" class="wish-list">
							<div
								v-for="w in data.featuredWishes"
								:key="w.id"
								class="wish-row"
							>
								<div class="wish-row__top">
									<div class="wish-row__name">
										<span>{{ w.wishName }}</span>
										<el-tag v-if="w.isPinnedHome" size="small" type="warning" class="ml-[6px]">
											置顶
										</el-tag>
										<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
											{{ w.ownerName }}
										</el-tag>
									</div>
									<span class="wish-row__pct">{{ Number(w.progress || 0).toFixed(0) }}%</span>
								</div>
								<el-progress
									:percentage="Number(w.progress || 0)"
									:stroke-width="7"
									:show-text="false"
									color="#006a42"
								/>
								<div class="wish-row__foot">
									<span>已存 {{ fmtMoney(w.savedAmount, data.book.currencyCode) }}</span>
									<span>目标 {{ fmtMoney(w.targetAmount, data.book.currencyCode) }}</span>
								</div>
							</div>
						</div>
						<el-empty v-else :image-size="64" description="当前家庭账本暂无心愿目标" />
					</div>
				</el-col>
			</el-row>

			<!-- 第五排：家庭最近记账动态（含成员） -->
			<div class="panel-card mt-[14px]">
				<div class="panel-card__head">
					<span class="panel-card__title">{{ $t('家庭最近记账动态（Top 12）') }}</span>
					<el-button link type="primary" size="small" @click="go('/ledger/record/expense')">
						查看全部流水 →
					</el-button>
				</div>
				<el-table
					:data="data.recentRecords"
					size="small"
					border
					stripe
					empty-text="当前家庭账本暂无记账记录"
				>
					<el-table-column type="index" label="序号" width="56" align="center" />
					<el-table-column prop="recordTime" label="记账时间" width="150" align="center" />
					<el-table-column label="记账成员" width="120" align="center">
						<template #default="{ row }">
							<el-tag size="small" effect="plain">{{ row.userName }}</el-tag>
						</template>
					</el-table-column>
					<el-table-column label="方向" width="80" align="center">
						<template #default="{ row }">
							<el-tag size="small" :type="row.direction === 2 ? 'success' : 'danger'">
								{{ row.direction === 2 ? '收入' : '支出' }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="categoryName" label="分类" width="120" />
					<el-table-column prop="accountName" label="账户" width="135" show-overflow-tooltip />
					<el-table-column label="金额" width="135" align="right">
						<template #default="{ row }">
							<span
								class="num-col"
								:class="row.direction === 2 ? 'is-income' : 'is-expense'"
							>
								{{ row.direction === 2 ? '+' : '-' }}{{ fmtMoney(row.amount, row.currencyCode) }}
							</span>
						</template>
					</el-table-column>
					<el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip>
						<template #default="{ row }">{{ row.remark || '-' }}</template>
					</el-table-column>
				</el-table>
			</div>
		</template>
	</div>
</template>

<script lang="ts" setup>
import DesktopDownloadBanner from './DesktopDownloadBanner.vue';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDark } from '@vueuse/core';
import type { LedgerFamilyDashboardOverview } from '/$/ledger/service';

const props = defineProps<{
	data: LedgerFamilyDashboardOverview | null;
	month: string;
	loading: boolean;
}>();

const emit = defineEmits<{
	(e: 'change-month', val: string): void;
	(e: 'change-book', ledgerId: number): void;
	(e: 'refresh'): void;
}>();

const router = useRouter();
const isDark = useDark();

const trendTab = ref<'month' | 'day'>('month');
const catTab = ref<'expense' | 'income'>('expense');

const ROLE_LABELS: Record<string, string> = {
	owner: '创建者',
	admin: '管理员',
	editor: '记账成员',
	viewer: '只读成员'
};

function roleLabel(role?: string) {
	return (role && ROLE_LABELS[role]) || role || '成员';
}

function go(path: string) {
	router.push(path);
}

function fmtMoney(value?: number | null, currency = 'CNY') {
	const num = Number(value ?? 0);
	const symbol = currency === 'CNY' ? '¥' : `${currency} `;
	const abs = Math.abs(num).toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	return num < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

function calcMom(current?: number, last?: number, inverseGood = false) {
	const cur = Number(current ?? 0);
	const prev = Number(last ?? 0);
	if (prev <= 0) {
		return cur > 0
			? { text: '新增', type: 'info' as const }
			: { text: '0.0%', type: 'info' as const };
	}
	const diffPct = ((cur - prev) / prev) * 100;
	const sign = diffPct > 0 ? '+' : '';
	const isGood = inverseGood ? diffPct <= 0 : diffPct >= 0;
	return {
		text: `${sign}${diffPct.toFixed(1)}%`,
		type: (isGood ? 'success' : 'danger') as 'success' | 'danger'
	};
}

const expenseMom = computed(() =>
	calcMom(props.data?.kpi?.monthExpense, props.data?.kpi?.lastMonthExpense, true)
);

const incomeMom = computed(() =>
	calcMom(props.data?.kpi?.monthIncome, props.data?.kpi?.lastMonthIncome, false)
);

const memberActivePct = computed(() => {
	const total = props.data?.kpi?.memberCount || 0;
	const active = props.data?.kpi?.activeMemberCount || 0;
	if (!total) return 0;
	return Math.round((active / total) * 100);
});

const wishPct = computed(() => {
	const target = Number(props.data?.kpi?.wishTargetTotal || 0);
	const saved = Number(props.data?.kpi?.wishSavedTotal || 0);
	if (target <= 0) return '0.0';
	return Math.min((saved / target) * 100, 100).toFixed(1);
});

const maxAbsAccountBalance = computed(() => {
	const list = props.data?.accounts || [];
	const max = Math.max(...list.map(a => Math.abs(Number(a.currentBalance || 0))), 1);
	return max;
});

function calcAccountBarPct(bal?: number) {
	return Math.min(Math.round((Math.abs(Number(bal || 0)) / maxAbsAccountBalance.value) * 100), 100);
}

const activeCategories = computed(() =>
	catTab.value === 'expense'
		? props.data?.expenseCategories || []
		: props.data?.incomeCategories || []
);

const textColor = computed(() => (isDark.value ? '#cfd3dc' : '#4b5563'));
const splitColor = computed(() => (isDark.value ? '#303133' : '#ebeef5'));

const monthlyTrendOption = computed(() => {
	const list = props.data?.monthlyTrend || [];
	return {
		tooltip: { trigger: 'axis' },
		legend: {
			top: 0,
			right: 0,
			textStyle: { color: textColor.value }
		},
		grid: { left: 16, right: 16, top: 36, bottom: 16, containLabel: true },
		xAxis: {
			type: 'category',
			data: list.map(i => i.month),
			axisLabel: { color: textColor.value }
		},
		yAxis: {
			type: 'value',
			splitLine: { lineStyle: { color: splitColor.value } },
			axisLabel: { color: textColor.value }
		},
		series: [
			{
				name: '家庭支出',
				type: 'bar',
				barMaxWidth: 22,
				itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
				data: list.map(i => Number(i.expense || 0))
			},
			{
				name: '家庭收入',
				type: 'bar',
				barMaxWidth: 22,
				itemStyle: { color: '#006a42', borderRadius: [4, 4, 0, 0] },
				data: list.map(i => Number(i.income || 0))
			},
			{
				name: '家庭结余',
				type: 'line',
				smooth: true,
				symbolSize: 6,
				itemStyle: { color: '#4165d7' },
				data: list.map(i => Number(i.net || 0))
			}
		]
	};
});

const dailyTrendOption = computed(() => {
	const list = props.data?.dailyTrend || [];
	return {
		tooltip: { trigger: 'axis' },
		legend: {
			top: 0,
			right: 0,
			textStyle: { color: textColor.value }
		},
		grid: { left: 16, right: 16, top: 36, bottom: 16, containLabel: true },
		xAxis: {
			type: 'category',
			data: list.map(i => i.date.slice(5)),
			axisLabel: { color: textColor.value }
		},
		yAxis: {
			type: 'value',
			splitLine: { lineStyle: { color: splitColor.value } },
			axisLabel: { color: textColor.value }
		},
		series: [
			{
				name: '当日支出',
				type: 'bar',
				barMaxWidth: 12,
				itemStyle: { color: '#ef4444', borderRadius: [3, 3, 0, 0] },
				data: list.map(i => Number(i.expense || 0))
			},
			{
				name: '当日收入',
				type: 'bar',
				barMaxWidth: 12,
				itemStyle: { color: '#006a42', borderRadius: [3, 3, 0, 0] },
				data: list.map(i => Number(i.income || 0))
			}
		]
	};
});

const categoryPieOption = computed(() => {
	const list = activeCategories.value;
	return {
		tooltip: {
			trigger: 'item',
			formatter: '{b}：¥{c} ({d}%)'
		},
		legend: {
			bottom: 0,
			type: 'scroll',
			textStyle: { color: textColor.value }
		},
		series: [
			{
				type: 'pie',
				radius: ['46%', '72%'],
				center: ['50%', '44%'],
				avoidLabelOverlap: true,
				itemStyle: { borderRadius: 6, borderColor: isDark.value ? '#1d1e1f' : '#fff', borderWidth: 2 },
				label: { show: false },
				data: list.map(item => ({
					name: item.categoryName,
					value: Number(item.amount || 0),
					itemStyle: { color: item.color || undefined }
				}))
			}
		]
	};
});

const memberBarOption = computed(() => {
	const list = props.data?.memberStats || [];
	return {
		tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
		legend: {
			top: 0,
			right: 0,
			textStyle: { color: textColor.value }
		},
		grid: { left: 16, right: 16, top: 36, bottom: 16, containLabel: true },
		xAxis: {
			type: 'category',
			data: list.map(m => m.memberName),
			axisLabel: { color: textColor.value }
		},
		yAxis: {
			type: 'value',
			splitLine: { lineStyle: { color: splitColor.value } },
			axisLabel: { color: textColor.value }
		},
		series: [
			{
				name: '本月支出',
				type: 'bar',
				barMaxWidth: 24,
				itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
				data: list.map(m => Number(m.monthExpense || 0))
			},
			{
				name: '本月收入',
				type: 'bar',
				barMaxWidth: 24,
				itemStyle: { color: '#006a42', borderRadius: [4, 4, 0, 0] },
				data: list.map(m => Number(m.monthIncome || 0))
			}
		]
	};
});
</script>

<style lang="scss" scoped>
.family-home {
	padding: 0 12px 18px;
}

.family-empty-card {
	background: var(--el-bg-color);
	border: 1px solid var(--el-border-color-lighter);
	border-radius: 12px;
	padding: 48px 20px;
}

.family-hero {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	padding: 16px 20px;
	margin-bottom: 14px;
	background: var(--el-bg-color);
	border: 1px solid var(--el-border-color-lighter);
	border-radius: 12px;

	&__title-row {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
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
			font-weight: 600;
		}
	}

	&__right {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
}

.kpi-grid {
	display: grid;
	grid-template-columns: repeat(6, minmax(0, 1fr));
	gap: 12px;

	@media (max-width: 1400px) {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	@media (max-width: 768px) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.kpi-card {
	padding: 14px 16px;
	background: var(--el-bg-color);
	border: 1px solid var(--el-border-color-lighter);
	border-radius: 12px;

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

	&__value {
		margin: 10px 0 8px;
		font-size: 22px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--el-text-color-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;

		small {
			font-size: 13px;
			font-weight: 500;
			color: var(--el-text-color-secondary);
		}
	}

	&__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		gap: 6px;
	}
}

.panel-card {
	padding: 16px 18px;
	background: var(--el-bg-color);
	border: 1px solid var(--el-border-color-lighter);
	border-radius: 12px;

	&__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-bottom: 12px;
	}

	&__title {
		font-size: 15px;
		font-weight: 600;
		color: var(--el-text-color-primary);
	}

	&__sub {
		margin-left: 8px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.chart-box {
	width: 100%;

	&--lg {
		height: 300px;
	}

	&--md {
		height: 270px;
	}
}

.member-name-cell {
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.member-avatar {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 24px;
	height: 24px;
	border-radius: 50%;
	font-size: 12px;
	font-weight: 600;
	color: #006a42;
	background: #e6f0ec;
	flex-shrink: 0;
}

.member-name-text {
	font-weight: 500;
}

.num-col {
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}

.is-expense {
	color: #ef4444;
}

.is-income {
	color: #006a42;
}

.account-list,
.wish-list {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.account-row,
.wish-row {
	padding: 10px 12px;
	border-radius: 8px;
	background: var(--el-fill-color-lighter);

	&__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 6px;
		font-size: 13px;
	}

	&__name {
		display: flex;
		align-items: center;
		font-weight: 500;
		color: var(--el-text-color-primary);
	}

	&__bal,
	&__pct {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	&__foot {
		display: flex;
		justify-content: space-between;
		margin-top: 6px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
	}
}

.account-dot {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	margin-right: 6px;
	flex-shrink: 0;
}
</style>
