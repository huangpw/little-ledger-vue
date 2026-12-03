import { type ModuleConfig } from '/@/hpwtop';
import { config } from '/@/config';
import ElementPlus, { ElDialog, ElTable } from 'element-plus';
import ElMessageBoxComponent from 'element-plus/es/components/message-box/src/index.mjs';
import 'element-plus/theme-chalk/display.css';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import en from 'element-plus/es/locale/lang/en';
// import fr from 'element-plus/es/locale/lang/fr';
// ...
import './css/index.scss';

export default (): ModuleConfig => {
	const lang = {
		'zh-cn': zhCn,
		en
		// fr...
	};

	return {
		order: 100,
		install(app) {
			// 统一所有树形表格每层缩进为 12px。
			Object.assign(ElTable.props, {
				indent: { type: Number, default: 12 }
			});
			// CRUD 弹窗和直接使用的 el-dialog 都默认支持拖拽，顶部保留 5vh 间距。
			Object.assign(ElDialog.props, {
				draggable: { type: Boolean, default: true },
				top: { type: String, default: '5vh' }
			});
			// CRUD 的删除确认框直接创建 ElMessageBox，需要同样的默认值。
			Object.assign(ElMessageBoxComponent.props, {
				draggable: { type: Boolean, default: true }
			});
			app.use(ElementPlus, {
				locale: lang[config.i18n.locale]
			});
		},

		label: 'Element Ui',
		description: 'Element Plus 变量、样式配置',
		author: 'HPWTOP',
		version: '1.0.0',
		updateTime: '2024-07-22',
		doc: 'https://element-plus.org/zh-CN/component/overview.html'
	};
};
