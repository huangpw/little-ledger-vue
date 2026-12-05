<template>
	<el-scrollbar>
		<div v-loading="loading" class="home-dashboard">
			<!-- 家庭账本首页（右上角选中家庭账本时自动展示） -->
			<FamilyHome
				v-if="isFamilyMode"
				:data="familyOverview"
				:month="selectedMonth"
				:loading="loading"
				@change-month="onMonthChange"
				@change-book="onFamilyBookChange"
				@refresh="loadActiveView"
			/>

			<!-- 个人账本首页（右上角选中个人账本时展示） -->
			<PersonalHome
				v-else-if="overview && overview.viewType === 'personal'"
				:data="overview"
				:month="selectedMonth"
				:loading="loading"
				@change-month="onMonthChange"
				@refresh="loadActiveView"
			/>

			<!-- 管理驾驶舱首页 -->
			<AdminHome
				v-else-if="overview"
				:data="overview"
				:month="selectedMonth"
				:loading="loading"
				@change-month="onMonthChange"
				@refresh="loadActiveView"
			/>
		</div>
	</el-scrollbar>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'home'
});

import { computed, onMounted, ref, watch } from 'vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import {
	dashboardService,
	type LedgerDashboardOverview,
	type LedgerFamilyDashboardOverview
} from '/$/ledger/service';
import { useFamilyStore } from '/$/ledger/family/store';
import AdminHome from './components/AdminHome.vue';
import PersonalHome from './components/PersonalHome.vue';
import FamilyHome from './components/FamilyHome.vue';

const familyStore = useFamilyStore();

const loading = ref(false);
const selectedMonth = ref(dayjs().format('YYYY-MM'));

const overview = ref<LedgerDashboardOverview | null>(null);
const familyOverview = ref<LedgerFamilyDashboardOverview | null>(null);

// 右上角账本选择器选中了家庭账本（currentId 非空）时自动进入家庭账本首页
const isFamilyMode = computed(() => Boolean(familyStore.currentId));

async function loadActiveView() {
	loading.value = true;
	try {
		if (isFamilyMode.value) {
			familyOverview.value = await dashboardService.familyOverview({
				ledgerId: Number(familyStore.currentId),
				month: selectedMonth.value
			});
		} else {
			overview.value = await dashboardService.overview({ month: selectedMonth.value });
		}
	} catch (error) {
		ElMessage.error((error as Error).message || '加载首页统计数据失败');
	} finally {
		loading.value = false;
	}
}

function onMonthChange(val: string) {
	if (!val) return;
	selectedMonth.value = val;
	loadActiveView();
}

function onFamilyBookChange(ledgerId: number) {
	familyStore.select(String(ledgerId));
}

// 监听右上角账本切换器变化，自动切换个人/家庭首页并重新拉取数据
watch(
	() => familyStore.currentId,
	() => {
		loadActiveView();
	}
);

onMounted(() => {
	loadActiveView();
});
</script>

<style lang="scss" scoped>
.home-dashboard {
	min-height: 360px;
	overflow-x: hidden;
}
</style>
