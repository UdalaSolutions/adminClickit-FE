'use client';

import { useEffect, useState } from 'react';
import { hasValidSession, logout } from '../../utils/api';

// Wraps signed-in pages. With no token, or an expired one, it clears the
// session and sends the user to sign-in before any request is made.
export default function RequireAuth({ children }) {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		if (hasValidSession()) {
			setReady(true);
			return;
		}
		const hadSession = !!localStorage.getItem('token');
		logout();
		if (hadSession) {
			try {
				sessionStorage.setItem(
					'authMessage',
					'Your session has expired. Please sign in again.',
				);
			} catch {}
		}
		window.location.replace('/signin');
	}, []);

	if (!ready) {
		return (
			<div className='min-h-screen flex items-center justify-center bg-background'>
				<div className='h-8 w-8 rounded-full border-2 border-[#FAAA32] border-t-transparent animate-spin' />
			</div>
		);
	}

	return children;
}
