import { BaseService } from '/@/hpwtop/service';
export type FamilyRow = Record<string, any>;
export interface LedgerBook {
	id: string;
	name: string;
	short_name?: string;
	book_type: 'personal' | 'family';
	role: string;
	status: string;
	revision: string;
}
export interface ManagedLedgerBook extends LedgerBook {
	owner_id: string;
	owner_name: string;
	currency_code: string;
	is_system?: boolean;
	member_count: string;
	account_count: string;
	record_count: string;
	net_assets: string;
	created_at: string;
}
export interface FamilyMember {
	approval_status: string;
	is_guardian: boolean;
	approved_by: string | null;
	approved_at: string | null;
	id: string;
	user_id: string;
	username: string;
	display_name: string;
	role: string;
	status: string;
}
class FamilyService extends BaseService {
	constructor() {
		super('ledger/book');
	}
	books() {
		return this.request<{
			actorId: string;
			isAdmin?: boolean;
			isAllDataScope?: boolean;
			applications: { id: string; name: string; approval_status: string }[];
			personal: LedgerBook;
			books: LedgerBook[];
		}>({
			url: '/books'
		});
	}
	presets() {
		return this.request<
			{
				id: string;
				name: string;
				short_name?: string;
				book_type: 'personal' | 'family';
				is_system?: boolean;
			}[]
		>({
			url: '/books/presets'
		});
	}
	management(params: FamilyRow) {
		return this.request<{ list: ManagedLedgerBook[]; total: string }>({
			url: '/books/management',
			params
		});
	}
	create(
		name: string,
		bookType: 'personal' | 'family' = 'family',
		isSystem = false,
		shortName = ''
	) {
		return this.request<{ id: string }>({
			url: '/books',
			method: 'POST',
			data: { name, shortName, bookType, isSystem }
		});
	}
	members(book: string) {
		return this.request<{ role: string; isGuardian: boolean; members: FamilyMember[] }>({
			url: `/books/${book}/members`
		});
	}
	action(book: string, action: string, data: FamilyRow, key?: string) {
		return this.request<FamilyRow>({
			url: `/books/${book}/actions/${action}`,
			method: 'POST',
			data
		});
	}
}
export const familyService = new FamilyService();
