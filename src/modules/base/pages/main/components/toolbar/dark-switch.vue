<template>
	<button
		type="button"
		class="cl-comm__icon"
		:aria-label="$t(isDark ? '切换到浅色模式' : '切换到深色模式')"
		:title="$t(isDark ? '切换到浅色模式' : '切换到深色模式')"
		@click="toggleDark"
	>
		<cl-svg :name="isDark ? 'light' : 'dark'" />
	</button>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { useTheme } from '/#/theme';

const themeStore = useTheme();
const isDark = computed(() => themeStore.isDark);

function toggleDark(event: MouseEvent) {
	const dark = !isDark.value;
	const apply = () =>
		themeStore.setTheme({
			color: themeStore.theme.color,
			mode: dark ? 'dark' : 'light',
			dark
		});

	if ('startViewTransition' in document) {
		themeStore.changeDark(event.currentTarget as Element, dark, apply);
	} else {
		apply();
	}
}
</script>

<style lang="scss" scoped>
.cl-comm__icon {
	padding: 0;
}
</style>
