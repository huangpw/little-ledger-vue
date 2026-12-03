import { ElMessageBox } from 'element-plus';
import { useI18n } from 'vue-i18n';

/** 每个删除入口只允许一个待确认弹窗，取消或关闭均不执行删除。 */
export function useDeleteConfirm() {
	const { t } = useI18n();
	let pending = false;

	return async (message: string): Promise<boolean> => {
		if (pending) return false;
		pending = true;
		try {
			const action = await ElMessageBox.confirm(message, t('删除确认'), {
				type: 'warning',
				confirmButtonText: t('确认删除'),
				cancelButtonText: t('取消'),
				distinguishCancelAndClose: true,
				closeOnClickModal: false
			});
			return action === 'confirm';
		} catch {
			return false;
		} finally {
			pending = false;
		}
	};
}
