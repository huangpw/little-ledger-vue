import { type ModuleConfig } from '/@/hpwtop';

export default (): ModuleConfig => {
	return {
		index: {
			component: import('./components/index.vue')
		}
	};
};
