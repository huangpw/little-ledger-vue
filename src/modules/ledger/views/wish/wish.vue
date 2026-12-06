<template>
	<cl-crud ref="Crud">
		<!-- 状态页签：全部 / 想要 / 对比中 / 进行中 / 已存满 / 已圆梦 / 已取消 -->
		<div class="wish-tabs-bar">
			<el-tabs v-model="activeStatusTab" class="wish-tabs" @tab-change="onTabChange">
				<el-tab-pane name="all">
					<template #label>
						<span>{{ $t('全部') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.totalCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="1">
					<template #label>
						<span>{{ $t('想要') }}</span>
						<el-tag size="small" type="primary" effect="plain" class="ml-[6px]">
							{{ summary.wantCount ?? summary.needCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="2">
					<template #label>
						<span>{{ $t('对比中') }}</span>
						<el-tag size="small" type="warning" effect="plain" class="ml-[6px]">
							{{ summary.comparingCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="3">
					<template #label>
						<span>{{ $t('进行中') }}</span>
						<el-tag size="small" type="primary" effect="light" class="ml-[6px]">
							{{ summary.inProgressCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="4">
					<template #label>
						<span>{{ $t('已存满') }}</span>
						<el-tag size="small" type="success" effect="light" class="ml-[6px]">
							{{ summary.fullCount ?? summary.savedFullCount ?? 0 }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="5">
					<template #label>
						<span>{{ $t('已圆梦') }}</span>
						<el-tag size="small" type="success" effect="plain" class="ml-[6px]">
							{{ summary.achievedCount }}
						</el-tag>
					</template>
				</el-tab-pane>
				<el-tab-pane name="6">
					<template #label>
						<span>{{ $t('已取消') }}</span>
						<el-tag size="small" type="info" effect="plain" class="ml-[6px]">
							{{ summary.cancelledCount }}
						</el-tag>
					</template>
				</el-tab-pane>
			</el-tabs>

			<div class="wish-summary">
				<el-tag type="success" effect="light" class="mr-[6px]">
					{{ $t('已存') }} ¥{{ formatMoney(summary.totalSavedAmount) }}
				</el-tag>
				<el-tag type="primary" effect="light">
					{{ $t('目标') }} ¥{{ formatMoney(summary.totalTargetAmount) }}
				</el-tag>
			</div>
		</div>

		<cl-row>
			<cl-add-btn>
				<cl-svg name="plus" class="mr-[5px]" />
				{{ $t('新增') }}
			</cl-add-btn>
			<cl-multi-delete-btn>
				<cl-svg name="delete" class="mr-[5px]" />
				{{ $t('删除') }}
			</cl-multi-delete-btn>
			<cl-refresh-btn>
				<cl-svg name="refresh" class="mr-[5px]" />
				{{ $t('刷新') }}
			</cl-refresh-btn>

			<cl-flex1 />

			<cl-select
				:options="categoryOptions"
				prop="categoryCode"
				:width="160"
				:placeholder="$t('心愿分类')"
			/>
			<cl-select
				:options="priorityOptions"
				prop="priority"
				:width="160"
				:placeholder="$t('优先级')"
			/>
			<cl-select
				:options="planModeOptions"
				prop="planMode"
				:width="160"
				:placeholder="$t('储蓄模式')"
			/>
			<cl-search-key :placeholder="$t('搜索心愿名称、宣言')" />
		</cl-row>

		<cl-row>
			<cl-table ref="Table">
				<!-- 账本简称 -->
				<template #column-ledgerShortName="{ scope }">
					<el-tag v-if="scope.row.ledgerShortName" size="small" type="success" effect="plain">
						{{ scope.row.ledgerShortName }}
					</el-tag>
					<span v-else class="text-[var(--el-text-color-secondary)]">-</span>
				</template>

				<!-- 心愿商品（封面 + 名称 + 置顶标记 + 链接） -->
				<template #column-wishName="{ scope }">
					<div class="wish-item">
						<el-image
							v-if="scope.row.coverUrl"
							:src="scope.row.coverUrl"
							:preview-src-list="[scope.row.coverUrl]"
							preview-teleported
							hide-on-click-modal
							fit="cover"
							class="wish-item__cover"
						/>
						<div v-else class="wish-item__placeholder">
							{{ scope.row.wishName?.slice(0, 1) || '愿' }}
						</div>

						<div class="wish-item__body">
							<div class="wish-item__title">
								<span>{{ scope.row.wishName }}</span>
								<el-tag
									v-if="scope.row.wishTag"
									size="small"
									type="primary"
									effect="plain"
									class="ml-[6px]"
								>
									{{ getWishTagLabel(scope.row.wishTag) }}
								</el-tag>
								<el-tag
									v-if="scope.row.isPriority"
									size="small"
									type="danger"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('优先') }}
								</el-tag>
								<el-tag
									v-if="scope.row.isPinnedHome"
									size="small"
									type="warning"
									effect="plain"
									class="ml-[6px]"
								>
									{{ $t('置顶') }}
								</el-tag>
							</div>
							<div class="wish-item__sub">
								<a
									v-if="scope.row.productUrl"
									:href="scope.row.productUrl"
									target="_blank"
									rel="noopener noreferrer"
									class="wish-item__link"
								>
									{{ $t('商品链接') }}
								</a>
								<span v-if="scope.row.declaration" class="wish-item__decl">
									{{ scope.row.declaration }}
								</span>
							</div>
						</div>
					</div>
				</template>

				<!-- 分类 -->
				<template #column-categoryCode="{ scope }">
					<el-tag size="small" type="info" effect="plain">
						{{ getCategoryLabel(scope.row.categoryCode) }}
					</el-tag>
				</template>

				<!-- 储蓄进度 -->
				<template #column-progress="{ scope }">
					<div class="wish-progress">
						<div class="wish-progress__nums">
							<span class="wish-progress__saved">
								{{ scope.row.currencyCode || 'CNY' }}
								{{ formatMoney(scope.row.savedAmount) }}
							</span>
							<span class="wish-progress__target">
								/ {{ formatMoney(scope.row.targetAmount) }}
							</span>
						</div>
						<el-progress
							:percentage="calcProgress(scope.row.savedAmount, scope.row.targetAmount)"
							:stroke-width="6"
							:status="
								calcProgress(scope.row.savedAmount, scope.row.targetAmount) >= 100
									? 'success'
									: undefined
							"
						/>
					</div>
				</template>

				<!-- 储蓄计划 -->
				<template #column-planInfo="{ scope }">
					<div class="wish-plan">
						<el-tag size="small" effect="plain" type="primary">
							{{ getPlanModeLabel(scope.row.planMode) }}
						</el-tag>
						<div class="wish-plan__detail">
							<span
								v-if="
									scope.row.planMode === 'target_date' && scope.row.targetDate
								"
							>
								{{ scope.row.targetDate }}
							</span>
							<span v-else-if="scope.row.monthlySaveAmount != null">
								¥{{ formatMoney(scope.row.monthlySaveAmount) }}/{{ $t('月') }}
							</span>
							<span v-else>-</span>
						</div>
					</div>
				</template>

				<!-- 更新时间 -->
				<template #column-updatedAt="{ scope }">
					<span>{{ formatDateTime(scope.row.updatedAt) }}</span>
				</template>
			</cl-table>
		</cl-row>

		<cl-row>
			<cl-flex1 />
			<cl-pagination />
		</cl-row>

		<!-- 新增、编辑弹窗 -->
		<cl-upsert ref="Upsert">
			<!-- 商品链接 + 智能识别 -->
			<template #slot-productUrl="{ scope }">
				<div class="product-url-field">
					<div class="link-guide-card" :class="{ 'is-open': linkGuideExpanded }">
						<div
							class="link-guide-card__header"
							@click="linkGuideExpanded = !linkGuideExpanded"
						>
							<div class="link-guide-card__title">
								<span class="link-guide-card__dot" />
								<span>{{ $t('各大电商商品链接获取与识别说明') }}</span>
								<span class="link-guide-card__platforms">
									{{ $t('淘宝 / 天猫 / 京东 / 拼多多 / 抖音 / 小红书 / 得物 / 闲鱼 / 官网') }}
								</span>
							</div>
							<span class="link-guide-card__toggle">
								{{ linkGuideExpanded ? $t('收起') : $t('展开说明') }}
								<span class="link-guide-card__arrow">{{ linkGuideExpanded ? '▴' : '▾' }}</span>
							</span>
						</div>
						<el-collapse-transition>
							<div v-show="linkGuideExpanded" class="link-guide-card__body">
								<div class="link-guide-card__item">
									<el-tag size="small" type="warning" effect="plain">{{ $t('淘宝 / 天猫') }}</el-tag>
									<span>{{ $t('App 点右上角「分享 → 复制链接」（含完整标题口令，效果最佳）；PC 端受登录限制，建议复制「商品标题 + 价格 + 地址栏链接」一起粘贴。') }}</span>
								</div>
								<div class="link-guide-card__item">
									<el-tag size="small" type="danger" effect="plain">{{ $t('京东') }}</el-tag>
									<span>{{ $t('App 点「分享 → 复制链接」或直接粘贴 PC 端 item.jd.com 链接，附带标题或价格时识别更准确。') }}</span>
								</div>
								<div class="link-guide-card__item">
									<el-tag size="small" type="primary" effect="plain">{{ $t('拼多多 / 抖音 / 小红书 / 得物 / 闲鱼') }}</el-tag>
									<span>{{ $t('在 App 内点「分享 → 复制链接/口令」直接整段粘贴，系统自动提取链接、识别平台并同步至「平台比价」。') }}</span>
								</div>
								<div class="link-guide-card__item">
									<el-tag size="small" type="success" effect="plain">{{ $t('品牌官网') }}</el-tag>
									<span>{{ $t('Apple、华为、小米、索尼、大疆等官网直接粘贴商品详情页 URL，通常可自动抓取封面图、名称与价格。') }}</span>
								</div>
								<div class="link-guide-card__tip">
									{{ $t('小贴士：若仅粘贴裸链未能抓取主图或价格，可在链接前补充「【商品名称】¥价格」再点智能识别，或直接截图前往「AI识物添加」一键识别。') }}
								</div>
							</div>
						</el-collapse-transition>
					</div>
					<div class="product-url-field__header">
						<span class="product-url-field__label">{{ $t('商品链接') }}</span>
					</div>
					<div class="product-url-field__row">
						<el-input
							v-model="scope.productUrl"
							maxlength="500"
							clearable
							class="product-url-field__input"
							:placeholder="$t('选填，粘贴商品链接或分享口令后可点击右侧智能识别')"
						/>
						<el-button
							type="primary"
							:loading="linkRecognizing"
							:disabled="!scope.productUrl?.trim()"
							class="product-url-field__btn"
							@click="handleRecognizeLink(scope)"
						>
							<cl-svg v-if="!linkRecognizing" name="icon-light" class="mr-[5px]" />
							{{ $t('智能识别') }}
						</el-button>
					</div>
				</div>
			</template>

			<!-- 心愿封面上传 + 从壁纸库选择 -->
			<template #slot-coverUrl="{ scope }">
				<div class="cover-field">
					<cl-upload
						:model-value="scope.coverUrl || ''"
						:size="72"
						:text="$t('上传封面')"
						deletable
						@update:model-value="val => onCoverUploadChange(val, scope)"
					/>
					<el-button
						type="primary"
						plain
						size="small"
						:icon="Picture"
						@click="openWallpaperPicker(scope)"
					>
						{{ $t('从壁纸库选择') }}
					</el-button>
				</div>
			</template>

			<!-- 多平台商品链接与比价（操作工具栏 + 表格） -->
			<template #slot-links="{ scope }">
				<div v-loading="linksLoading" class="wish-links">
					<div class="wish-links__toolbar">
						<div class="wish-links__actions">
							<el-button type="primary" size="small" @click="openLinkDialog(scope)">
								<cl-svg name="plus" class="mr-[4px]" />
								{{ $t('新增') }}
							</el-button>
							<el-button
								type="danger"
								plain
								size="small"
								:disabled="selectedLinkRows.length === 0"
								@click="batchRemoveWishLinks(scope)"
							>
								{{ $t('删除') }}
							</el-button>
							<el-button
								v-if="scope.id"
								size="small"
								@click="refreshWishLinks(scope)"
							>
								{{ $t('刷新') }}
							</el-button>
						</div>
						<div class="wish-links__stats">
							<el-tag size="small" type="info" effect="plain">
								{{ $t('共') }} {{ (scope.links || []).length }} {{ $t('个渠道') }}
							</el-tag>
							<el-tag
								v-if="getBestPrice(scope.links) != null"
								size="small"
								type="success"
								effect="light"
							>
								{{ $t('当前最低价') }} ¥{{ formatMoney(getBestPrice(scope.links)) }}
							</el-tag>
						</div>
					</div>

					<el-table
						:data="scope.links || []"
						border
						stripe
						size="small"
						max-height="380"
						class="wish-link-table"
						:empty-text="$t('暂无平台比价数据，点击上方“新增”添加比价渠道')"
						@selection-change="onLinkSelectionChange"
					>
						<el-table-column type="selection" width="42" align="center" />
						<el-table-column type="index" :label="$t('序号')" width="56" align="center" />
						<el-table-column :label="$t('平台渠道')" min-width="125">
							<template #default="{ row }">
								<div class="wish-link-cell__platform">
									<el-tag size="small" effect="plain" type="primary">
										{{ getPlatformLabel(row.platformCode) }}
									</el-tag>
									<el-tag
										v-if="row.isPrimary"
										size="small"
										type="success"
										effect="dark"
									>
										{{ $t('主选') }}
									</el-tag>
								</div>
								<div v-if="row.platformName" class="wish-link-cell__sub">
									{{ row.platformName }}
								</div>
							</template>
						</el-table-column>
						<el-table-column :label="$t('商品 / 店铺 / 规格')" min-width="210">
							<template #default="{ row }">
								<div class="wish-link-cell__title">
									<a
										v-if="row.productUrl"
										:href="row.productUrl"
										target="_blank"
										rel="noopener noreferrer"
										class="wish-link-cell__link"
										:title="row.productUrl"
									>
										{{ row.productTitle || row.productUrl }}
									</a>
									<span v-else>{{ row.productTitle || '-' }}</span>
								</div>
								<div
									v-if="row.shopName || row.specDesc"
									class="wish-link-cell__sub"
								>
									<span v-if="row.shopName">{{ row.shopName }}</span>
									<span v-if="row.shopName && row.specDesc"> · </span>
									<span v-if="row.specDesc">{{ row.specDesc }}</span>
								</div>
							</template>
						</el-table-column>
						<el-table-column :label="$t('比价信息')" min-width="135" align="right">
							<template #default="{ row }">
								<div class="wish-link-cell__price-row">
									<el-tag
										v-if="isLowestLink(row, scope.links)"
										size="small"
										type="warning"
										effect="light"
									>
										{{ $t('最低') }}
									</el-tag>
									<span class="wish-link-cell__price">
										{{ row.price != null ? `¥${formatMoney(row.price)}` : '-' }}
									</span>
								</div>
								<div
									v-if="row.originalPrice != null || row.lowestPrice != null"
									class="wish-link-cell__sub"
								>
									<span v-if="row.originalPrice != null">
										{{ $t('原') }} ¥{{ formatMoney(row.originalPrice) }}
									</span>
									<span v-if="row.lowestPrice != null" class="ml-[4px]">
										{{ $t('低') }} ¥{{ formatMoney(row.lowestPrice) }}
									</span>
								</div>
							</template>
						</el-table-column>
						<el-table-column :label="$t('主选')" width="68" align="center">
							<template #default="{ row, $index }">
								<el-switch
									:model-value="Boolean(row.isPrimary)"
									size="small"
									@change="
										val =>
											onPrimaryLinkChange(scope.links, $index, Boolean(val))
									"
								/>
							</template>
						</el-table-column>
						<el-table-column :label="$t('状态')" width="76" align="center">
							<template #default="{ row }">
								<el-switch
									v-model="row.status"
									:active-value="1"
									:inactive-value="0"
									size="small"
									inline-prompt
									:active-text="$t('有效')"
									:inactive-text="$t('失效')"
								/>
							</template>
						</el-table-column>
						<el-table-column
							prop="sortOrder"
							:label="$t('排序')"
							width="60"
							align="center"
						/>
						<el-table-column :label="$t('操作')" width="108" align="center" fixed="right">
							<template #default="{ row, $index }">
								<el-button
									type="primary"
									link
									size="small"
									@click="openLinkDialog(scope, row, $index)"
								>
									{{ $t('编辑') }}
								</el-button>
								<el-button
									type="danger"
									link
									size="small"
									@click="removeWishLink(scope.links, $index)"
								>
									{{ $t('删除') }}
								</el-button>
							</template>
						</el-table-column>
					</el-table>
				</div>
			</template>
		</cl-upsert>

		<!-- 三级弹窗：平台比价新增 / 编辑表单 -->
		<el-dialog
			v-model="linkDialog.visible"
			:title="linkDialog.mode === 'add' ? $t('新增平台比价') : $t('编辑平台比价')"
			width="50%"
			append-to-body
			destroy-on-close
			:close-on-click-modal="false"
		>
			<el-form
				ref="linkFormRef"
				:model="linkDialog.form"
				:rules="linkFormRules"
				label-position="top"
				class="wish-link-dialog-form"
			>
				<el-row :gutter="14">
					<el-col :span="8">
						<el-form-item :label="$t('电商平台')" prop="platformCode">
							<el-select
								v-model="linkDialog.form.platformCode"
								filterable
								class="w-full"
								:placeholder="$t('请选择平台')"
								@change="val => onPlatformCodeChange(linkDialog.form, val)"
							>
								<el-option
									v-for="opt in shopPlatformOptions"
									:key="opt.value"
									:label="opt.label"
									:value="opt.value"
								/>
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item :label="$t('平台展示名')" prop="platformName">
							<el-input
								v-model="linkDialog.form.platformName"
								maxlength="32"
								clearable
								:placeholder="$t('如：京东自营、百亿补贴')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item :label="$t('店铺名称')" prop="shopName">
							<el-input
								v-model="linkDialog.form.shopName"
								maxlength="100"
								clearable
								:placeholder="$t('如：富士官方旗舰店')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="24">
						<el-form-item prop="productUrl">
							<template #label>
								<div class="product-url-field__header w-full">
									<span>{{ $t('商品链接') }}</span>
									<el-button
										type="primary"
										link
										size="small"
										:loading="compareLinkRecognizing"
										:disabled="!linkDialog.form.productUrl?.trim()"
										@click="handleRecognizeCompareLink"
									>
										{{ $t('智能识别') }}
									</el-button>
								</div>
							</template>
							<el-input
								v-model="linkDialog.form.productUrl"
								maxlength="1000"
								clearable
								:placeholder="$t('请输入该平台商品详情或分享口令，可点击右侧智能识别')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item :label="$t('平台商品标题')" prop="productTitle">
							<el-input
								v-model="linkDialog.form.productTitle"
								maxlength="200"
								clearable
								:placeholder="$t('选填，该平台商品标题')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item :label="$t('商品规格 / SKU')" prop="specDesc">
							<el-input
								v-model="linkDialog.form.specDesc"
								maxlength="128"
								clearable
								:placeholder="$t('如：银色 单机 官方标配')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item :label="$t('当前到手价')" prop="price">
							<el-input-number
								v-model="linkDialog.form.price"
								:min="0"
								:precision="2"
								:step="50"
								controls-position="right"
								class="w-full"
								:placeholder="$t('当前到手价')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item :label="$t('原价 / 划线价')" prop="originalPrice">
							<el-input-number
								v-model="linkDialog.form.originalPrice"
								:min="0"
								:precision="2"
								:step="50"
								controls-position="right"
								class="w-full"
								:placeholder="$t('选填')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item :label="$t('历史最低价')" prop="lowestPrice">
							<el-input-number
								v-model="linkDialog.form.lowestPrice"
								:min="0"
								:precision="2"
								:step="50"
								controls-position="right"
								class="w-full"
								:placeholder="$t('选填')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="6">
						<el-form-item :label="$t('币种')" prop="currencyCode">
							<el-select
								v-model="linkDialog.form.currencyCode"
								filterable
								allow-create
								default-first-option
								class="w-full"
							>
								<el-option
									v-for="opt in currencyOptions"
									:key="opt.value"
									:label="opt.label"
									:value="opt.value"
								/>
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="6">
						<el-form-item :label="$t('排序号')" prop="sortOrder">
							<el-input-number
								v-model="linkDialog.form.sortOrder"
								:min="0"
								:max="999999"
								controls-position="right"
								class="w-full"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="6">
						<el-form-item :label="$t('设为主选渠道')" prop="isPrimary">
							<el-switch v-model="linkDialog.form.isPrimary" />
						</el-form-item>
					</el-col>
					<el-col :span="6">
						<el-form-item :label="$t('链接状态')" prop="status">
							<el-switch
								v-model="linkDialog.form.status"
								:active-value="1"
								:inactive-value="0"
								inline-prompt
								:active-text="$t('有效')"
								:inactive-text="$t('失效')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item :label="$t('分享口令')" prop="shareText">
							<el-input
								v-model="linkDialog.form.shareText"
								maxlength="500"
								clearable
								:placeholder="$t('选填，如淘口令 / 抖音口令')"
							/>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item :label="$t('比价备注')" prop="remark">
							<el-input
								v-model="linkDialog.form.remark"
								maxlength="255"
								clearable
								:placeholder="$t('如：支持12期免息、618满减后更便宜')"
							/>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<template #footer>
				<el-button @click="linkDialog.visible = false">{{ $t('取消') }}</el-button>
				<el-button type="primary" @click="submitLinkDialog">{{ $t('确定') }}</el-button>
			</template>
		</el-dialog>

		<!-- 壁纸库选择弹窗（文件管理 wallpaper 编码下级所有分类） -->
		<WallpaperLibraryPicker
			v-model="wallpaperPickerOpen"
			:current-url="wallpaperTargetScope?.coverUrl"
			@select="onWallpaperSelected"
		/>
	</cl-crud>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'ledger-wish'
});

import { onMounted, reactive, ref } from 'vue';
import { useCrud, useTable, useUpsert } from '@cool-vue/crud';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Picture } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import WallpaperLibraryPicker from '../../components/wallpaper-library-picker.vue';
import { useI18n } from 'vue-i18n';
import { Plugins } from '/#/crud';
import {
	LEDGER_DICT_KEYS,
	LEDGER_TAG_TYPE_MAPS,
	refreshLedgerDict,
	useLedgerDictOptions
} from '../../hooks/dict';
import {
	wishLinkService,
	wishService,
	type LedgerWishItem,
	type LedgerWishLinkItem,
	type LedgerWishSummary
} from '../../service';

const { t } = useI18n();

const activeStatusTab = ref<string>('all');
const linksLoading = ref(false);
const linkRecognizing = ref(false);
const linkGuideExpanded = ref(false);
const compareLinkRecognizing = ref(false);
const selectedLinkRows = ref<LedgerWishLinkItem[]>([]);
const linkFormRef = ref<FormInstance>();

const linkDialog = reactive<{
	visible: boolean;
	mode: 'add' | 'update';
	editIndex: number;
	targetScope: LedgerWishItem | null;
	form: LedgerWishLinkItem;
}>({
	visible: false,
	mode: 'add',
	editIndex: -1,
	targetScope: null,
	form: {}
});

const linkFormRules: FormRules = {
	platformCode: [{ required: true, message: t('请选择电商平台'), trigger: 'change' }],
	productUrl: [{ required: true, message: t('请输入商品链接'), trigger: 'blur' }]
};
const summary = ref<LedgerWishSummary>({
	totalCount: 0,
	needCount: 0,
	comparingCount: 0,
	inProgressCount: 0,
	fullCount: 0,
	achievedCount: 0,
	cancelledCount: 0,
	totalTargetAmount: 0,
	totalSavedAmount: 0
});

const categoryOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishCategory);
const wishTagOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishTag);
const shopPlatformOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.shopPlatform);
const statusOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishStatus, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishStatus
});
const priorityOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishPriorityLevel, {
	numeric: true,
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishPriorityLevel
});
const sourceTypeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishSourceType, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishSourceType
});
const planModeOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.wishPlanMode, {
	tagTypeMap: LEDGER_TAG_TYPE_MAPS.wishPlanMode
});
const currencyOptions = useLedgerDictOptions(LEDGER_DICT_KEYS.currencyCode);

async function loadDictOptions() {
	await refreshLedgerDict([
		LEDGER_DICT_KEYS.wishCategory,
		LEDGER_DICT_KEYS.wishTag,
		LEDGER_DICT_KEYS.shopPlatform,
		LEDGER_DICT_KEYS.wishStatus,
		LEDGER_DICT_KEYS.wishPriorityLevel,
		LEDGER_DICT_KEYS.wishSourceType,
		LEDGER_DICT_KEYS.wishPlanMode,
		LEDGER_DICT_KEYS.currencyCode
	]);
}

function getPlatformLabel(code?: string) {
	if (!code) return t('其他');
	const found = shopPlatformOptions.value.find(item => item.value === code);
	if (found) return found.label;
	const fallback: Record<string, string> = {
		taobao: '淘宝',
		tmall: '天猫',
		jd: '京东',
		pdd: '拼多多',
		douyin: '抖音',
		xhs: '小红书',
		dewu: '得物',
		xianyu: '闲鱼',
		official: '官网',
		other: '其他'
	};
	return fallback[code] || code;
}

const PLATFORM_HOST_RULES: Array<{ code: string; keywords: string[] }> = [
	{ code: 'tmall', keywords: ['tmall.'] },
	{ code: 'taobao', keywords: ['taobao.', 'tb.cn'] },
	{ code: 'jd', keywords: ['jd.', '3.cn'] },
	{ code: 'pdd', keywords: ['pinduoduo.', 'yangkeduo.'] },
	{ code: 'douyin', keywords: ['douyin.'] },
	{ code: 'xhs', keywords: ['xiaohongshu.', 'xhslink.'] },
	{ code: 'dewu', keywords: ['dewu.', 'poizon.'] },
	{ code: 'xianyu', keywords: ['goofish.', '2.taobao.'] }
];

function detectPlatformFromText(text: string) {
	const lower = text.toLowerCase();
	const matched = PLATFORM_HOST_RULES.find(rule =>
		rule.keywords.some(keyword => lower.includes(keyword))
	);
	return matched ? matched.code : 'other';
}

function buildCategoryOptionHints(): string[] {
	return categoryOptions.value
		.filter(opt => opt.value && opt.label)
		.map(opt => `${opt.value}=${opt.label}`);
}

function buildWishTagOptionHints(): string[] {
	return wishTagOptions.value
		.filter(opt => opt.value && opt.label)
		.map(opt => `${opt.value}=${opt.label}`);
}

async function handleRecognizeLink(scope: LedgerWishItem) {
	const raw = scope.productUrl?.trim();
	if (!raw) {
		ElMessage.warning(t('请先输入商品链接或分享口令'));
		return;
	}
	linkRecognizing.value = true;
	try {
		const res = await wishService.parseLink({
			rawText: raw,
			categoryOptions: buildCategoryOptionHints(),
			wishTagOptions: buildWishTagOptionHints(),
			saveCoverToCos: true
		});
		const isAdding = Upsert.value?.mode === 'add';
		const cleanUrl = res.productUrl?.trim() || raw;
		const platformCode = res.platformCode || detectPlatformFromText(raw);
		const platformLabel = res.platformName || getPlatformLabel(platformCode);

		scope.productUrl = cleanUrl;
		scope.sourceType = 'link_parse';
		if (res.wishName && (isAdding || !scope.wishName?.trim())) {
			scope.wishName = res.wishName.slice(0, 64);
		}
		if (res.coverUrl && (isAdding || !scope.coverUrl?.trim())) {
			scope.coverUrl = res.coverUrl;
		}
		if (
			res.targetAmount != null &&
			Number(res.targetAmount) > 0 &&
			(isAdding || !scope.targetAmount || scope.targetAmount <= 0)
		) {
			scope.targetAmount = Number(res.targetAmount);
		}
		if (res.currencyCode && (isAdding || !scope.currencyCode)) {
			scope.currencyCode = res.currencyCode;
		}
		if (
			res.categoryCode &&
			categoryOptions.value.some(opt => opt.value === res.categoryCode) &&
			(isAdding || !scope.categoryCode)
		) {
			scope.categoryCode = res.categoryCode;
		}
		if (
			res.wishTag &&
			wishTagOptions.value.some(opt => opt.value === res.wishTag) &&
			(isAdding || !scope.wishTag)
		) {
			scope.wishTag = res.wishTag;
		}
		if (
			res.priority &&
			[1, 2, 3].includes(Number(res.priority)) &&
			(isAdding || !scope.priority)
		) {
			scope.priority = Number(res.priority) as 1 | 2 | 3;
		}
		if (res.declaration && (isAdding || !scope.declaration?.trim())) {
			scope.declaration = res.declaration.slice(0, 300);
		}

		if (!Array.isArray(scope.links)) {
			scope.links = [];
		}
		const existing = scope.links.find(item => item.productUrl?.trim() === cleanUrl);
		if (existing) {
			if (!existing.productTitle && (res.productTitle || res.wishName)) {
				existing.productTitle = res.productTitle || res.wishName || '';
			}
			if (!existing.shopName && res.shopName) {
				existing.shopName = res.shopName;
			}
			if (!existing.specDesc && res.specDesc) {
				existing.specDesc = res.specDesc;
			}
			if (existing.price == null && res.targetAmount != null) {
				existing.price = Number(res.targetAmount);
			}
			if (existing.originalPrice == null && res.originalPrice != null) {
				existing.originalPrice = Number(res.originalPrice);
			}
		} else if (cleanUrl.startsWith('http')) {
			scope.links.push({
				platformCode,
				platformName: platformLabel,
				productUrl: cleanUrl,
				shareText: res.shareText || '',
				productTitle: res.productTitle || res.wishName || scope.wishName?.trim() || '',
				shopName: res.shopName || '',
				specDesc: res.specDesc || '',
				currencyCode: res.currencyCode || scope.currencyCode || 'CNY',
				price: res.targetAmount != null ? Number(res.targetAmount) : null,
				originalPrice: res.originalPrice != null ? Number(res.originalPrice) : null,
				lowestPrice: null,
				isPrimary: scope.links.length === 0,
				sortOrder: (scope.links.length + 1) * 10,
				status: 1,
				remark: ''
			});
		}

		ElMessage.success(
			res.parseMessage || `${t('已识别平台')}：${platformLabel}`
		);
	} catch (error) {
		ElMessage.error((error as Error).message || t('商品链接识别失败，请检查链接后重试'));
	} finally {
		linkRecognizing.value = false;
	}
}

async function handleRecognizeCompareLink() {
	const raw = linkDialog.form.productUrl?.trim();
	if (!raw) {
		ElMessage.warning(t('请先输入商品链接或分享口令'));
		return;
	}
	compareLinkRecognizing.value = true;
	try {
		const res = await wishService.parseLink({
			rawText: raw,
			categoryOptions: buildCategoryOptionHints(),
			saveCoverToCos: false
		});
		const platformCode = res.platformCode || detectPlatformFromText(raw);
		linkDialog.form.platformCode = platformCode;
		linkDialog.form.platformName = res.platformName || getPlatformLabel(platformCode);
		linkDialog.form.productUrl = res.productUrl || raw;
		if (res.shareText) {
			linkDialog.form.shareText = res.shareText;
		}
		if (res.productTitle || res.wishName) {
			linkDialog.form.productTitle = res.productTitle || res.wishName || '';
		}
		if (res.shopName) {
			linkDialog.form.shopName = res.shopName;
		}
		if (res.specDesc) {
			linkDialog.form.specDesc = res.specDesc;
		}
		if (res.currencyCode) {
			linkDialog.form.currencyCode = res.currencyCode;
		}
		if (res.targetAmount != null) {
			linkDialog.form.price = Number(res.targetAmount);
		}
		if (res.originalPrice != null) {
			linkDialog.form.originalPrice = Number(res.originalPrice);
		}
		ElMessage.success(
			res.parseMessage || `${t('已识别平台')}：${linkDialog.form.platformName}`
		);
	} catch (error) {
		ElMessage.error((error as Error).message || t('商品链接识别失败'));
	} finally {
		compareLinkRecognizing.value = false;
	}
}

function onLinkSelectionChange(rows: LedgerWishLinkItem[]) {
	selectedLinkRows.value = rows;
}

async function openLinkDialog(scope: LedgerWishItem, row?: LedgerWishLinkItem, idx = -1) {
	if (!Array.isArray(scope.links)) {
		scope.links = [];
	}
	await refreshLedgerDict([LEDGER_DICT_KEYS.shopPlatform, LEDGER_DICT_KEYS.currencyCode]);
	linkDialog.targetScope = scope;
	if (row && idx >= 0) {
		linkDialog.mode = 'update';
		linkDialog.editIndex = idx;
		linkDialog.form = {
			...row,
			platformCode: row.platformCode || shopPlatformOptions.value[0]?.value || '',
			platformName:
				row.platformName || (row.platformCode ? getPlatformLabel(row.platformCode) : ''),
			currencyCode: row.currencyCode || scope.currencyCode || 'CNY',
			isPrimary: Boolean(row.isPrimary),
			sortOrder: row.sortOrder ?? (idx + 1) * 10,
			status: row.status === 0 ? 0 : 1
		};
	} else {
		const firstOpt = shopPlatformOptions.value[0];
		linkDialog.mode = 'add';
		linkDialog.editIndex = -1;
		linkDialog.form = {
			platformCode: firstOpt?.value || '',
			platformName: firstOpt?.label || '',
			productUrl: '',
			shareText: '',
			productTitle: '',
			shopName: '',
			specDesc: '',
			currencyCode: scope.currencyCode || 'CNY',
			price: null,
			originalPrice: null,
			lowestPrice: null,
			isPrimary: scope.links.length === 0,
			sortOrder: (scope.links.length + 1) * 10,
			status: 1,
			remark: ''
		};
	}
	linkDialog.visible = true;
}

async function submitLinkDialog() {
	const valid = await linkFormRef.value?.validate().catch(() => false);
	if (!valid || !linkDialog.targetScope) return;

	if (!Array.isArray(linkDialog.targetScope.links)) {
		linkDialog.targetScope.links = [];
	}
	const list = linkDialog.targetScope.links;
	const nextItem: LedgerWishLinkItem = {
		...linkDialog.form,
		platformCode: linkDialog.form.platformCode || 'other',
		platformName:
			linkDialog.form.platformName?.trim() || getPlatformLabel(linkDialog.form.platformCode),
		productUrl: linkDialog.form.productUrl?.trim() || '',
		shareText: linkDialog.form.shareText?.trim() || '',
		productTitle: linkDialog.form.productTitle?.trim() || '',
		shopName: linkDialog.form.shopName?.trim() || '',
		specDesc: linkDialog.form.specDesc?.trim() || '',
		currencyCode: (linkDialog.form.currencyCode || 'CNY').trim().toUpperCase(),
		isPrimary: Boolean(linkDialog.form.isPrimary),
		sortOrder: linkDialog.form.sortOrder ?? 0,
		status: linkDialog.form.status === 0 ? 0 : 1,
		remark: linkDialog.form.remark?.trim() || ''
	};

	if (nextItem.isPrimary) {
		list.forEach(item => {
			item.isPrimary = false;
		});
	}

	if (linkDialog.mode === 'update' && linkDialog.editIndex >= 0) {
		list.splice(linkDialog.editIndex, 1, nextItem);
	} else {
		list.push(nextItem);
	}

	linkDialog.visible = false;
}

async function refreshWishLinks(scope: LedgerWishItem) {
	if (!scope.id) return;
	linksLoading.value = true;
	try {
		const list = await wishLinkService.list({ wishId: scope.id });
		scope.links = Array.isArray(list) ? list : [];
		selectedLinkRows.value = [];
	} finally {
		linksLoading.value = false;
	}
}

function removeWishLink(links: LedgerWishLinkItem[] | undefined, idx: number) {
	if (!Array.isArray(links)) return;
	links.splice(idx, 1);
}

async function batchRemoveWishLinks(scope: LedgerWishItem) {
	if (!Array.isArray(scope.links) || !selectedLinkRows.value.length) return;
	try {
		await ElMessageBox.confirm(
			`${t('确认删除选中的')} ${selectedLinkRows.value.length} ${t('条平台比价记录吗？')}`,
			t('提示'),
			{ type: 'warning' }
		);
		const selectedSet = new Set(selectedLinkRows.value);
		scope.links = scope.links.filter(item => !selectedSet.has(item));
		selectedLinkRows.value = [];
	} catch {
		// user cancelled
	}
}

function onPrimaryLinkChange(
	links: LedgerWishLinkItem[] | undefined,
	idx: number,
	checked: boolean
) {
	if (!Array.isArray(links)) return;
	links.forEach((item, i) => {
		item.isPrimary = checked ? i === idx : false;
	});
}

function onPlatformCodeChange(item: LedgerWishLinkItem, code: string) {
	if (!code) {
		item.platformName = '';
		return;
	}
	item.platformName = getPlatformLabel(code);
}

function getBestPrice(links?: LedgerWishLinkItem[]) {
	if (!Array.isArray(links) || !links.length) return null;
	const validPrices = links
		.filter(item => item.status !== 0 && item.price != null && !Number.isNaN(Number(item.price)))
		.map(item => Number(item.price));
	return validPrices.length ? Math.min(...validPrices) : null;
}

function isLowestLink(item: LedgerWishLinkItem, links?: LedgerWishLinkItem[]) {
	const best = getBestPrice(links);
	return best != null && item.status !== 0 && item.price != null && Number(item.price) === best;
}

function getWishTagLabel(code?: string) {
	if (!code) return '';
	const found = wishTagOptions.value.find(item => item.value === code);
	return found ? found.label : code;
}

function getCategoryLabel(code?: string) {
	if (!code) return '-';
	const found = categoryOptions.value.find(item => item.value === code);
	if (found) return found.label;
	const legacyMap: Record<string, string> = {
		digital: '数码3C',
		life: '品质生活',
		home: '居家改善',
		travel: '户外旅行',
		study: '知识资产',
		desk: '桌面好物'
	};
	return legacyMap[code] || code;
}

function getPlanModeLabel(mode?: string) {
	const found = planModeOptions.value.find(item => item.value === mode);
	if (found) return found.label;
	return mode === 'target_date' ? t('目标日期') : t('按月定存');
}

function formatMoney(value?: number | null) {
	const num = Number(value ?? 0);
	if (Number.isNaN(num)) return '0.00';
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}

function calcProgress(saved?: number | null, target?: number | null) {
	const s = Number(saved ?? 0);
	const tgt = Number(target ?? 0);
	if (!tgt || tgt <= 0) return 0;
	return Math.min(100, Math.max(0, Math.round((s / tgt) * 100)));
}

function formatDateTime(value?: string | null) {
	if (!value) return '-';
	const d = dayjs(value);
	return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value;
}

const wallpaperPickerOpen = ref(false);
const wallpaperTargetScope = ref<LedgerWishItem | null>(null);

function openWallpaperPicker(scope: LedgerWishItem) {
	wallpaperTargetScope.value = scope;
	wallpaperPickerOpen.value = true;
}

function onWallpaperSelected(url: string) {
	if (wallpaperTargetScope.value) {
		wallpaperTargetScope.value.coverUrl = url;
	}
}

function onCoverUploadChange(value: string | string[], scope: LedgerWishItem) {
	scope.coverUrl = Array.isArray(value) ? value[0] || '' : value || '';
}

function currentTabStatus(): number | undefined {
	return activeStatusTab.value === 'all' ? undefined : Number(activeStatusTab.value);
}

function onTabChange() {
	Crud.value?.refresh({
		page: 1,
		status: currentTabStatus()
	});
}

// cl-crud
const Crud = useCrud(
	{
		service: wishService,
		dict: {
			label: {
				add: t('新增心愿'),
				update: t('编辑心愿')
			}
		},
		onRefresh(params, { next }) {
			const merged = {
				...params,
				status: currentTabStatus()
			};
			wishService.summary(merged).then(res => {
				if (res) summary.value = res;
			});
			return next(merged);
		}
	},
	app => {
		app.refresh();
	}
);

// cl-table
const Table = useTable({
	columns: [
		{
			type: 'selection',
			width: 55,
			fixed: 'left'
		},
		{
			type: 'index',
			label: t('序号'),
			width: 60,
			align: 'center',
			fixed: 'left'
		},
		{
			prop: 'wishName',
			label: t('心愿商品'),
			align: 'left',
			minWidth: 250,
			fixed: 'left'
		},
		{
			prop: 'ledgerShortName',
			label: t('账本简称'),
			minWidth: 100,
			showOverflowTooltip: true
		},
		{
			prop: 'categoryCode',
			label: t('分类'),
			width: 105
		},
		{
			prop: 'priority',
			label: t('优先级'),
			width: 100,
			dict: priorityOptions,
			sortable: 'custom'
		},
		{
			prop: 'progress',
			label: t('储蓄进度'),
			minWidth: 195
		},
		{
			prop: 'planInfo',
			label: t('储蓄计划'),
			minWidth: 135
		},
		{
			prop: 'status',
			label: t('状态'),
			width: 95,
			dict: statusOptions,
			sortable: 'custom'
		},
		{
			prop: 'isPinnedHome',
			label: t('首页置顶'),
			width: 95,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'autoTransferSurplus',
			label: t('结余自动转入'),
			width: 115,
			component: {
				name: 'cl-switch'
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序'),
			width: 80,
			sortable: 'custom'
		},
		{
			prop: 'userId',
			label: t('用户ID'),
			width: 85
		},
		{
			prop: 'updatedAt',
			label: t('更新时间'),
			minWidth: 150,
			sortable: 'custom'
		},
		{
			type: 'op',
			width: 160
		}
	]
});

// cl-upsert
const Upsert = useUpsert({
	dialog: {
		width: '50%',
		draggable: true
	},
	props: {
		labelWidth: '115px'
	},
	items: [
		{
			type: 'tabs',
			props: {
				justify: 'left',
				labels: [
					{ label: t('基本信息'), value: 'base' },
					{ label: t('平台比价'), value: 'links' }
				]
			}
		},
		{
			prop: 'productUrl',
			group: 'base',
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-productUrl'
			}
		},
		{
			prop: 'coverUrl',
			label: t('心愿封面'),
			group: 'base',
			span: 12,
			component: {
				name: 'slot-coverUrl'
			}
		},
		{
			prop: 'wishName',
			label: t('心愿名称'),
			group: 'base',
			span: 12,
			required: true,
			component: {
				name: 'el-input',
				props: {
					maxlength: 64,
					showWordLimit: true,
					placeholder: t('如：富士微单相机 X100V')
				}
			}
		},
		{
			prop: 'wishTag',
			label: t('心愿标签'),
			group: 'base',
			value: '',
			span: 12,
			component: {
				name: 'el-select',
				options: wishTagOptions,
				props: {
					filterable: true,
					clearable: true,
					placeholder: t('请选择心愿标签'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'status',
			label: t('心愿状态'),
			group: 'base',
			value: 1,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				options: statusOptions,
				props: {
					placeholder: t('请选择心愿状态'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'categoryCode',
			label: t('心愿分类'),
			group: 'base',
			value: 'digital_3c',
			span: 12,
			component: {
				name: 'el-select',
				options: categoryOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true,
					placeholder: t('请选择心愿分类')
				}
			}
		},
		{
			prop: 'priority',
			label: t('优先级'),
			group: 'base',
			value: 2,
			span: 12,
			required: true,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: priorityOptions
			}
		},
		{
			prop: 'targetAmount',
			label: t('目标总金额'),
			group: 'base',
			span: 12,
			required: true,
			component: {
				name: 'el-input-number',
				props: {
					min: 0.01,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('请输入目标总金额'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'currencyCode',
			label: t('币种'),
			group: 'base',
			value: 'CNY',
			span: 12,
			component: {
				name: 'el-select',
				options: currencyOptions,
				props: {
					filterable: true,
					allowCreate: true,
					defaultFirstOption: true
				}
			}
		},
		{
			prop: 'initialAmount',
			label: t('初始启动资金'),
			group: 'base',
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'savedAmount',
			label: t('当前已存金额'),
			group: 'base',
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'planMode',
			label: t('储蓄测算模式'),
			group: 'base',
			value: 'monthly',
			span: 12,
			component: {
				name: 'el-select',
				props: {
					multiple: false,
					class: 'w-full'
				},
				options: planModeOptions
			}
		},
		{
			prop: 'monthlySaveAmount',
			label: t('每月计划存入'),
			group: 'base',
			span: 12,
			hidden: ({ scope }) => scope.planMode === 'target_date',
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					precision: 2,
					step: 100,
					'controls-position': 'right',
					placeholder: t('选填，如 1650.00'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'targetDate',
			label: t('目标达成日期'),
			group: 'base',
			span: 12,
			hidden: ({ scope }) => scope.planMode !== 'target_date',
			component: {
				name: 'el-date-picker',
				props: {
					type: 'date',
					valueFormat: 'YYYY-MM-DD',
					placeholder: t('请选择目标达成日期'),
					class: 'w-full'
				}
			}
		},
		{
			prop: 'sourceType',
			label: t('添加来源'),
			group: 'base',
			value: 'manual',
			span: 12,
			component: {
				name: 'el-select',
				options: sourceTypeOptions
			}
		},
		{
			prop: 'sortOrder',
			label: t('排序号'),
			group: 'base',
			value: 0,
			span: 12,
			component: {
				name: 'el-input-number',
				props: {
					min: 0,
					max: 999999,
					'controls-position': 'right',
					class: 'w-full'
				}
			}
		},
		{
			prop: 'isPriority',
			label: t('优先心愿'),
			group: 'base',
			value: false,
			span: 8,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'isPinnedHome',
			label: t('首页看板置顶'),
			group: 'base',
			value: false,
			span: 8,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'autoTransferSurplus',
			label: t('结余自动转入'),
			group: 'base',
			value: false,
			span: 8,
			flex: false,
			component: {
				name: 'el-switch'
			}
		},
		{
			prop: 'declaration',
			label: t('心愿达成宣言'),
			group: 'base',
			span: 24,
			component: {
				name: 'el-input',
				props: {
					type: 'textarea',
					rows: 3,
					maxlength: 300,
					showWordLimit: true,
					placeholder: t('写下你的心愿宣言或备忘录')
				}
			}
		},
		{
			prop: 'links',
			group: 'links',
			value: [],
			span: 24,
			props: {
				labelWidth: '0'
			},
			component: {
				name: 'slot-links'
			}
		}
	],

	async onOpen() {
		await loadDictOptions();
		selectedLinkRows.value = [];
		const form = Upsert.value?.form;
		if (Upsert.value?.mode === 'add' && form) {
			const tabStatus = currentTabStatus();
			form.status = tabStatus ?? 1;
			form.isPriority = false;
			form.links = [];
		}
	},

	async onInfo(data, { done }) {
		if (!data?.id) {
			done(data);
			return;
		}
		linksLoading.value = true;
		try {
			const res = await wishService.infoWithLinks({ id: data.id });
			done({
				...res,
				links: Array.isArray(res?.links) ? res.links : []
			});
		} catch (error) {
			ElMessage.error((error as Error).message || t('加载心愿详情失败'));
			done({
				...data,
				links: []
			});
		} finally {
			linksLoading.value = false;
		}
	},

	onOpened(data) {
		if (!Array.isArray(data.links)) {
			data.links = [];
		}
	},

	async onSubmit(data, { close, done }) {
		const rawLinks: LedgerWishLinkItem[] = Array.isArray(data.links) ? data.links : [];
		const normalizedLinks: LedgerWishLinkItem[] = [];

		for (let i = 0; i < rawLinks.length; i++) {
			const item = rawLinks[i];
			if (!item) continue;
			const hasContent = Boolean(
				item.productUrl?.trim() ||
					item.platformName?.trim() ||
					item.productTitle?.trim() ||
					item.shopName?.trim() ||
					item.price != null
			);
			if (!hasContent) continue;

			if (!item.productUrl?.trim()) {
				ElMessage.warning(t('平台比价第') + ` ${i + 1} ` + t('条缺少商品链接'));
				done();
				return;
			}

			normalizedLinks.push({
				id: item.id,
				platformCode: item.platformCode || 'other',
				platformName: item.platformName?.trim() ?? '',
				productUrl: item.productUrl.trim(),
				shareText: item.shareText?.trim() ?? '',
				productTitle: item.productTitle?.trim() ?? '',
				shopName: item.shopName?.trim() ?? '',
				specDesc: item.specDesc?.trim() ?? '',
				currencyCode: (item.currencyCode || data.currencyCode || 'CNY')
					.trim()
					.toUpperCase(),
				price: item.price ?? null,
				originalPrice: item.originalPrice ?? null,
				lowestPrice: item.lowestPrice ?? null,
				isPrimary: Boolean(item.isPrimary),
				sortOrder: item.sortOrder ?? (i + 1) * 10,
				status: item.status === 0 ? 0 : 1,
				remark: item.remark?.trim() ?? ''
			});
		}

		const payload: LedgerWishItem = {
			ledgerId: data.ledgerId ?? 0,
			wishName: data.wishName?.trim(),
			productUrl: data.productUrl?.trim() ?? '',
			coverUrl: data.coverUrl?.trim() ?? '',
			sourceType: data.sourceType || 'manual',
			categoryCode: data.categoryCode || 'digital_3c',
			wishTag: data.wishTag?.trim() ?? '',
			priority: data.priority ?? 2,
			currencyCode: (data.currencyCode || 'CNY').trim().toUpperCase(),
			targetAmount: data.targetAmount,
			initialAmount: data.initialAmount ?? 0,
			savedAmount: data.savedAmount ?? data.initialAmount ?? 0,
			planMode: data.planMode || 'monthly',
			monthlySaveAmount:
				data.planMode === 'target_date' ? null : (data.monthlySaveAmount ?? null),
			targetDate: data.planMode === 'target_date' ? data.targetDate || null : null,
			autoTransferSurplus: Boolean(data.autoTransferSurplus),
			isPinnedHome: Boolean(data.isPinnedHome),
			isPriority: Boolean(data.isPriority),
			declaration: data.declaration?.trim() ?? '',
			status: data.status ?? 1,
			sortOrder: data.sortOrder ?? 0,
			links: normalizedLinks
		};

		if (Upsert.value?.mode === 'update') {
			payload.id = data.id;
		}

		try {
			await wishService.saveWithLinks(payload);
			ElMessage.success(t('保存成功'));
			close();
			Crud.value?.refresh();
		} catch (error) {
			ElMessage.error((error as Error).message || t('保存失败'));
			done();
		}
	},

	plugins: [Plugins.Form.setFocus('wishName')]
});

onMounted(() => {
	loadDictOptions();
});
</script>

<style lang="scss" scoped>
.wish-tabs-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin-bottom: 10px;
	border-bottom: 1px solid var(--el-border-color-lighter);
}

.wish-tabs {
	flex: 1;
	min-width: 0;

	:deep(.el-tabs__header) {
		margin-bottom: 0;
	}

	:deep(.el-tabs__nav-wrap::after) {
		display: none;
	}
}

.wish-summary {
	display: inline-flex;
	align-items: center;
	flex-shrink: 0;
	padding-bottom: 6px;
}

.wish-item {
	display: flex;
	align-items: center;
	gap: 10px;

	&__cover {
		width: 40px;
		height: 40px;
		border-radius: 8px;
		flex-shrink: 0;
		cursor: pointer;
	}

	&__placeholder {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 8px;
		flex-shrink: 0;
		font-weight: 600;
		color: #006a42;
		background-color: #ecfdf5;
	}

	&__body {
		min-width: 0;
		flex: 1;
		line-height: 1.4;
	}

	&__title {
		display: flex;
		align-items: center;
		font-weight: 600;
	}

	&__sub {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 2px;
	}

	&__link {
		color: var(--el-color-primary);
		flex-shrink: 0;
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	&__decl {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

.wish-progress {
	display: flex;
	flex-direction: column;
	gap: 4px;

	&__nums {
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	&__saved {
		font-weight: 600;
		color: var(--el-color-success);
	}

	&__target {
		color: var(--el-text-color-secondary);
	}
}

.wish-plan {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 3px;

	&__detail {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		font-variant-numeric: tabular-nums;
	}
}

.cover-field {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
}

.product-url-field {
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 4px;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 22px;
	}

	&__label {
		font-size: 14px;
		line-height: 22px;
		color: var(--el-text-color-regular);
	}

	&__row {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
	}

	&__input {
		flex: 1;
		min-width: 0;
	}

	&__btn {
		flex-shrink: 0;
	}
}

.link-guide-card {
	margin-bottom: 8px;
	border-radius: 6px;
	border: 1px solid var(--el-border-color-lighter);
	background-color: var(--el-fill-color-lighter);
	overflow: hidden;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 7px 12px;
		cursor: pointer;
		user-select: none;
		transition: background-color 0.15s ease;

		&:hover {
			background-color: var(--el-fill-color-light);
		}
	}

	&__title {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 12px;
		font-weight: 500;
		color: var(--el-text-color-primary);
	}

	&__dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background-color: var(--el-color-primary);
		flex-shrink: 0;
	}

	&__platforms {
		font-weight: 400;
		color: var(--el-text-color-secondary);
	}

	&__toggle {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		font-size: 12px;
		color: var(--el-color-primary);
		flex-shrink: 0;
	}

	&__arrow {
		font-size: 11px;
		line-height: 1;
	}

	&__body {
		padding: 8px 12px 10px;
		border-top: 1px solid var(--el-border-color-extra-light);
		background-color: var(--el-bg-color);
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	&__item {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--el-text-color-regular);

		.el-tag {
			flex-shrink: 0;
			margin-top: 1px;
		}
	}

	&__tip {
		margin-top: 2px;
		padding-top: 6px;
		border-top: 1px dashed var(--el-border-color-lighter);
		font-size: 12px;
		line-height: 1.5;
		color: var(--el-text-color-secondary);
	}
}

.wish-links {
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 10px;

	&__toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
	}

	&__actions,
	&__stats {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
}

.wish-link-table {
	width: 100%;
}

.wish-link-cell {
	&__platform {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px;
	}

	&__title {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__link {
		color: var(--el-color-primary);
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	&__sub {
		margin-top: 2px;
		font-size: 12px;
		color: var(--el-text-color-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&__price-row {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 4px;
	}

	&__price {
		font-weight: 600;
		color: var(--el-text-color-primary);
		font-variant-numeric: tabular-nums;
	}
}

.wish-link-dialog-form {
	:deep(.el-form-item) {
		margin-bottom: 14px;
	}
}
</style>

<style lang="scss">
.cl-form .el-form.el-form--label-top .el-form-item:has(.product-url-field),
.cl-form .el-form.el-form--label-top .el-form-item:has(.wish-links) {
	> .el-form-item__label {
		display: none;
	}
}

.cl-dialog:has(.product-url-field) .cl-form-tabs,
.cl-dialog:has(.wish-links) .cl-form-tabs {
	margin-bottom: 12px;
}
</style>
