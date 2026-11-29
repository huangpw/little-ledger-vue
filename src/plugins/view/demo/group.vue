<template>
	<div class="wrap">
		<dict-list />
	</div>
</template>

<script lang="ts" setup>
import { useHpwtop } from '/@/hpwtop';
import DictList from '/$/dict/views/list.vue';

const { service } = useHpwtop();
</script>

<style lang="scss" scoped>
.wrap {
	height: 600px;
	border: 1px solid var(--el-border-color);
}
</style>
