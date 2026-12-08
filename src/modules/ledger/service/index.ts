import { BaseService } from '/@/hpwtop/service';
import { checkPerm } from '/$/base';

export interface LedgerAccountTypeItem {
	id?: number;
	userId?: number;
	userName?: string;
	ledgerId?: number;
	ledgerShortName?: string;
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
	ledgerShortName?: string;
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
	userName?: string;
	ledgerId?: number;
	ledgerShortName?: string;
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
	ledgerShortName?: string;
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
	ledgerShortName?: string;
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
	userName?: string;
	ledgerId?: number;
	ledgerShortName?: string;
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
	ledgerShortName?: string;
	wishName?: string;
	productUrl?: string;
	coverUrl?: string;
	sourceType?: 'manual' | 'link_parse' | 'ai_photo';
	categoryCode?: string;
	wishTag?: string;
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
	isPriority?: boolean;
	declaration?: string;
	status?: 1 | 2 | 3 | 4 | 5 | 6;
	achievedAt?: string | null;
	purchasedAt?: string | null;
	sortOrder?: number;
	links?: LedgerWishLinkItem[];
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerWishLinkItem {
	id?: number;
	userId?: number;
	wishId?: number;
	platformCode?: string;
	platformName?: string;
	productUrl?: string;
	shareText?: string;
	productTitle?: string;
	shopName?: string;
	specDesc?: string;
	currencyCode?: string;
	price?: number | null;
	originalPrice?: number | null;
	lowestPrice?: number | null;
	priceUpdatedAt?: string | null;
	isPrimary?: boolean;
	sortOrder?: number;
	status?: 0 | 1;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerWishLinkParseResult {
	platformCode?: string;
	platformName?: string;
	productUrl?: string;
	resolvedUrl?: string;
	shareText?: string;
	wishName?: string;
	productTitle?: string;
	coverUrl?: string;
	targetAmount?: number | null;
	originalPrice?: number | null;
	currencyCode?: string;
	categoryCode?: string;
	wishTag?: string;
	priority?: 1 | 2 | 3;
	shopName?: string;
	specDesc?: string;
	declaration?: string;
	sourceType?: 'link_parse';
	parseMode?: 'full' | 'html_only' | 'ai_text' | 'text_only';
	parseMessage?: string;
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
		summary: 'ledger:wish:summary',
		infoWithLinks: 'ledger:wish:info-with-links',
		saveWithLinks: 'ledger:wish:save-with-links',
		parseLink: 'ledger:wish:add'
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

	async infoWithLinks(params: { id: number }): Promise<LedgerWishItem> {
		return this.request({
			url: '/info-with-links',
			method: 'GET',
			params
		});
	}

	async saveWithLinks(data: LedgerWishItem): Promise<{ id: number }> {
		return this.request({
			url: '/save-with-links',
			method: 'POST',
			data
		});
	}

	async parseLink(data: {
		rawText: string;
		categoryOptions?: string[];
		wishTagOptions?: string[];
		saveCoverToCos?: boolean;
	}): Promise<LedgerWishLinkParseResult> {
		return this.request({
			url: '/parse-link',
			method: 'POST',
			data
		});
	}

	async wallpapers(): Promise<{
		categories: LedgerWallpaperCategory[];
		items: LedgerWallpaperItem[];
	}> {
		return this.request({
			url: '/wallpapers',
			method: 'GET'
		});
	}
}

export interface LedgerWallpaperCategory {
	id: number;
	parentId?: number;
	name: string;
	code?: string;
	count: number;
}

export interface LedgerWallpaperItem {
	id: number;
	classifyId: number;
	classifyName?: string;
	title?: string;
	name?: string;
	url: string;
	type?: string;
}

class LedgerWishLinkService extends BaseService {
	permission = {
		add: 'ledger:wish-link:add',
		update: 'ledger:wish-link:update',
		delete: 'ledger:wish-link:delete',
		info: 'ledger:wish-link:info',
		list: 'ledger:wish-link:list',
		page: 'ledger:wish-link:page'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/wish-link');
	}
}

export interface LedgerWishVaultItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	ledgerShortName?: string;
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
	ledgerShortName?: string;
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
		summary: 'ledger:wish-ai-record:summary',
		adopt: 'ledger:wish-ai-record:add',
		recognize: 'ledger:wish-ai-record:add'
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

	async recognize(data: {
		id?: number;
		imageUrls: string[];
		ledgerId?: number;
		promptCode?: string;
		modelName?: string;
	}): Promise<LedgerWishAiRecordItem> {
		return this.request({
			url: '/recognize',
			method: 'POST',
			data
		});
	}

	async adopt(id: number): Promise<{ wishId: number }> {
		return this.request({ url: '/adopt', method: 'POST', data: { id } });
	}
}

export interface LedgerRecordAiLogItem {
	id?: number;
	userId?: number;
	ledgerId?: number;
	ledgerShortName?: string;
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
		id?: number;
		imageUrl?: string;
		imageUrls?: string[];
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

export interface LedgerDashboardKpi {
	totalUserCount: number;
	activeUserCount: number;
	accountCount: number;
	totalNetWorth: number;
	totalAssets: number;
	totalLiabilities: number;
	monthExpense: number;
	monthIncome: number;
	monthNet: number;
	lastMonthExpense: number;
	lastMonthIncome: number;
	totalRecordCount: number;
	monthRecordCount: number;
	todayRecordCount: number;
	wishTotalCount: number;
	wishInProgressCount: number;
	wishAchievedCount: number;
	wishPriorityCount: number;
	wishTargetTotal: number;
	wishSavedTotal: number;
	aiTotalCalls: number;
	aiAdoptedCount: number;
	activeReminderCount: number;
	unreadMessageCount: number;
}

export interface LedgerDashboardTrendItem {
	month: string;
	expense: number;
	income: number;
	net: number;
	recordCount: number;
}

export interface LedgerDashboardDailyTrendItem {
	date: string;
	expense: number;
	income: number;
	recordCount: number;
}

export interface LedgerDashboardSourceStatItem {
	sourceType: string;
	label: string;
	count: number;
	amount: number;
	ratio: number;
}

export interface LedgerDashboardCategoryItem {
	categoryId: number;
	categoryName: string;
	amount: number;
	count: number;
	ratio: number;
	color: string;
}

export interface LedgerDashboardWishStatusItem {
	status: number;
	label: string;
	count: number;
	targetAmount: number;
	savedAmount: number;
}

export interface LedgerDashboardAccountItem {
	id: number;
	accountName: string;
	institutionName?: string;
	subtitle?: string;
	badgeText?: string;
	currentBalance: number;
	currencyCode: string;
	themeColor: string;
	isDefault: boolean;
	includeInNetWorth: boolean;
}

export interface LedgerDashboardWishItem {
	id: number;
	wishName: string;
	coverUrl?: string;
	wishTag?: string;
	categoryCode?: string;
	status: number;
	priority?: number;
	isPriority: boolean;
	isPinnedHome: boolean;
	targetAmount: number;
	savedAmount: number;
	progress: number;
}

export interface LedgerDashboardUserRankItem {
	userId: number;
	userName: string;
	recordCount: number;
	monthExpense: number;
	monthIncome: number;
	wishCount: number;
	netWorth: number;
}

export interface LedgerDashboardRecentRecordItem {
	id: number;
	userId: number;
	userName: string;
	direction: number;
	amount: number;
	currencyCode: string;
	categoryName: string;
	accountName: string;
	recordDate: string;
	recordTime: string;
	sourceType: string;
	remark: string;
}

export interface LedgerDashboardAiSummary {
	billOcrTotal: number;
	billOcrSuccess: number;
	billOcrAdopted: number;
	wishAiTotal: number;
	wishAiSuccess: number;
	wishAiAdopted: number;
	avgCostMs: number;
}

export interface LedgerDashboardOverview {
	viewType: 'admin' | 'personal';
	currentUserName: string;
	roleNames: string[];
	statMonth: string;
	kpi: LedgerDashboardKpi;
	monthlyTrend: LedgerDashboardTrendItem[];
	dailyTrend?: LedgerDashboardDailyTrendItem[];
	expenseCategories: LedgerDashboardCategoryItem[];
	incomeCategories: LedgerDashboardCategoryItem[];
	recordSourceStats?: LedgerDashboardSourceStatItem[];
	wishStatusDistribution: LedgerDashboardWishStatusItem[];
	accounts: LedgerDashboardAccountItem[];
	featuredWishes: LedgerDashboardWishItem[];
	userRanking: LedgerDashboardUserRankItem[];
	recentRecords: LedgerDashboardRecentRecordItem[];
	aiSummary: LedgerDashboardAiSummary;
}

export interface LedgerFamilyBookMeta {
	ledgerId: number;
	bookName: string;
	status: 'active' | 'archived' | string;
	currencyCode: string;
	ownerName: string;
	myRole: string;
	memberCount: number;
	activeMemberCount: number;
}

export interface LedgerFamilyBookOption {
	ledgerId: number;
	bookName: string;
	status: string;
	myRole: string;
}

export interface LedgerFamilyKpi {
	memberCount: number;
	activeMemberCount: number;
	accountCount: number;
	totalNetWorth: number;
	totalAssets: number;
	totalLiabilities: number;
	monthExpense: number;
	monthIncome: number;
	monthNet: number;
	lastMonthExpense: number;
	lastMonthIncome: number;
	savingRate: number;
	avgExpensePerMember: number;
	monthRecordCount: number;
	todayRecordCount: number;
	totalRecordCount: number;
	wishTotalCount: number;
	wishInProgressCount: number;
	wishAchievedCount: number;
	wishTargetTotal: number;
	wishSavedTotal: number;
}

export interface LedgerFamilyMemberStatItem {
	userId: number;
	memberName: string;
	role: string;
	isGuardian: boolean;
	monthExpense: number;
	expenseRatio: number;
	monthIncome: number;
	incomeRatio: number;
	monthNet: number;
	monthRecordCount: number;
	totalRecordCount: number;
	accountCount: number;
	wishCount: number;
}

export interface LedgerFamilyAccountItem {
	id: number;
	accountName: string;
	ownerName: string;
	institutionName?: string;
	subtitle?: string;
	currentBalance: number;
	currencyCode: string;
	themeColor: string;
	isDefault: boolean;
	includeInNetWorth: boolean;
}

export interface LedgerFamilyWishItem {
	id: number;
	wishName: string;
	ownerName: string;
	coverUrl?: string;
	status: number;
	targetAmount: number;
	savedAmount: number;
	progress: number;
	isPriority: boolean;
	isPinnedHome: boolean;
}

export interface LedgerFamilyDashboardOverview {
	hasFamilyBook: boolean;
	statMonth: string;
	book?: LedgerFamilyBookMeta | null;
	availableBooks: LedgerFamilyBookOption[];
	kpi?: LedgerFamilyKpi | null;
	monthlyTrend: LedgerDashboardTrendItem[];
	dailyTrend: LedgerDashboardDailyTrendItem[];
	memberStats: LedgerFamilyMemberStatItem[];
	expenseCategories: LedgerDashboardCategoryItem[];
	incomeCategories: LedgerDashboardCategoryItem[];
	recordSourceStats: LedgerDashboardSourceStatItem[];
	accounts: LedgerFamilyAccountItem[];
	featuredWishes: LedgerFamilyWishItem[];
	recentRecords: LedgerDashboardRecentRecordItem[];
}

class LedgerDashboardService extends BaseService {
	constructor() {
		super('ledger/dashboard');
	}

	async overview(params?: { month?: string }): Promise<LedgerDashboardOverview> {
		return this.request({
			url: '/overview',
			method: 'GET',
			params
		});
	}

	async familyOverview(params?: {
		ledgerId?: number | string;
		month?: string;
	}): Promise<LedgerFamilyDashboardOverview> {
		return this.request({
			url: '/family-overview',
			method: 'GET',
			params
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
export const wishLinkService = new LedgerWishLinkService();
export const wishVaultService = new LedgerWishVaultService();
export const wishAiRecordService = new LedgerWishAiRecordService();
export const recordAiLogService = new LedgerRecordAiLogService();
export const aiPromptService = new LedgerAiPromptService();
export interface LedgerAppReleaseItem {
	id?: number;
	appName?: string;
	version?: string;
	versionCode?: number;
	platform?: string;
	platformName?: string;
	platformDesc?: string;
	packageFormat?: string;
	fileName?: string;
	fileSize?: number;
	fileSizeText?: string;
	downloadUrl?: string;
	sha256?: string;
	releaseNotes?: string;
	releaseDate?: string;
	isForce?: boolean;
	isLatest?: boolean;
	status?: number;
	downloadCount?: number;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
}

class LedgerAppReleaseService extends BaseService {
	constructor() {
		super('ledger/app-release');
	}

	setLatest(id: number) {
		return this.request({
			url: '/set-latest',
			method: 'POST',
			data: { id }
		});
	}

	upload(file: File, onProgress?: (percent: number) => void) {
		const formData = new FormData();
		formData.append('file', file);
		return this.request<{
			url: string;
			fileName: string;
			fileSize: number;
			fileSizeText: string;
			packageFormat: string;
			sha256: string;
		}>({
			url: '/upload',
			method: 'POST',
			data: formData,
			headers: {
				'Content-Type': 'multipart/form-data'
			},
			timeout: 300000,
			onUploadProgress(event: any) {
				if (onProgress && event?.total) {
					onProgress(Math.min(99, Math.round((event.loaded * 100) / event.total)));
				}
			}
		});
	}
}

export interface LedgerBadgeItem {
	id?: number;
	badgeCode?: string;
	badgeName?: string;
	category?: 'record' | 'streak' | 'budget' | 'asset' | 'wish' | 'family' | 'ai';
	tier?: 1 | 2 | 3 | 4;
	description?: string;
	ruleCode?: string;
	targetValue?: number;
	unit?: string;
	platformScope?: 'all' | 'app' | 'web';
	icon?: string;
	iconColor?: string;
	iconBgColor?: string;
	rewardText?: string;
	sortOrder?: number;
	isSystem?: boolean;
	status?: 0 | 1;
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface LedgerBadgeSummary {
	totalCount: number;
	enabledCount: number;
	disabledCount: number;
	systemCount: number;
	categoryCounts: Record<string, number>;
}

class LedgerBadgeService extends BaseService {
	permission = {
		add: 'ledger:badge:add',
		update: 'ledger:badge:update',
		delete: 'ledger:badge:delete',
		info: 'ledger:badge:info',
		list: 'ledger:badge:list',
		page: 'ledger:badge:page',
		summary: 'ledger:badge:summary'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/badge');
	}

	async summary(): Promise<LedgerBadgeSummary> {
		return this.request({
			url: '/summary',
			method: 'GET'
		});
	}
}

export interface LedgerBadgeUserItem {
	id?: number;
	ledgerId?: number;
	ledgerShortName?: string;
	userId?: number;
	userName?: string;
	badgeId?: number;
	currentValue?: number;
	targetValue?: number;
	progressPercent?: number;
	isUnlocked?: boolean;
	unlockedAt?: string | null;
	isWorn?: boolean;
	grantSource?: 'auto' | 'manual';
	remark?: string;
	createdAt?: string;
	updatedAt?: string;
	badgeCode?: string;
	badgeName?: string;
	badgeCategory?: string;
	badgeTier?: number;
	badgeUnit?: string;
	badgeDescription?: string;
	badgeIcon?: string;
	badgeIconColor?: string;
	badgeIconBgColor?: string;
}

export interface LedgerBadgeEvaluateResult {
	userId: number;
	ledgerId: number;
	evaluatedCount: number;
	unlockedCount: number;
	newlyUnlockedCount: number;
	newlyUnlockedNames: string[];
}

class LedgerBadgeUserService extends BaseService {
	permission = {
		add: 'ledger:badge-user:add',
		update: 'ledger:badge-user:update',
		delete: 'ledger:badge-user:delete',
		info: 'ledger:badge-user:info',
		list: 'ledger:badge-user:list',
		page: 'ledger:badge-user:page',
		evaluate: 'ledger:badge-user:evaluate',
		wear: 'ledger:badge-user:wear'
	};

	_permission = createPermissionProxy(this.permission);

	constructor() {
		super('ledger/badge-user');
	}

	async evaluate(data?: { userId?: number; ledgerId?: number }): Promise<LedgerBadgeEvaluateResult> {
		return this.request({
			url: '/evaluate',
			method: 'POST',
			data: data || {}
		});
	}

	async wear(id: number, isWorn = true): Promise<void> {
		return this.request({
			url: '/wear',
			method: 'POST',
			data: { id, isWorn }
		});
	}
}

export const dashboardService = new LedgerDashboardService();
export const appReleaseService = new LedgerAppReleaseService();
export const badgeService = new LedgerBadgeService();
export const badgeUserService = new LedgerBadgeUserService();

export default class LedgerService extends BaseService {
	constructor() {
		super('ledger');
	}
}
