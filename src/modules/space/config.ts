import { type ModuleConfig } from '/@/hpwtop';

export default (): ModuleConfig => {
	return {
		ignore: {
			NProgress: ['/space/info/add']
		},

		components: [
			() => import('./components/space.vue'),
			() => import('./components/space-inner.vue')
		],

		views: [
			{
				meta: {
					label: '文件空间'
				},
				path: '/space/list',
				component: () => import('./views/list.vue')
			},
			{
				meta: {
					label: '图源预览'
				},
				path: '/space/source-frame',
				component: () => import('./views/source-frame.vue')
			}
		]
	};
};
