import { type ModuleConfig } from '/@/hpwtop';
import { createI18n } from 'vue-i18n';
import messages from '@intlify/unplugin-vue-i18n/messages';
import { config } from '/@/config';

export default (): ModuleConfig => {
	return {
		order: 100,
		toolbar: {
			component: import('/$/base/pages/main/components/toolbar/lang-switch.vue')
		},
		install(app) {
			const i18n = createI18n({
				legacy: false,
				globalInjection: true,
				locale: config.i18n.locale,
				fallbackLocale: 'zh-cn',
				missingWarn: false,
				fallbackWarn: false,
				messages
			});

			app.use(i18n);
		},

		label: 'i18n',
		description: '国际化组件',
		author: 'HPWTOP',
		version: '1.0.0',
		updateTime: '2025-01-11',
		doc: 'https://github.com/intlify/vue-i18n'
	};
};
