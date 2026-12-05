import { type ModuleConfig } from '/@/hpwtop';

export default (): ModuleConfig => {
	return {
		views: [
			{
				path: '/ledger/book',
				meta: { label: '账本管理' },
				component: () => import('./views/book/index.vue')
			}
		]
	};
};
