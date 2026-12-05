import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDict } from '/$/dict';

export const LEDGER_DICT_KEYS = {
	iconScene: 'icon_scene',
	iconGroup: 'icon_group',
	iconType: 'icon_type',
	status: 'status',
	accountNature: 'account_nature',
	accountTypeLevel: 'account_type_level',
	currencyCode: 'currency_code',
	direction: 'direction',
	categoryNodeType: 'category_node_type',
	recordSourceType: 'record_source_type',
	transferType: 'transfer_type',
	reminderRepeatMode: 'reminder_repeat_mode',
	reminderSoundCode: 'reminder_sound_code',
	msgType: 'msg_type',
	msgTargetScope: 'msg_target_scope',
	msgJumpType: 'msg_jump_type',
	msgPublishStatus: 'msg_publish_status',
	wishCategory: 'wish_category',
	wishTag: 'wish_tag',
	wishStatus: 'wish_status',
	shopPlatform: 'shop_platform',
	wishPriorityLevel: 'wish_priority_level',
	wishSourceType: 'wish_source_type',
	wishPlanMode: 'wish_plan_mode',
	wishVaultDirection: 'wish_vault_direction',
	wishVaultSourceType: 'wish_vault_source_type',
	wishAiStatus: 'wish_ai_status',
	includeInTotal: 'include_in_total',
	roleDataScope: 'role_data_scope',
	ledgerBookType: 'ledger_book_type'
} as const;

export const LEDGER_TAG_TYPE_MAPS = {
	iconScene: {
		expense: 'danger',
		income: 'success',
		account: 'primary',
		common: 'info'
	},
	iconType: {
		svg: 'success',
		url: 'warning'
	},
	status: {
		'1': 'success',
		'0': 'info'
	},
	accountNature: {
		'1': 'success',
		'2': 'danger',
		'3': 'info'
	},
	accountTypeLevel: {
		'1': 'primary',
		'2': 'success',
		'3': 'warning'
	},
	direction: {
		'1': 'danger',
		'2': 'success'
	},
	categoryNodeType: {
		'1': 'primary',
		'2': 'success',
		'3': 'warning'
	},
	recordSourceType: {
		manual: 'info',
		ai_ocr: 'primary',
		shortcut: 'warning',
		import: 'info',
		recurring: 'success'
	},
	transferType: {
		self_transfer: 'primary',
		credit_repay: 'warning',
		transfer_in: 'success',
		transfer_out: 'danger',
		borrow_in: 'success',
		lend_out: 'warning'
	},
	reminderRepeatMode: {
		daily: 'primary',
		workdays: 'success',
		weekends: 'warning',
		custom: 'info'
	},
	reminderSoundCode: {
		water_drop: 'primary',
		spring_stone: 'success',
		forest_breeze: 'warning',
		vibrate_only: 'info'
	},
	msgType: {
		budget_remind: 'warning',
		record_remind: 'primary',
		achievement: 'success',
		weekly_report: 'primary',
		system: 'info'
	},
	msgTargetScope: {
		'1': 'primary',
		'2': 'success'
	},
	msgJumpType: {
		none: 'info',
		page: 'primary',
		tab: 'success',
		webview: 'warning'
	},
	msgPublishStatus: {
		'0': 'info',
		'1': 'success',
		'2': 'danger'
	},
	wishStatus: {
		'1': 'primary',
		'2': 'warning',
		'3': 'primary',
		'4': 'success',
		'5': 'success',
		'6': 'info'
	},
	wishLinkStatus: {
		'1': 'success',
		'0': 'info'
	},
	wishPriorityLevel: {
		'1': 'danger',
		'2': 'primary',
		'3': 'info'
	},
	wishSourceType: {
		manual: 'info',
		link_parse: 'primary',
		ai_photo: 'success'
	},
	wishPlanMode: {
		monthly: 'primary',
		target_date: 'warning'
	},
	wishVaultDirection: {
		'1': 'success',
		'2': 'warning'
	},
	wishVaultSourceType: {
		manual: 'info',
		initial: 'primary',
		auto_surplus: 'success',
		weekly_plan: 'warning'
	},
	wishAiStatus: {
		'0': 'warning',
		'1': 'success',
		'2': 'danger'
	},
	includeInTotal: {
		'1': 'success',
		'0': 'info'
	},
	roleDataScope: {
		'1': 'danger',
		// '2': 'primary', // 部门及子部门数据（暂先注释）
		// '3': 'success', // 本部门数据（暂先注释）
		'4': 'info'
		// '5': 'warning'  // 自定义部门数据（暂先注释）
	},
	ledgerBookType: {
		personal: 'info',
		family: 'primary'
	}
} as const;

export function useLedgerDictOptions(
	key: string,
	options?: {
		numeric?: boolean;
		tagTypeMap?: Record<string, string>;
	}
) {
	if (key === LEDGER_DICT_KEYS.iconType) {
		const { t } = useI18n();
		return computed(() => [
			{ label: t('SVG链接'), value: 'svg', type: LEDGER_TAG_TYPE_MAPS.iconType.svg },
			{ label: t('图片链接'), value: 'url', type: LEDGER_TAG_TYPE_MAPS.iconType.url }
		]);
	}

	const { dict } = useDict();

	return computed(() =>
		dict.get(key, 'asc').value.map(item => {
			const rawValue = String(item.value ?? '');
			const parsedValue =
				options?.numeric && rawValue !== '' && !Number.isNaN(Number(rawValue))
					? Number(rawValue)
					: rawValue;

			const option: { label: string; value: any; type?: string } = {
				label: item.label || item.name,
				value: parsedValue
			};

			const tagType = options?.tagTypeMap?.[rawValue];
			if (tagType) {
				option.type = tagType;
			}

			return option;
		})
	);
}

export async function refreshLedgerDict(keys: string[]) {
	const { dict } = useDict();
	try {
		await dict.refresh(keys);
	} catch {
		// 忽略字典刷新异常，避免阻塞业务页面初始化
	}
}
