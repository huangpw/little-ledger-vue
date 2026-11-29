<template>
	<div class="route-nav">
		<el-text class="route-nav__mobile font-bold" v-if="browser.isMini">
			<cl-svg v-if="lastItem?.icon" :name="lastItem.icon" :size="16" />
			{{ t(lastItem?.meta?.label || lastItem?.name || '') }}
		</el-text>

		<template v-else>
			<el-breadcrumb :separator-icon="ArrowRightBold">
				<el-breadcrumb-item v-for="(item, index) in list" :key="index">
					<span class="route-nav__label text-[14px]">
						<cl-svg v-if="item.icon" :name="item.icon" :size="16" />
						{{ t(item.meta?.label || item.name) }}
					</span>
				</el-breadcrumb-item>
			</el-breadcrumb>
		</template>
	</div>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'route-nav'
});

import { computed } from 'vue';
import { flattenDeep, last } from 'lodash-es';
import { ArrowRightBold } from '@element-plus/icons-vue';
import { useHpwtop } from '/@/hpwtop';
import { useBase } from '/$/base';
import { useI18n } from 'vue-i18n';

const { route, browser } = useHpwtop();
const { menu } = useBase();
const { t } = useI18n();

// 数据列表
const list = computed(() => {
	function deep(item: any) {
		if (route.path === '/') {
			return false;
		}

		if (item.path == route.path) {
			return item;
		} else {
			if (item.children) {
				const ret = item.children.map(deep).find(Boolean);

				if (ret) {
					return [item, ret];
				} else {
					return false;
				}
			} else {
				return false;
			}
		}
	}

	return flattenDeep(menu.group.map(deep).filter(Boolean));
});

// 最后一个节点
const lastItem = computed(() => last(list.value));
</script>

<style lang="scss" scoped>
.route-nav {
	white-space: nowrap;
	user-select: none;
	margin-right: 10px;

	&__mobile,
	&__label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	:deep(.el-breadcrumb) {
		.el-breadcrumb__separator {
			font-size: 10px;
			margin: 0 10px;
		}

		.el-breadcrumb__inner {
			color: var(--el-text-color-regular);
		}

		.el-breadcrumb__item {
			&:last-child {
				.el-breadcrumb__inner {
					color: var(--el-text-color-primary);
				}
			}
		}
	}
}
</style>
