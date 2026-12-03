<template>
	<span
		class="ledger-icon"
		:style="{ width: `${displaySize}px`, height: `${displaySize}px`, color, backgroundColor }"
	>
		<svg v-if="tinted" class="ledger-icon__filter" aria-hidden="true">
			<defs>
				<filter
					:id="filterId"
					color-interpolation-filters="sRGB"
					x="0"
					y="0"
					width="100%"
					height="100%"
				>
					<feFlood flood-color="currentColor" />
					<feComposite in2="SourceAlpha" operator="in" />
				</filter>
			</defs>
		</svg>
		<span
			class="ledger-icon__glyph"
			:style="tinted ? { filter: `url(#${filterId})` } : undefined"
		>
			<img v-if="isImageIcon(value, type)" :src="value" alt="" />
			<cl-svg v-else-if="value && type === 'svg'" :name="value" :size="size" />
			<slot v-else>{{ value }}</slot>
		</span>
	</span>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { isImageIcon } from '../hooks/icon';

defineOptions({ name: 'ledger-icon' });
const props = withDefaults(
	defineProps<{
		value?: string;
		type?: string;
		size?: number;
		imageSize?: number;
		color?: string;
		backgroundColor?: string;
	}>(),
	{
		value: '',
		type: 'svg',
		size: 24
	}
);
const filterId = `ledger-icon-${useId()}`;
// 对图片的透明轮廓着色，无需把远程 SVG 内容注入页面，也不依赖资源端的跨域配置。
const tinted = computed(() => Boolean(props.color) || props.type === 'svg');
const displaySize = computed(() =>
	isImageIcon(props.value, props.type) ? (props.imageSize ?? props.size) : props.size
);
</script>

<style scoped>
.ledger-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	color: inherit;
}
.ledger-icon__glyph {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	height: 100%;
}
.ledger-icon img {
	width: 100%;
	height: 100%;
	object-fit: contain;
}
.ledger-icon__filter {
	position: absolute;
	width: 0;
	height: 0;
	pointer-events: none;
}
</style>
