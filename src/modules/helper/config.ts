import { type ModuleConfig } from '/@/hpwtop';

export default (): ModuleConfig => {
	return {
		toolbar: {
			h5: false,
			order: 1,
			component: import('./components/ai-code/btn.vue')
		},
		pages: [
			{
				path: '/helper/ai-code',
				meta: {
					label: 'Ai 极速编码',
					keepAlive: true
				},
				component: () => import('./views/ai-code.vue')
			}
		]
	};
};
