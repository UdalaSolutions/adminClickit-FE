'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User } from 'lucide-react';
import { sendOtp } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import AuthInput from '../../components/onboarding/AuthInput';
import {
	AuthButton,
	AuthError,
	PasswordRules,
	isStrongPassword,
} from '../../components/onboarding/AuthParts';

const Signup = () => {
	const router = useRouter();
	const [formData, setFormData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		password: '',
		confirmPassword: '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const passwordsMatch =
		formData.confirmPassword !== '' && formData.password === formData.confirmPassword;
	const mismatch = formData.confirmPassword !== '' && !passwordsMatch;

	const isFormValid =
		formData.firstName.trim() !== '' &&
		formData.lastName.trim() !== '' &&
		formData.email.trim() !== '' &&
		isStrongPassword(formData.password) &&
		passwordsMatch;

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
		if (error) setError('');
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!isFormValid || isLoading) return;
		setIsLoading(true);
		setError('');
		try {
			const email = formData.email.trim();
			// Step 1: send the email string to the backend to get an OTP.
			// The account is only registered after the code is verified.
			await sendOtp(email);
			sessionStorage.setItem('pendingEmail', email);
			sessionStorage.setItem(
				'pendingSignup',
				JSON.stringify({
					firstName: formData.firstName.trim(),
					lastName: formData.lastName.trim(),
					email,
					password: formData.password,
					userRole: 'SUPER_ADMIN',
				}),
			);
			router.push('/email-verification');
		} catch (err) {
			setError(err.message || 'Failed to send verification code. Please try again.');
			setIsLoading(false);
		}
	};

	return (
		<AuthShell
			title='Create your account'
			subtitle='We will send a code to your email to confirm it.'>
			<form
				onSubmit={handleSubmit}
				noValidate
				className='space-y-5'>
				<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
					<AuthInput
						label='First name'
						name='firstName'
						icon={User}
						autoComplete='given-name'
						placeholder='John'
						value={formData.firstName}
						onChange={handleChange}
					/>
					<AuthInput
						label='Last name'
						name='lastName'
						autoComplete='family-name'
						placeholder='Brown'
						value={formData.lastName}
						onChange={handleChange}
					/>
				</div>

				<AuthInput
					label='Email address'
					name='email'
					type='email'
					icon={Mail}
					autoComplete='email'
					placeholder='you@company.com'
					value={formData.email}
					onChange={handleChange}
				/>

				<div>
					<AuthInput
						label='Password'
						name='password'
						type='password'
						icon={Lock}
						autoComplete='new-password'
						placeholder='Create a password'
						value={formData.password}
						onChange={handleChange}
					/>
					<PasswordRules password={formData.password} />
				</div>

				<AuthInput
					label='Confirm password'
					name='confirmPassword'
					type='password'
					icon={Lock}
					autoComplete='new-password'
					placeholder='Re-enter your password'
					value={formData.confirmPassword}
					onChange={handleChange}
					error={mismatch ? 'Passwords do not match' : ''}
				/>

				<AuthError>{error}</AuthError>

				<AuthButton
					disabled={!isFormValid || isLoading}
					loading={isLoading}
					loadingText='Sending code...'>
					Create account
				</AuthButton>

				<p className='text-center text-sm text-[#999999]'>
					Already have an account?{' '}
					<Link
						href='/signin'
						className='font-semibold text-[#1A1A1A] hover:text-[#FAAA32] transition-colors'>
						Sign in
					</Link>
				</p>
			</form>
		</AuthShell>
	);
};

export default Signup;
