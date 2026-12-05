'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { sendOtp } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import AuthInput from '../../components/onboarding/AuthInput';
import { AuthButton, AuthError } from '../../components/onboarding/AuthParts';

const ForgotPassword = () => {
	const [email, setEmail] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const isFormValid = email.trim() !== '';

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!isFormValid || isLoading) return;
		setIsLoading(true);
		setError('');
		try {
			await sendOtp(email.trim());
			sessionStorage.setItem('pendingEmail', email.trim());
			window.location.href = '/verify-email';
		} catch (err) {
			setError(err.message || 'Failed to send reset email. Please try again.');
			setIsLoading(false);
		}
	};

	return (
		<AuthShell
			backHref='/signin'
			title='Forgot password?'
			subtitle='Enter the email you sign in with and we will send you a code to reset your password.'>
			<form
				onSubmit={handleSubmit}
				noValidate
				className='space-y-5'>
				<AuthInput
					label='Email address'
					name='email'
					type='email'
					icon={Mail}
					autoComplete='email'
					placeholder='you@company.com'
					value={email}
					onChange={(e) => {
						setEmail(e.target.value);
						if (error) setError('');
					}}
					autoFocus
				/>

				<AuthError>{error}</AuthError>

				<AuthButton
					disabled={!isFormValid || isLoading}
					loading={isLoading}
					loadingText='Sending code...'>
					Send code
				</AuthButton>

				<p className='text-center text-sm text-[#999999]'>
					Remembered it?{' '}
					<Link
						href='/signin'
						className='font-semibold text-[#1A1A1A] hover:text-[#FAAA32] transition-colors'>
						Back to sign in
					</Link>
				</p>
			</form>
		</AuthShell>
	);
};

export default ForgotPassword;
