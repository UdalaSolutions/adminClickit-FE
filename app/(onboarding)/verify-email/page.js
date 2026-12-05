'use client';

import { useState, useEffect } from 'react';
import { validateOtp } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import OtpForm, { OTP_LENGTH, maskEmail } from '../../components/onboarding/OtpForm';

// Forgot-password flow: confirm the code, then choose a new password
const VerifyEmail = () => {
	const [email, setEmail] = useState('');

	useEffect(() => {
		setEmail(sessionStorage.getItem('pendingEmail') || '');
	}, []);

	const handleVerify = async (code) => {
		await validateOtp(email, code);
		window.location.href = '/confirm-password';
	};

	return (
		<AuthShell
			backHref='/forgot-password'
			title='Check your email'
			subtitle={
				<>
					Enter the {OTP_LENGTH}-digit code we sent to{' '}
					<span className='font-semibold text-[#1A1A1A]'>{maskEmail(email)}</span>.
				</>
			}>
			<OtpForm
				email={email}
				onVerify={handleVerify}
				submitText='Continue'
			/>
		</AuthShell>
	);
};

export default VerifyEmail;
