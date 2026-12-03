import { BaseService } from '/@/hpwtop/service';
import { checkPerm } from '/$/base';

export interface LedgerAccountTypeItem {
	id?: number;
	parentId?: number;
	ancestors?: string;
	level?: number;
	typeCode?: string;
	typeName?: string;
	subtitle?: string;
	icon?: string;
	iconType?: 'font' | 'svg' | 'url';
	iconColor?: string;
	iconBgColor?: string;
	accountNature?: number;
	isCredit?: boolean;
	needCardNo?: boolean;
	defaultIncludeNetWorth?: boolean;
	isSelectable?: boolean;
	sortOrder?: number;
	isSystem?: boolean;
	isPinned?: boolean;
	status?: number;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
	children?: LedgerAccountTypeItem[];
	disabled?: boolean;
}

export interface LedgerAccountItem {
	id?: number;
	userId?: number;
	userName?: string;
	ledgerId?: number;
	accountTypeId?: number;
	parentTypeId?: number;
	accountName?: string;
	institutionName?: string;
	subtitle?: string;
	cardLastFour?: string;
	badgeText?: string;
	statusHint?: string;
	currencyCode?: string;
	initialBalance?: number;
	currentBalance?: number;
	dailyProfit?: number | null;
	includeInNetWorth?: boolean;
	creditLimit?: number;
	billDay?: number | null;
	repayDay?: number | null;
	icon?: string;
	effectiveIcon?: string;
	accountTypeName?: string;
	parentTypeName?: string;
	isCreditType?: boolean;
	themeColor?: string;
	isDefault?: boolean;
	remark?: string;
	sortOrder?: number;
	status?: number;
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerCategoryItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	parentId?: number;
	ancestors?: string;
	level?: number;
	nodeType?: number;
	direction?: number;
	categoryCode?: string;
	categoryName?: string;
	badgeText?: string;
	keywords?: string;
	icon?: string;
	iconType?: 'font' | 'svg' | 'url';
	iconColor?: string;
	iconBgColor?: string;
	monthlyBudget?: number | null;
	overBudgetAlert?: boolean;
	includeInTotal?: boolean;
	isPinned?: boolean;
	isFixed?: boolean;
	isSelectable?: boolean;
	sortOrder?: number;
	isSystem?: boolean;
	status?: number;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
	children?: LedgerCategoryItem[];
	disabled?: boolean;
}

function createPermissionProxy(perms: Record<string, string>) {
	return new Proxy({} as Record<string, boolean>, {
		get(_, key: string) {
			const perm = perms[key];
			return perm ? checkPerm(perm) : true;
		}
	});
}

class LedgerAccountTypeService extends BaseService {
	permission = {
		add: 'ledger:accountType:add',
		update: 'ledger:accountType:update',
		delete: 'ledger:accountType:delete',
		info: 'ledger:accountType:info',
		list: 'ledger:accountType:list',
		page: 'ledger:accountType:page',
		tree: 'ledger:accountType:tree'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/accountType');
	}

	async tree(params?: Record<string, any>): Promise<LedgerAccountTypeItem[]> {
		return this.request({
			url: '/tree',
			method: 'GET',
			params
		});
	}
}

class LedgerAccountService extends BaseService {
	permission = {
		add: 'ledger:account:add',
		update: 'ledger:account:update',
		delete: 'ledger:account:delete',
		info: 'ledger:account:info',
		list: 'ledger:account:list',
		page: 'ledger:account:page',
		tree: 'ledger:account:tree',
		typeTree: 'ledger:account:typeTree'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/account');
	}

	async tree(params?: Record<string, any>) {
		return this.request({
			url: '/tree',
			method: 'GET',
			params
		});
	}

	async typeTree(): Promise<LedgerAccountTypeItem[]> {
		return this.request({
			url: '/typeTree',
			method: 'GET'
		});
	}
}

class LedgerCategoryService extends BaseService {
	permission = {
		add: 'ledger:category:add',
		update: 'ledger:category:update',
		delete: 'ledger:category:delete',
		info: 'ledger:category:info',
		list: 'ledger:category:list',
		page: 'ledger:category:page',
		tree: 'ledger:category:tree'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/category');
	}

	async tree(params?: Record<string, any>): Promise<LedgerCategoryItem[]> {
		return this.request({
			url: '/tree',
			method: 'GET',
			params
		});
	}
}

export interface LedgerIconItem {
	id?: number;
	scene?: 'expense' | 'income' | 'account' | 'common';
	groupName?: string;
	iconName?: string;
	iconCode?: string;
	iconType?: 'font' | 'svg' | 'url';
	sortOrder?: number;
	status?: number;
	createdAt?: string;
	updatedAt?: string;
}

class LedgerIconService extends BaseService {
	permission = {
		add: 'ledger:icon:add',
		update: 'ledger:icon:update',
		delete: 'ledger:icon:delete',
		info: 'ledger:icon:info',
		list: 'ledger:icon:list',
		page: 'ledger:icon:page',
		groups: 'ledger:icon:groups'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/icon');
	}

	async groups(params?: { scene?: string; status?: number }): Promise<string[]> {
		return this.request({
			url: '/groups',
			method: 'GET',
			params
		});
	}
}

export interface LedgerRecordItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	direction?: 1 | 2;
	amount?: number;
	currencyCode?: string;
	categoryId?: number;
	parentCategoryId?: number;
	accountId?: number;
	recordTime?: string;
	recordDate?: string;
	includeInTotal?: boolean;
	sourceType?: 'manual' | 'ai_ocr' | 'shortcut' | 'import' | 'recurring';
	balanceAfter?: number | null;
	remark?: string;
	attachmentUrls?: string[];
	createdAt?: string;
	updatedAt?: string;
	categoryName?: string;
	parentCategoryName?: string;
	categoryIcon?: string;
	categoryIconType?: 'font' | 'svg' | 'url';
	categoryIconColor?: string;
	categoryIconBgColor?: string;
	accountName?: string;
	accountThemeColor?: string;
	accountEffectiveIcon?: string;
}

export interface LedgerRecordSummary {
	totalExpense: number;
	totalIncome: number;
	netAmount: number;
	count: number;
}

class LedgerRecordService extends BaseService {
	permission = {
		add: 'ledger:record:add',
		update: 'ledger:record:update',
		delete: 'ledger:record:delete',
		info: 'ledger:record:info',
		list: 'ledger:record:list',
		page: 'ledger:record:page',
		summary: 'ledger:record:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/record');
	}

	async summary(data?: Record<string, any>): Promise<LedgerRecordSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerTransferItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	transferType?:
		| 'self_transfer'
		| 'credit_repay'
		| 'transfer_in'
		| 'transfer_out'
		| 'borrow_in'
		| 'lend_out';
	fromAccountId?: number | null;
	toAccountId?: number | null;
	amount?: number;
	feeAmount?: number;
	currencyCode?: string;
	fromBalanceAfter?: number | null;
	toBalanceAfter?: number | null;
	transferTime?: string;
	transferDate?: string;
	sourceType?: 'manual' | 'ai_ocr' | 'shortcut' | 'import';
	remark?: string;
	attachmentUrls?: string[];
	createdAt?: string;
	updatedAt?: string;
	fromAccountName?: string;
	fromAccountThemeColor?: string;
	toAccountName?: string;
	toAccountThemeColor?: string;
}

export interface LedgerTransferSummary {
	totalAmount: number;
	totalFee: number;
	count: number;
}

class LedgerTransferService extends BaseService {
	permission = {
		add: 'ledger:transfer:add',
		update: 'ledger:transfer:update',
		delete: 'ledger:transfer:delete',
		info: 'ledger:transfer:info',
		list: 'ledger:transfer:list',
		page: 'ledger:transfer:page',
		summary: 'ledger:transfer:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/transfer');
	}

	async summary(data?: Record<string, any>): Promise<LedgerTransferSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerReminderItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	isEnabled?: boolean;
	remindTime?: string;
	timezone?: string;
	repeatMode?: 'daily' | 'workdays' | 'weekends' | 'custom';
	repeatDays?: string;
	smartSkipRecorded?: boolean;
	weekendLightMode?: boolean;
	weekendRemindTime?: string;
	soundCode?: 'water_drop' | 'spring_stone' | 'forest_breeze' | 'vibrate_only';
	hapticEnabled?: boolean;
	notifyTitle?: string;
	notifyContent?: string;
	followSleepFocus?: boolean;
	vacationEnabled?: boolean;
	vacationStartDate?: string | null;
	vacationEndDate?: string | null;
	lastNotifiedDate?: string | null;
	lastNotifiedAt?: string | null;
	createdAt?: string;
	updatedAt?: string;
}

class LedgerReminderService extends BaseService {
	permission = {
		add: 'ledger:reminder:add',
		update: 'ledger:reminder:update',
		delete: 'ledger:reminder:delete',
		info: 'ledger:reminder:info',
		list: 'ledger:reminder:list',
		page: 'ledger:reminder:page'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/reminder');
	}
}

export interface LedgerMessageItem {
	id?: number;
	msgType?: string;
	title?: string;
	content?: string;
	icon?: string;
	iconColor?: string;
	iconBgColor?: string;
	targetScope?: 1 | 2;
	jumpType?: 'none' | 'page' | 'tab' | 'webview';
	jumpUrl?: string;
	jumpParams?: Record<string, any>;
	bizId?: number | null;
	publishStatus?: 0 | 1 | 2;
	publishTime?: string;
	createdAt?: string;
	updatedAt?: string;
}

class LedgerMessageService extends BaseService {
	permission = {
		add: 'ledger:message:add',
		update: 'ledger:message:update',
		delete: 'ledger:message:delete',
		info: 'ledger:message:info',
		list: 'ledger:message:list',
		page: 'ledger:message:page'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/message');
	}
}

export interface LedgerMessageUserItem {
	id?: number;
	messageId?: number;
	userId?: number;
	isRead?: boolean;
	readAt?: string | null;
	createdAt?: string;
	updatedAt?: string;
	messageTitle?: string;
	msgType?: string;
	targetScope?: number;
	publishStatus?: number;
}

class LedgerMessageUserService extends BaseService {
	permission = {
		add: 'ledger:message-user:add',
		update: 'ledger:message-user:update',
		delete: 'ledger:message-user:delete',
		info: 'ledger:message-user:info',
		list: 'ledger:message-user:list',
		page: 'ledger:message-user:page',
		markRead: 'ledger:message-user:mark-read'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/message-user');
	}

	async markRead(data: LedgerMessageUserItem): Promise<{ id: number }> {
		return this.request({
			url: '/mark-read',
			method: 'POST',
			data
		});
	}
}

export interface LedgerWishItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	wishName?: string;
	productUrl?: string;
	coverUrl?: string;
	sourceType?: 'manual' | 'link_parse' | 'ai_photo';
	categoryCode?: string;
	priority?: 1 | 2 | 3;
	currencyCode?: string;
	targetAmount?: number;
	initialAmount?: number;
	savedAmount?: number;
	planMode?: 'monthly' | 'target_date';
	monthlySaveAmount?: number | null;
	targetDate?: string | null;
	autoTransferSurplus?: boolean;
	isPinnedHome?: boolean;
	declaration?: string;
	status?: 1 | 2 | 3 | 4 | 5 | 6;
	achievedAt?: string | null;
	purchasedAt?: string | null;
	sortOrder?: number;
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerWishSummary {
	totalCount: number;
	wantCount?: number;
	needCount: number;
	comparingCount: number;
	inProgressCount: number;
	fullCount?: number;
	savedFullCount?: number;
	achievedCount: number;
	cancelledCount: number;
	totalTargetAmount: number;
	totalSavedAmount: number;
}

class LedgerWishService extends BaseService {
	permission = {
		add: 'ledger:wish:add',
		update: 'ledger:wish:update',
		delete: 'ledger:wish:delete',
		info: 'ledger:wish:info',
		list: 'ledger:wish:list',
		page: 'ledger:wish:page',
		summary: 'ledger:wish:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/wish');
	}

	async summary(data?: Record<string, any>): Promise<LedgerWishSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerWishVaultItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	wishId?: number;
	direction?: 1 | 2;
	amount?: number;
	currencyCode?: string;
	fromAccountId?: number | null;
	toAccountId?: number | null;
	savedAmountAfter?: number | null;
	sourceType?: 'manual' | 'initial' | 'auto_surplus' | 'weekly_plan';
	enableWeeklyPlan?: boolean;
	bizTime?: string;
	bizDate?: string;
	note?: string;
	createdAt?: string;
	updatedAt?: string;
	wishName?: string;
	wishStatus?: number;
	wishCoverUrl?: string;
	fromAccountName?: string;
	fromAccountThemeColor?: string;
	toAccountName?: string;
	toAccountThemeColor?: string;
}

export interface LedgerWishVaultSummary {
	totalCount: number;
	wantCount?: number;
	needCount: number;
	comparingCount: number;
	inProgressCount: number;
	fullCount?: number;
	savedFullCount?: number;
	achievedCount: number;
	cancelledCount: number;
	totalDepositAmount: number;
	totalWithdrawAmount: number;
}

class LedgerWishVaultService extends BaseService {
	permission = {
		add: 'ledger:wish-vault:add',
		update: 'ledger:wish-vault:update',
		delete: 'ledger:wish-vault:delete',
		info: 'ledger:wish-vault:info',
		list: 'ledger:wish-vault:list',
		page: 'ledger:wish-vault:page',
		summary: 'ledger:wish-vault:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/wish-vault');
	}

	async summary(data?: Record<string, any>): Promise<LedgerWishVaultSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerWishAiRecordItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	imageUrls?: string[];
	imageCount?: number;
	recognizedName?: string;
	recognizedAmount?: number | null;
	currencyCode?: string;
	recognizedCategory?: string;
	recognizedTags?: string[];
	brand?: string;
	modelSpec?: string;
	recognizedRemark?: string;
	confidence?: number | null;
	recognizeStatus?: 0 | 1 | 2;
	modelName?: string;
	rawResponse?: Record<string, any>;
	errorMsg?: string;
	costMs?: number | null;
	totalTokens?: number | null;
	isAdopted?: boolean;
	wishId?: number | null;
	createdAt?: string;
	updatedAt?: string;
	wishName?: string;
	wishStatus?: number | null;
}

export interface LedgerWishAiRecordSummary {
	totalCount: number;
	wantCount?: number;
	needCount: number;
	comparingCount: number;
	inProgressCount: number;
	fullCount?: number;
	savedFullCount?: number;
	achievedCount: number;
	cancelledCount: number;
	adoptedCount: number;
	successCount: number;
}

class LedgerWishAiRecordService extends BaseService {
	permission = {
		add: 'ledger:wish-ai-record:add',
		update: 'ledger:wish-ai-record:update',
		delete: 'ledger:wish-ai-record:delete',
		info: 'ledger:wish-ai-record:info',
		list: 'ledger:wish-ai-record:list',
		page: 'ledger:wish-ai-record:page',
		summary: 'ledger:wish-ai-record:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/wish-ai-record');
	}

	async summary(data?: Record<string, any>): Promise<LedgerWishAiRecordSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerRecordAiLogItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	imageUrl?: string;
	direction?: 1 | 2;
	recognizedAmount?: number | null;
	currencyCode?: string;
	recognizedCategoryName?: string;
	matchedCategoryId?: number | null;
	recognizedAccountName?: string;
	matchedAccountId?: number | null;
	recognizedDate?: string | null;
	recognizedTime?: string | null;
	includeInTotal?: boolean | null;
	merchantName?: string;
	recognizedRemark?: string;
	confidence?: number | null;
	recognizeStatus?: 0 | 1 | 2;
	modelName?: string;
	rawResponse?: Record<string, any>;
	errorMsg?: string;
	costMs?: number | null;
	totalTokens?: number | null;
	isAdopted?: boolean;
	recordId?: number | null;
	createdAt?: string;
	updatedAt?: string;
	matchedCategoryName?: string;
	matchedAccountName?: string;
	matchedAccountThemeColor?: string;
}

export interface LedgerRecordAiLogSummary {
	totalCount: number;
	recognizingCount: number;
	successCount: number;
	failedCount: number;
	adoptedCount: number;
}

class LedgerRecordAiLogService extends BaseService {
	permission = {
		add: 'ledger:record-ai-log:add',
		update: 'ledger:record-ai-log:update',
		delete: 'ledger:record-ai-log:delete',
		info: 'ledger:record-ai-log:info',
		list: 'ledger:record-ai-log:list',
		page: 'ledger:record-ai-log:page',
		summary: 'ledger:record-ai-log:summary',
		adopt: 'ledger:record-ai-log:adopt',
		recognize: 'ledger:record-ai-log:add'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/record-ai-log');
	}

	async recognize(data: {
		imageUrl: string;
		ledgerId?: number;
		promptCode?: string;
	}): Promise<LedgerRecordAiLogItem> {
		return this.request({
			url: '/recognize',
			method: 'POST',
			data
		});
	}

	async adopt(id: number): Promise<{ recordId: number }> {
		return this.request({ url: '/adopt', method: 'POST', data: { id } });
	}

	async summary(data?: Record<string, any>): Promise<LedgerRecordAiLogSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}
}

export interface LedgerAiPromptItem {
	id?: number;
	promptCode?: string;
	promptName?: string;
	modelName?: string;
	systemPrompt?: string;
	userPrompt?: string;
	temperature?: number;
	status?: 0 | 1;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerAiPromptSummary {
	totalCount: number;
	enabledCount: number;
	disabledCount: number;
}

class LedgerAiPromptService extends BaseService {
	permission = {
		add: 'ledger:ai-prompt:add',
		update: 'ledger:ai-prompt:update',
		delete: 'ledger:ai-prompt:delete',
		info: 'ledger:ai-prompt:info',
		list: 'ledger:ai-prompt:list',
		page: 'ledger:ai-prompt:page',
		summary: 'ledger:ai-prompt:summary',
		byCode: 'ledger:ai-prompt:by-code'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/ai-prompt');
	}

	async summary(data?: Record<string, any>): Promise<LedgerAiPromptSummary> {
		return this.request({
			url: '/summary',
			method: 'POST',
			data
		});
	}

	async byCode(promptCode: string): Promise<LedgerAiPromptItem> {
		return this.request({
			url: '/by-code',
			method: 'GET',
			params: { promptCode }
		});
	}
}

export const accountTypeService = new LedgerAccountTypeService();
export const accountService = new LedgerAccountService();
export const categoryService = new LedgerCategoryService();
export const iconService = new LedgerIconService();
export const recordService = new LedgerRecordService();
export const transferService = new LedgerTransferService();
export const reminderService = new LedgerReminderService();
export const messageService = new LedgerMessageService();
export const messageUserService = new LedgerMessageUserService();
export const wishService = new LedgerWishService();
export const wishVaultService = new LedgerWishVaultService();
export const wishAiRecordService = new LedgerWishAiRecordService();
export const recordAiLogService = new LedgerRecordAiLogService();
export const aiPromptService = new LedgerAiPromptService();

export default class LedgerService extends BaseService {
	constructor() {
		super('ledger');
	}
}
