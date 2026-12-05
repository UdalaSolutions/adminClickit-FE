'use client';

import { useState, useEffect } from 'react';
import { api, validateOtp, login } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import OtpForm, { OTP_LENGTH, maskEmail } from '../../components/onboarding/OtpForm';

// Sign-up flow: confirm the code, then create the account and sign in
const EmailVerification = () => {
	const [email, setEmail] = useState('');

	useEffect(() => {
		setEmail(sessionStorage.getItem('pendingEmail') || '');
	}, []);

	const handleVerify = async (code) => {
		// Step 2: verify the code
		await validateOtp(email, code);

		// Step 3: now create the account, then log in to get a token
		const pending = JSON.parse(sessionStorage.getItem('pendingSignup') || 'null');
		if (!pending) throw new Error('Signup details missing. Please sign up again.');
		await api.post('/api/user/register', pending);
		await login(pending.email, pending.password, pending);

		sessionStorage.removeItem('pendingEmail');
		sessionStorage.removeItem('pendingSignup');
		window.location.href = '/dashboard';
	};

	return (
		<AuthShell
			backHref='/signup'
			title='Verify your email'
			subtitle={
				<>
					Enter the {OTP_LENGTH}-digit code we sent to{' '}
					<span className='font-semibold text-[#1A1A1A]'>{maskEmail(email)}</span>.
				</>
			}>
			<OtpForm
				email={email}
				onVerify={handleVerify}
				submitText='Verify email'
			/>
		</AuthShell>
	);
};

export default EmailVerification;
