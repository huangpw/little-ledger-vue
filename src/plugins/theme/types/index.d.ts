declare interface Theme {
	color?: string;
	name?: string;
	dark?: boolean;
	mode?: 'auto' | 'light' | 'dark';
	isGroup?: boolean;
	transition?: string;
	sidebarColor?: 'white' | 'original';
}
