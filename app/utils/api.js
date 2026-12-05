// All calls go through the Next.js rewrite in next.config.mjs (/api/* -> backend).
const BASE_URL = '';

export function getToken() {
	if (typeof window === 'undefined') return null;
	return localStorage.getItem('token');
}

// Endpoints the backend leaves open. They never get the token, so an
// expired one left in storage can't block signing in or signing up.
const PUBLIC_PATHS = [
	'/api/user/login',
	'/api/user/otp/generate',
	'/api/user/otp/validate',
];
// Open, but also used by a signed-in admin to create sub-admins: the token
// is sent when the session is valid, and a 401 here never forces sign-out.
const OPTIONAL_AUTH_PATHS = ['/api/user/register'];
const matches = (list, path) => list.some((p) => path.startsWith(p));
const isPublic = (path) => matches(PUBLIC_PATHS, path);

// Token missing, expired or rejected: clear the session and go to sign-in
let redirecting = false;
function handleUnauthorized() {
	if (typeof window === 'undefined' || redirecting) return;
	redirecting = true;
	logout();
	try {
		sessionStorage.setItem('authMessage', 'Your session has expired. Please sign in again.');
	} catch {}
	window.location.replace('/signin');
}

// Backend wraps every response as { data, successfully }.
// On failure `data` is usually the error message string.
async function request(path, options = {}) {
	const optional = matches(OPTIONAL_AUTH_PATHS, path);
	const isOpen = isPublic(path) || optional;
	const token = isPublic(path)
		? null
		: optional
			? hasValidSession()
				? getToken()
				: null
			: getToken();
	const res = await fetch(`${BASE_URL}${path}`, {
		...options,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...options.headers,
		},
	});

	if (!isOpen && (res.status === 401 || res.status === 403)) {
		handleUnauthorized();
		throw new Error('Your session has expired. Please sign in again.');
	}

	const json = await res.json().catch(() => ({}));

	if (!res.ok || json.successfully === false) {
		const msg =
			(typeof json.data === 'string' && json.data) ||
			json.message ||
			json.error ||
			`HTTP ${res.status}`;
		throw new Error(msg);
	}

	return json;
}

export const api = {
	get: (path) => request(path),
	post: (path, body) =>
		request(path, {
			method: 'POST',
			...(body !== undefined ? { body: JSON.stringify(body) } : {}),
		}),
	put: (path, body) =>
		request(path, { method: 'PUT', body: JSON.stringify(body) }),
	delete: (path) => request(path, { method: 'DELETE' }),
};

// GET list endpoints are paged (page is 0-based):
//   { data: { <key>: [...], page, size, totalElements, totalPages } }
const PAGE_SIZE = 100;
const MAX_PAGES = 100; // safety stop: 10,000 rows
const PARALLEL = 4;

async function getPage(path, key, page, size) {
	const sep = path.includes('?') ? '&' : '?';
	const json = await api.get(`${path}${sep}page=${page}&size=${size}`);
	const d = json.data || {};
	return {
		items: Array.isArray(d[key]) ? d[key] : [],
		totalPages: typeof d.totalPages === 'number' ? d.totalPages : 1,
		size: typeof d.size === 'number' && d.size > 0 ? d.size : size,
	};
}

// Fetches every page and returns one combined list, so tables can search,
// filter and export across all rows. Later pages load a few at a time.
export async function getList(path, key) {
	const first = await getPage(path, key, 0, PAGE_SIZE);
	const total = Math.min(first.totalPages, MAX_PAGES);
	if (total <= 1) return first.items;

	// Use the size the backend actually applied, in case it caps it
	const pages = Array.from({ length: total - 1 }, (_, i) => i + 1);
	const rest = [];
	for (let i = 0; i < pages.length; i += PARALLEL) {
		const batch = await Promise.all(
			pages.slice(i, i + PARALLEL).map((p) => getPage(path, key, p, first.size)),
		);
		batch.forEach((b) => rest.push(...b.items));
	}
	return [...first.items, ...rest];
}

// POST /api/user/otp/generate — body is the raw email string, NOT { email }
export function sendOtp(email) {
	return api.post('/api/user/otp/generate', email);
}

// POST /api/user/otp/validate?recipient=&code=
// A wrong code still returns 200 with data:false, so check the value.
export async function validateOtp(email, code) {
	const json = await api.post(
		`/api/user/otp/validate?recipient=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`,
	);
	if (json.data !== true) throw new Error('Invalid or expired code');
	return true;
}

// Read the claims inside a JWT (no verification — display only)
function decodeJwt(token) {
	try {
		const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
		return JSON.parse(decodeURIComponent(escape(atob(part))));
	} catch {
		return {};
	}
}

// True when a token is stored and its `exp` claim (if any) is still ahead
export function hasValidSession() {
	const token = getToken();
	if (!token) return false;
	const { exp } = decodeJwt(token);
	return typeof exp !== 'number' || exp * 1000 > Date.now();
}

// `profile` lets signup pass the names the user just typed
export async function login(email, password, profile = {}) {
	const json = await api.post('/api/user/login', { email, password });
	const d = json.data;
	const token =
		typeof d === 'string'
			? d
			: d?.token ||
				d?.accessToken ||
				d?.access_token ||
				d?.jwt ||
				d?.jwtToken ||
				d?.data?.token ||
				json.token ||
				null;

	// Every other endpoint needs the JWT, so a login without one is a failure
	if (!token) {
		throw new Error('Signed in, but no access token came back. Please contact support.');
	}

	if (typeof window !== 'undefined') {
		localStorage.setItem('token', token);

		// The backend's user records have no names, so collect from every source
		const fromRes = (typeof d === 'object' && (d?.user || d)) || {};
		const claims = token ? decodeJwt(token) : {};
		const known = getNameBook()[email.toLowerCase()] || {};
		const user = {
			email,
			firstName:
				profile.firstName || fromRes.firstName || claims.firstName || known.firstName || '',
			lastName:
				profile.lastName || fromRes.lastName || claims.lastName || known.lastName || '',
			role:
				fromRes.userRole || claims.userRole || claims.role || profile.userRole || 'SUPER_ADMIN',
		};
		localStorage.setItem('user', JSON.stringify(user));
		if (user.firstName) rememberName(email, user);
	}
	return json;
}

// Names typed at signup, kept per email so a later sign-in can show them
function getNameBook() {
	try {
		return JSON.parse(localStorage.getItem('userNames') || '{}');
	} catch {
		return {};
	}
}
function rememberName(email, { firstName, lastName }) {
	try {
		const book = getNameBook();
		book[email.toLowerCase()] = { firstName, lastName };
		localStorage.setItem('userNames', JSON.stringify(book));
	} catch {}
}

// GET /api/dashboard?period=DAILY|WEEKLY|MONTHLY
// The backend works out who is asking from the JWT, so no user id is sent.
export async function getDashboard(period = 'WEEKLY') {
	const json = await api.get(`/api/dashboard?${new URLSearchParams({ period })}`);
	return json.data || {};
}

// Merge changes into the signed-in user and tell the header to re-render
export function updateCurrentUser(changes) {
	if (typeof window === 'undefined') return null;
	const user = { ...(getCurrentUser() || {}), ...changes };
	localStorage.setItem('user', JSON.stringify(user));
	if (user.email && (user.firstName || user.lastName)) rememberName(user.email, user);
	window.dispatchEvent(new Event('user-updated'));
	return user;
}

// The backend has no logout endpoint, so signing out just clears the session
export function logout() {
	if (typeof window === 'undefined') return;
	localStorage.removeItem('token');
	localStorage.removeItem('user');
	sessionStorage.removeItem('pendingEmail');
	sessionStorage.removeItem('pendingSignup');
}

export function getCurrentUser() {
	if (typeof window === 'undefined') return null;
	try {
		return JSON.parse(localStorage.getItem('user') || 'null');
	} catch {
		return null;
	}
}

// "Jane Doe" -> { name: "Jane Doe", initials: "JD" }; falls back to the email
export function displayName(user) {
	if (!user) return { name: 'Admin', initials: 'A' };
	const full = `${user.firstName || ''} ${user.lastName || ''}`.trim();
	const name =
		full ||
		(user.email || 'Admin')
			.split('@')[0]
			.split(/[._-]+/)
			.filter(Boolean)
			.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
			.join(' ');
	const initials = name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w.charAt(0).toUpperCase())
		.join('');
	return { name, initials: initials || 'A' };
}
