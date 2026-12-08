<template>
	<el-select
		v-if="showSwitcher"
		:model-value="selected"
		class="family-switcher"
		:placeholder="personalBookLabel"
		@change="change"
	>
		<el-option :label="personalBookLabel" value="personal" />
		<el-option
			v-for="book in familyBooks"
			:key="book.id"
			:label="`${book.name}${book.status === 'archived' ? '（归档）' : ''}`"
			:value="book.id"
		/>
	</el-select>
</template>
<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useFamilyStore } from './store';
import { useBase } from '/$/base';

const store = useFamilyStore();
const route = useRoute();
const router = useRouter();
const { user } = useBase();

// 超级管理员及「数据权限=全部数据」角色不显示右上角账本切换下拉框，始终加载全部数据
const showSwitcher = computed(() => {
	if (!user.token) return false;
	if (user.info?.username === 'admin') return false;
	if (store.isAllDataScope) return false;
	return true;
});

const personalBookLabel = computed(() => store.personalBook?.name || '个人账本');
const familyBooks = computed(() => store.books.filter(b => b.book_type === 'family'));

const selected = computed(() => store.currentId || 'personal');

async function change(id: string) {
	if (!(await store.requestSelect(id === 'personal' ? '' : id))) return;
	if (route.path !== '/' && route.name !== 'home') {
		await router.push('/');
	}
}

function load() {
	if (user.token) store.load().catch(error => ElMessage.error(error.message));
	else store.clear();
}

onMounted(load);
watch(() => user.token, load);
</script>
<style scoped>
.family-switcher {
	width: 120px;
	margin-left: 12px;
	margin-right: 4px;
	flex-shrink: 0;
}
.family-switcher :deep(.el-select__wrapper) {
	height: 26px;
	min-height: 26px;
	padding: 0 8px;
	border-radius: 6px;
	font-size: 12px;
	line-height: 24px;
	box-sizing: border-box;
}
@media (max-width: 768px) {
	.family-switcher {
		width: 120px;
		margin-left: 4px;
		margin-right: 0;
	}
}
</style>
