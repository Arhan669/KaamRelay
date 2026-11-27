export function verificationState(record: { verification_status: string; verified_at: string | null }, now = Date.now()) {
 if (record.verification_status === 'unknown' || !record.verified_at) return 'unknown';
 if (record.verification_status === 'outdated' || now - Date.parse(record.verified_at) > 24 * 60 * 60 * 1000) return 'outdated';
 return 'confirmed';
}
export function isVerbalConfirmation(text: string) {
 return /^(yes|yes confirm|confirm|confirm appointment|book it|हो|होय|हो करा|होय करा|हाँ|हां|हाँ पुष्टि करें|હા|હા કરો)[.!।\s]*$/iu.test(text.trim());
}
export const languages = ['Assamese','Bengali','Bodo','Dogri','Gujarati','Hindi','Kannada','Kashmiri','Konkani','Maithili','Malayalam','Manipuri','Marathi','Nepali','Odia','Punjabi','Sanskrit','Santali','Sindhi','Tamil','Telugu','Urdu'];
export function isConversationLanguage(value: unknown): value is string { return typeof value === 'string' && ['Auto', 'English', ...languages].includes(value); }
export function validateLocation(value: string) {
 const location=value.normalize('NFKC').trim();
 if (!location || location.length>100) return { valid:false, error:'Enter an area name or a six-digit Indian PIN code.' } as const;
 if (/\d/.test(location) && !/^[1-9]\d{5}$/.test(location)) return { valid:false, error:'Indian PIN codes must contain six digits and cannot start with zero.' } as const;
 return { valid:true, location, kind:/^[1-9]\d{5}$/.test(location)?'pin':'area' } as const;
}
export function matchesLocation(facility: {area:string;postal_code?:string|null}, value:string) {
 const checked=validateLocation(value); if(!checked.valid)return false;
 return checked.kind==='pin'?facility.postal_code===checked.location:facility.area.toLocaleLowerCase().includes(checked.location.toLocaleLowerCase());
}
export const slots = ['09:30 AM','10:30 AM','11:30 AM'];
export function tomorrowISO() { const d = new Date(); d.setDate(d.getDate()+1); return new Intl.DateTimeFormat('en-CA',{ timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit' }).format(d); }
export function pageHead(title: string, description: string) { return { meta:[{title: `${title} · Awaaz He Pehchan`},{name:'description',content:description},{property:'og:title',content:`${title} · Awaaz He Pehchan`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }; }
