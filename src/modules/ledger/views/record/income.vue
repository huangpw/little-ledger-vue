<template>
	<ledger-record :fixed-direction="2" />
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-record-income'
});

import LedgerRecord from './record.vue';
</script>
