'use client';

import { useState, useEffect, useRef } from 'react';
import { sendOtp } from '../../utils/api';
import { AuthButton, AuthError } from './AuthParts';

export const OTP_LENGTH = 6;
const RESEND_SECONDS = 180;
const emptyCode = () => Array(OTP_LENGTH).fill('');

export const maskEmail = (email) => {
	if (!email || !email.includes('@')) return 'your email';
	const [local, domain] = email.split('@');
	return `${local[0]}****@${domain}`;
};

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Six code boxes, countdown and resend. onVerify(code) runs the page's own step.
export default function OtpForm({ email, onVerify, submitText = 'Verify email' }) {
	const [code, setCode] = useState(emptyCode());
	const [timer, setTimer] = useState(RESEND_SECONDS);
	const [isVerifying, setIsVerifying] = useState(false);
	const [resending, setResending] = useState(false);
	const [error, setError] = useState('');
	const inputRefs = useRef([]);

	useEffect(() => {
		if (timer <= 0) return;
		const t = setInterval(() => setTimer((s) => s - 1), 1000);
		return () => clearInterval(t);
	}, [timer]);

	useEffect(() => {
		inputRefs.current[0]?.focus();
	}, []);

	const handleChange = (index, value) => {
		if (value && !/^\d$/.test(value)) return;
		const next = [...code];
		next[index] = value;
		setCode(next);
		if (error) setError('');
		if (value && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
	};

	const handleKeyDown = (index, e) => {
		if (e.key === 'Backspace' && !code[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handlePaste = (e) => {
		e.preventDefault();
		const pasted = e.clipboardData.getData('text').trim().slice(0, OTP_LENGTH);
		if (!/^\d+$/.test(pasted)) return;
		const digits = pasted.split('');
		setCode([...digits, ...emptyCode()].slice(0, OTP_LENGTH));
		inputRefs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
	};

	const handleResend = async () => {
		setResending(true);
		try {
			await sendOtp(email);
			setTimer(RESEND_SECONDS);
			setCode(emptyCode());
			setError('');
			inputRefs.current[0]?.focus();
		} catch (err) {
			setError(err.message || 'Failed to resend code');
		} finally {
			setResending(false);
		}
	};

	const isComplete = code.every((d) => d !== '');

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!isComplete || isVerifying) return;
		setIsVerifying(true);
		setError('');
		try {
			await onVerify(code.join(''));
		} catch (err) {
			setError(err.message || 'Invalid code. Please try again.');
			setIsVerifying(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			noValidate
			className='space-y-6'>
			<div className='flex gap-2 sm:gap-3'>
				{code.map((digit, index) => (
					<input
						key={index}
						ref={(el) => (inputRefs.current[index] = el)}
						inputMode='numeric'
						autoComplete={index === 0 ? 'one-time-code' : 'off'}
						type='text'
						maxLength={1}
						value={digit}
						aria-label={`Digit ${index + 1}`}
						onChange={(e) => handleChange(index, e.target.value)}
						onKeyDown={(e) => handleKeyDown(index, e)}
						onPaste={handlePaste}
						className={`w-full min-w-0 h-14 text-center text-2xl font-semibold text-[#1A1A1A] rounded-xl border bg-white outline-none transition-[border-color,box-shadow] focus:border-[#FAAA32] focus:ring-4 focus:ring-[#FAAA32]/15 ${
							digit ? 'border-[#FAAA32]' : 'border-[#E6E6E6]'
						}`}
					/>
				))}
			</div>

			<AuthError>{error}</AuthError>

			<AuthButton
				disabled={!isComplete || isVerifying}
				loading={isVerifying}
				loadingText='Verifying...'>
				{submitText}
			</AuthButton>

			<p className='text-center text-sm text-[#999999]'>
				{timer > 0 ? (
					<>
						Didn&apos;t get the code? Resend in{' '}
						<span className='font-semibold text-[#1A1A1A] tabular-nums'>{formatTime(timer)}</span>
					</>
				) : (
					<>
						Didn&apos;t get the code?{' '}
						<button
							type='button'
							onClick={handleResend}
							disabled={resending}
							className='font-semibold text-[#FAAA32] hover:text-[#E0921A] cursor-pointer disabled:opacity-50'>
							{resending ? 'Sending...' : 'Resend code'}
						</button>
					</>
				)}
			</p>
		</form>
	);
}
