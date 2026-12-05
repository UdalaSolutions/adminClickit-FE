'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Mail, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import { login } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import AuthInput from '../../components/onboarding/AuthInput';
import { AuthButton, AuthError } from '../../components/onboarding/AuthParts';

const Signin = () => {
	const [formData, setFormData] = useState({ email: '', password: '' });
	const [error, setError] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	// Sent here because the session expired (set in utils/api.js)
	useEffect(() => {
		try {
			const msg = sessionStorage.getItem('authMessage');
			if (msg) {
				sessionStorage.removeItem('authMessage');
				toast.info(msg);
			}
		} catch {}
	}, []);

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
		if (error) setError('');
	};

	const isFormValid = formData.email.trim() !== '' && formData.password.trim() !== '';

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!isFormValid || isLoading) return;
		setIsLoading(true);
		setError('');
		try {
			await login(formData.email.trim(), formData.password);
			window.location.href = '/dashboard';
		} catch (err) {
			setError(err.message || 'Invalid credentials');
			setIsLoading(false);
		}
	};

	return (
		<AuthShell
			title='Welcome back'
			subtitle='Sign in to the Clickit admin console.'>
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
					value={formData.email}
					onChange={handleChange}
					autoFocus
				/>

				<div>
					<AuthInput
						label='Password'
						name='password'
						type='password'
						icon={Lock}
						autoComplete='current-password'
						placeholder='Enter your password'
						value={formData.password}
						onChange={handleChange}
					/>
					<div className='mt-2 flex justify-end'>
						<Link
							href='/forgot-password'
							className='text-sm font-medium text-[#FAAA32] hover:text-[#E0921A] transition-colors'>
							Forgot password?
						</Link>
					</div>
				</div>

				<AuthError>{error}</AuthError>

				<AuthButton
					disabled={!isFormValid || isLoading}
					loading={isLoading}
					loadingText='Signing in...'>
					Sign in
				</AuthButton>

				<p className='text-center text-sm text-[#999999]'>
					Don&apos;t have an account?{' '}
					<Link
						href='/signup'
						className='font-semibold text-[#1A1A1A] hover:text-[#FAAA32] transition-colors'>
						Create one
					</Link>
				</p>
			</form>
		</AuthShell>
	);
};

export default Signin;
