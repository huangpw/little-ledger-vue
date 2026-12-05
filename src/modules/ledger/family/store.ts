import { defineStore } from 'pinia';
import { ref } from 'vue';
import { familyService, type LedgerBook } from './service';
import { useBase } from '/$/base';

export const useFamilyStore = defineStore('family-book', () => {
	const books = ref<LedgerBook[]>([]);
	const currentId = ref('');
	const personalBook = ref<LedgerBook | null>(null);
	const isAdmin = ref(false);
	const isAllDataScope = ref(false);
	const generation = ref(0);
	let userKey = '';
	let loadGeneration = 0;
	let inFlightLoad: Promise<void> | null = null;
	let inFlightKey = '';
	let switchGuard: (() => Promise<boolean>) | undefined;
	function setSwitchGuard(guard?: () => Promise<boolean>) {
		switchGuard = guard;
	}
	async function requestSelect(id: string) {
		if (id === currentId.value) return true;
		if (switchGuard && !(await switchGuard())) return false;
		select(id);
		return true;
	}
	const key = () => `family-book:${useBase().user.info?.id || ''}`;
	async function load(force = false) {
		const requestedKey = key();
		if (!force && inFlightLoad && inFlightKey === requestedKey) {
			return inFlightLoad;
		}
		const request = ++loadGeneration;
		if (userKey !== requestedKey) {
			books.value = [];
			personalBook.value = null;
			currentId.value = '';
			isAdmin.value = false;
			isAllDataScope.value = false;
			generation.value++;
			userKey = requestedKey;
		}
		const task = (async () => {
			try {
				const result = await familyService.books();
				if (key() !== requestedKey || request !== loadGeneration) return;
				books.value = result.books;
				personalBook.value = result.personal;
				isAdmin.value = Boolean(result.isAdmin);
				isAllDataScope.value = Boolean(result.isAllDataScope);
				if (isAllDataScope.value) {
					currentId.value = '';
					return;
				}
				const remembered = localStorage.getItem(requestedKey) || '';
				const familyBooks = books.value.filter(b => b.book_type === 'family');
				if (!familyBooks.some(b => b.id === currentId.value))
					currentId.value = familyBooks.some(b => b.id === remembered) ? remembered : '';
			} finally {
				if (inFlightLoad === task) {
					inFlightLoad = null;
					inFlightKey = '';
				}
			}
		})();
		inFlightLoad = task;
		inFlightKey = requestedKey;
		return task;
	}
	function select(id: string) {
		currentId.value = id;
		generation.value++;
		localStorage.setItem(key(), id);
	}
	function clear() {
		loadGeneration++;
		inFlightLoad = null;
		inFlightKey = '';
		books.value = [];
		personalBook.value = null;
		currentId.value = '';
		isAdmin.value = false;
		isAllDataScope.value = false;
		generation.value++;
		userKey = '';
	}
	return {
		personalBook,
		books,
		currentId,
		isAdmin,
		isAllDataScope,
		generation,
		load,
		select,
		requestSelect,
		setSwitchGuard,
		clear
	};
});
