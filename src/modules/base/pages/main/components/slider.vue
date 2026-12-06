<template>
	<div
		class="app-slider"
		:class="{
			'is-collapse': app.isFold,
			'is-light': !themeStore.isDark && themeStore.theme.sidebarColor !== 'original'
		}"
	>
		<!-- 左上角Logo -->
		<div class="app-slider__logo" @click="toHome">
			<img src="/logo.png" alt="Logo" />
			<span v-if="!app.isFold || browser.isMini">{{ $t(app.info.name) }}</span>
		</div>

		<!-- 搜索框 -->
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

		<!-- 菜单 -->
		<div class="app-slider__container">
			<el-scrollbar>
				<b-menu :keyWord="keyWord" />
			</el-scrollbar>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { useTheme } from '/#/theme';
import { useBase } from '/$/base';
import { useBrowser } from '/@/hpwtop';

import BMenu from './bmenu';

defineOptions({
	name: 'app-slider'
});

const router = useRouter();
const { browser } = useBrowser();
const { app } = useBase();
const themeStore = useTheme();

const keyWord = ref('');

function toHome() {
	router.push('/');
}
</script>

<style lang="scss">
.app-slider {
	$slider-menu-height: 50px;
	--slider-bg-color: #2c3147;
	--slider-text-color: #e5eaf3;
	--slider-menu-hover-bg-color: rgba(0, 0, 0, 0.25);
	--slider-menu-hover-text-color: #fff;
	--slider-menu-active-bg-color: var(--el-color-primary-light-9);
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
		cursor: pointer;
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

				.el-menu-item.is-active {
					background-color: var(--el-color-primary-light-9);
					color: var(--el-color-primary);
					box-shadow: inset 3px 0 var(--el-color-primary);
				}

				.el-sub-menu.is-active > .el-sub-menu__title {
					color: var(--el-color-primary);
				}
			}

			&:not(&--popup) {
				--el-menu-base-level-padding: 23px;

				.el-menu-item,
				.el-sub-menu__title {
					height: 44px;
					color: var(--slider-text-color);

					.cl-svg {
						flex-shrink: 0;
					}

					&:hover {
						background-color: var(--slider-menu-hover-bg-color);
						color: var(--slider-menu-hover-text-color);
					}

					&.is-active {
						background-color: var(--slider-menu-active-bg-color);
						color: var(--el-color-primary);
						font-weight: 600;
						box-shadow: inset 3px 0 var(--el-color-primary);
					}
				}

				.el-sub-menu.is-active > .el-sub-menu__title {
					font-weight: 600;
					color: var(--el-color-primary);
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
