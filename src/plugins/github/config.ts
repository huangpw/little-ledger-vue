import { type ModuleConfig } from '/@/hpwtop';

export default (): ModuleConfig => {
	return {
		toolbar: {
			component: import('./components/code.vue')
		}
	};
};
