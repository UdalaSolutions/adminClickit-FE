'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../../utils/api';
import AuthShell from '../../components/onboarding/AuthShell';
import AuthInput from '../../components/onboarding/AuthInput';
import {
	AuthButton,
	AuthError,
	PasswordRules,
	isStrongPassword,
} from '../../components/onboarding/AuthParts';

// Last step of forgot password
const ConfirmPassword = () => {
	const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const passwordsMatch =
		formData.confirmPassword !== '' && formData.password === formData.confirmPassword;
	const mismatch = formData.confirmPassword !== '' && !passwordsMatch;
	const isFormValid = isStrongPassword(formData.password) && passwordsMatch;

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
			await api.post('/api/user/reset-password', {
				email: sessionStorage.getItem('pendingEmail') || '',
				newPassword: formData.password,
			});
			sessionStorage.removeItem('pendingEmail');
			window.location.href = '/signin';
		} catch (err) {
			setError(err.message || 'Failed to reset password. Please try again.');
			setIsLoading(false);
		}
	};

	return (
		<AuthShell
			backHref='/verify-email'
			title='Create a new password'
			subtitle='Choose a strong password you have not used before.'>
			<form
				onSubmit={handleSubmit}
				noValidate
				className='space-y-5'>
				<div>
					<AuthInput
						label='New password'
						name='password'
						type='password'
						icon={Lock}
						autoComplete='new-password'
						placeholder='Create a password'
						value={formData.password}
						onChange={handleChange}
						autoFocus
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
					loadingText='Saving...'>
					Reset password
				</AuthButton>
			</form>
		</AuthShell>
	);
};

export default ConfirmPassword;
