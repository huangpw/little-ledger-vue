<template>
	<div class="page-register">
		<div class="tools">
			<lang-switch />
			<dark-switch />
		</div>

		<div class="box">
			<div class="logo">
				<div class="icon">
					<img src="/logo.png" alt="Logo" />
				</div>

				<span>{{ $t(app.info.name) }}</span>
			</div>

			<p class="desc">{{ $t('创建拾账记账号，开启智能记账体验') }}</p>

			<div class="form">
				<el-form label-position="top" class="form" :disabled="saving">
					<el-form-item :label="$t('用户昵称')">
						<el-input
							v-model="form.nickname"
							:placeholder="$t('请输入昵称（1-12字）')"
							maxlength="12"
						/>
					</el-form-item>

					<el-form-item :label="$t('手机号')">
						<el-input
							v-model="form.phone"
                            :disabled="sendingCode"
							:placeholder="$t('请输入11位手机号（作为登录账号）')"
							maxlength="11"
						/>
					</el-form-item>

					<el-form-item :label="$t('短信验证码')">
						<el-input
							v-model="form.smsCode"
							:placeholder="$t('请输入6位短信验证码')"
							maxlength="6"
						>
							<template #suffix>
								<button
                                    type="button"
                                    :disabled="sendingCode || countdown > 0 || saving"
									class="sms-trigger"
									:class="{ 'is-disabled': sendingCode || countdown > 0 }"
									@click="sendSmsCode"
								>
									{{
										countdown > 0
											? `${countdown}s`
											: sendingCode
												? $t('发送中...')
												: $t('获取验证码')
									}}
								</button>
							</template>
						</el-input>
					</el-form-item>

					<el-form-item :label="$t('密码')">
						<el-input
							v-model="form.password"
							type="password"
							:placeholder="$t('8-20位，需同时包含字母与数字')"
							maxlength="20"
							show-password
							autocomplete="new-password"
						/>
					</el-form-item>

					<el-form-item :label="$t('确认密码')">
						<el-input
							v-model="form.confirmPassword"
							type="password"
							:placeholder="$t('请再次输入密码')"
							maxlength="20"
							show-password
							autocomplete="new-password"
							@keyup.enter="toRegister"
						/>
					</el-form-item>

					<el-form-item :label="$t('电子邮箱（选填）')">
						<el-input
							v-model="form.email"
							:placeholder="$t('选填，用于备用联系')"
							maxlength="64"
							@keyup.enter="toRegister"
						/>
					</el-form-item>

					<div class="op">
						<el-button type="primary" :loading="saving" @click="toRegister">
							<cl-svg name="success" class="mr-[5px]" />
							{{ $t('立即注册') }}
						</el-button>
					</div>

					<div class="auth-switch">
						<span>{{ $t('已有账号？') }}</span>
						<router-link to="/login" class="link">{{ $t('返回登录') }}</router-link>
					</div>
				</el-form>
			</div>
		</div>

		<div class="bg">
			<cl-svg name="bg"></cl-svg>
		</div>

		<a href="https://cool-js.com" class="copyright"> Copyright © HPWTOP </a>
	</div>
</template>

<script lang="ts" setup>
defineOptions({
	name: 'register'
});

import { onUnmounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useHpwtop } from '/@/hpwtop';
import { BaseService } from '/@/hpwtop/service';
import { useBase } from '/$/base';
import { storage } from '/@/hpwtop/utils';
import { useI18n } from 'vue-i18n';
import LangSwitch from '/$/base/pages/main/components/toolbar/lang-switch.vue';
import DarkSwitch from '/$/base/pages/main/components/toolbar/dark-switch.vue';

const { router, service } = useHpwtop();
const { user, app } = useBase();
const { t } = useI18n();

const PHONE_RE = /^1[3-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const saving = ref(false);
const sendingCode = ref(false);
const countdown = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;

const form = reactive({
	nickname: '',
	phone: '',
	smsCode: '',
	password: '',
	confirmPassword: '',
	email: ''
});

function startCountdown(seconds = 60) {
	countdown.value = Math.max(1, Number(seconds) || 60);
	if (timer) clearInterval(timer);
	timer = setInterval(() => {
		countdown.value -= 1;
		if (countdown.value <= 0 && timer) {
			clearInterval(timer);
			timer = null;
		}
	}, 1000);
}

onUnmounted(() => {
	if (timer) {
		clearInterval(timer);
		timer = null;
	}
});

async function sendSmsCode() {
	if (sendingCode.value || countdown.value > 0 || saving.value) return;

	const phone = form.phone.trim();
	if (!PHONE_RE.test(phone)) {
		return ElMessage.error(t('请输入有效的 11 位中国大陆手机号'));
	}

	sendingCode.value = true;
	try {
        const res = await new BaseService('admin/base/open').request({url:'/registerSmsCode',method:'POST',data:{phone},timeout:15000});
        startCountdown(res?.retryAfterSeconds);
        ElMessage.success(t('短信验证码已发送，请注意查收'));
	} catch (err) {
		ElMessage.error((err as Error).message || t('验证码发送失败'));
	} finally {
		sendingCode.value = false;
	}
}

async function toRegister() {
	const nickname = form.nickname.trim();
	const phone = form.phone.trim();
	const smsCode = form.smsCode.trim();
	const email = form.email.trim();
	const password = form.password;

	if (!nickname || nickname.length > 12) {
		return ElMessage.error(t('用户昵称不能为空且不能超过 12 个字符'));
	}
	if (!PHONE_RE.test(phone)) {
		return ElMessage.error(t('请输入有效的 11 位中国大陆手机号'));
	}
	if (!/^\d{6}$/.test(smsCode)) {
		return ElMessage.error(t('请输入 6 位短信验证码'));
	}
	if (
		password.length < 8 ||
		password.length > 20 ||
		!/[A-Za-z]/.test(password) ||
		!/\d/.test(password)
	) {
		return ElMessage.error(t('登录密码须为 8-20 位且同时包含字母与数字'));
	}
	if (password !== form.confirmPassword) {
		return ElMessage.error(t('两次输入的密码不一致'));
	}
	if (email && !EMAIL_RE.test(email)) {
		return ElMessage.error(t('请输入有效的电子邮箱地址'));
	}

	saving.value = true;
	try {
		const res = await service.base.open.register({
			nickname,
			phone,
			smsCode,
			email: email || undefined,
			password,
			source: 'web'
		});

		user.setToken(res);
		await Promise.all(app.events.hasToken.map(e => e()));
		storage.set('username', phone);

		ElMessage.success(t('注册成功，欢迎加入'));
		router.push('/');
	} catch (err) {
		ElMessageBox.alert((err as Error).message || t('注册失败，请稍后重试'), {
			title: t('提示'),
			type: 'error'
		});
	} finally {
		saving.value = false;
	}
}
</script>

<style lang="scss" scoped>
$color: #2c3142;

.page-register {
	display: flex;
	justify-content: center;
	align-items: center;
	min-height: 100%;
	width: 100%;
	position: relative;
	overflow-y: auto;
	background-color: var(--el-bg-color);
	color: var(--el-text-color-primary);

	.tools {
		position: absolute;
		top: 20px;
		right: 20px;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.bg {
		position: absolute;
		left: 0;
		top: 0;
		height: 100%;
		width: 90%;
		pointer-events: none;
		transform: rotate(180deg) scaleY(-1);

		.cl-svg {
			height: 100%;
			width: 100%;
		}
	}

	.copyright {
		position: absolute;
		bottom: 15px;
		left: 0;
		text-align: center;
		width: 100%;
		color: var(--el-color-info);
		font-size: 14px;
		user-select: none;
	}

	.box {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		min-height: 100%;
		width: 50%;
		padding: 48px 0 56px;
		position: absolute;
		right: 0;
		top: 0;
		z-index: 9;
		box-sizing: border-box;

		.logo {
			height: 46px;
			margin-bottom: 12px;
			display: flex;
			align-items: center;
			user-select: none;

			.icon {
				border-radius: 8px;
				padding: 5px;
				margin-right: 10px;
				background-color: $color;

				img {
					height: 32px;
				}
			}

			span {
				font-size: 34px;
				font-weight: bold;
				line-height: 1;
				letter-spacing: 3px;
			}
		}

		.desc {
			font-size: 14px;
			letter-spacing: 1px;
			margin-bottom: 24px;
			user-select: none;
			max-width: 80%;
			text-align: center;
			color: var(--el-text-color-secondary);
		}

		.form {
			width: 320px;

			:deep(.el-form) {
				.el-form-item {
					margin-bottom: 14px;
				}

				.el-form-item__label {
					color: var(--el-color-info);
					padding-left: 5px;
					margin-bottom: 4px;
					line-height: 20px;
					user-select: none;
				}

				.el-input {
					box-sizing: border-box;
					font-size: 14px;
					border: 0;
					background-color: var(--el-fill-color-light);
					padding: 0 5px;
					border-radius: 8px;
					position: relative;

					&__wrapper {
						box-shadow: none;
						background-color: transparent;
					}

					&__inner {
						height: 42px;
						color: var(--el-text-color-primary);
					}

					&:-webkit-autofill {
						-webkit-box-shadow: 0 0 0 1000px var(--el-fill-color-light) inset;
						box-shadow: 0 0 0 1000px var(--el-fill-color-light) inset;
					}
				}
			}

			.sms-trigger {
    border: 0;
    background: transparent;
    font: inherit;
				font-size: 13px;
				color: var(--el-color-primary);
				cursor: pointer;
				padding: 0 6px;
				user-select: none;
				white-space: nowrap;

				&:hover {
					opacity: 0.85;
				}

				&.is-disabled {
					color: var(--el-text-color-placeholder);
					cursor: not-allowed;
				}
			}
		}

		.op {
			display: flex;
			justify-content: center;
			margin-top: 24px;

			:deep(.el-button) {
				height: 44px;
				width: 100%;
				font-size: 16px;
				border-radius: 8px;
				letter-spacing: 1px;
			}
		}

		.auth-switch {
			margin-top: 16px;
			text-align: center;
			font-size: 13px;
			color: var(--el-text-color-secondary);
			user-select: none;

			.link {
				margin-left: 4px;
				color: var(--el-color-primary);
				text-decoration: none;

				&:hover {
					text-decoration: underline;
				}
			}
		}
	}
}

@media screen and (max-width: 1024px) {
	.page-register {
		.box {
			width: 100%;
		}
	}
}
</style>
