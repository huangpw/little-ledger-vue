<template>
	<ledger-record :fixed-direction="1" />
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-record-expense'
});

import LedgerRecord from './record.vue';
</script>
