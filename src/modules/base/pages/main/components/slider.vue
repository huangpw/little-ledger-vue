<template>
	<div
		class="app-slider"
		:class="{
			'is-collapse': app.isFold,
			'is-light': !themeStore.isDark && themeStore.theme.sidebarColor !== 'original'
		}"
	>
		<div class="app-slider__logo">
			<img src="/logo.png" alt="Logo" />
			<span v-if="!app.isFold || browser.isMini">{{ app.info.name }}</span>
		</div>

		<div class="app-slider__search">
			<el-input
				v-model="keyWord"
				:placeholder="$t('搜索关键字')"
				clearable
				@focus="app.fold(false)"
			>
				<template #prefix>
					<cl-svg name="search" :size="16" />
				</template>
			</el-input>
		</div>

		<div class="app-slider__container">
			<el-scrollbar>
				<b-menu :keyWord="keyWord" />
			</el-scrollbar>
		</div>
	</div>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'app-slider'
});

import { useBase } from '/$/base';
import { useBrowser } from '/@/hpwtop';
import { useTheme } from '/#/theme';
import BMenu from './bmenu';
import { ref } from 'vue';

const { browser } = useBrowser();
const { app } = useBase();
const themeStore = useTheme();

const keyWord = ref('');
</script>

<style lang="scss">
.app-slider {
	$slider-menu-height: 50px;
	--slider-bg-color: #2c3147;
	--slider-text-color: #e5eaf3;
	--slider-menu-hover-bg-color: rgba(0, 0, 0, 0.25);
	--slider-menu-hover-text-color: #fff;
	--slider-menu-active-bg-color: var(--el-color-primary);
	--slider-badge-bg-color: rgba(255, 255, 255, 0.2);
	--slider-badge-text-color: #fff;

	&.is-light {
		--slider-bg-color: #fff;
		--slider-text-color: var(--el-text-color-primary);
		--slider-menu-hover-bg-color: var(--el-fill-color-light);
		--slider-menu-hover-text-color: var(--el-text-color-primary);
		--slider-badge-bg-color: var(--el-fill-color-dark);
		--slider-badge-text-color: var(--el-text-color-primary);
	}

	height: 100%;
	background-color: var(--slider-bg-color);
	border-right: 1px solid var(--el-border-color-extra-light);

	&__logo {
		display: flex;
		align-items: center;
		height: 66px;
		padding: 0 21px;
		user-select: none;

		img {
			height: 32px;
			width: 32px;
			padding: 3px;
			box-sizing: border-box;
			border-radius: 8px;
			background-color: #f5f7fa;
			object-fit: contain;
			flex-shrink: 0;
		}

		span {
			color: var(--slider-text-color);
			font-weight: bold;
			font-size: 20px;
			margin-left: 10px;
			white-space: nowrap;
			letter-spacing: 1px;
		}
	}

	&__search {
		margin: 0 10px 10px 10px;
		overflow: hidden;
		border-radius: 6px;

		.el-input__wrapper {
			background-color: rgba(200, 200, 200, 0.1);
			box-shadow: none;
			height: 36px;
			padding: 0 14px;

			.el-input__inner {
				color: var(--slider-text-color);
			}
		}
	}

	&__container {
		height: calc(100% - 112px);
	}

	&__menu {
		user-select: none;

		.b-menu__badge {
			display: flex;
			align-items: center;
			justify-content: center;
			height: $slider-menu-height;
			font-size: 10px;
			height: 14px;
			min-width: 14px;
			padding: 0 3px;
			border-radius: 4px;
			background-color: var(--slider-badge-bg-color);
			font-weight: bold;
			color: var(--slider-badge-text-color);
			transition: background-color 0.3s;
		}

		.el-menu {
			width: 100%;
			border-right: 0;
			background-color: transparent;

			&--popup {
				border-radius: 6px;
				padding: 5px;

				&-container {
					padding: 0;
				}

				.el-menu-item,
				.el-sub-menu__title {
					height: $slider-menu-height;
					border-radius: 6px;

					&:hover {
						background-color: var(--el-fill-color-light);
					}
				}
			}

			&:not(&--popup) {
				--el-menu-base-level-padding: 23px;

				.el-menu-item,
				.el-sub-menu__title {
					height: 44px;
					// margin: 0 10px;
					// border-radius: 6px;
					color: var(--slider-text-color);

					.cl-svg {
						flex-shrink: 0;
					}

					&.is-active,
					&:hover {
						background-color: var(--slider-menu-hover-bg-color);
						color: var(--slider-menu-hover-text-color);
					}

					&.is-active {
						background-color: transparent;
						background-image: linear-gradient(
							to right,
							transparent 10px,
							var(--slider-menu-active-bg-color) 10px,
							var(--slider-menu-active-bg-color) calc(100% - 10px),
							transparent calc(100% - 10px)
						);
						color: #fff;
						font-weight: 600;
					}
				}

				.el-sub-menu.is-active > .el-sub-menu__title {
					font-weight: 600;
					color: var(--slider-text-color);
				}
			}
		}
	}

	&.is-collapse {
		.app-slider__logo {
			justify-content: center;
			padding: 0;
		}

		.app-slider__search {
			.el-input__inner {
				opacity: 0;
			}
		}

		.app-slider__menu {
			.el-sub-menu {
				&.is-active {
					background-color: transparent;
				}
			}
		}
	}
}
</style>
