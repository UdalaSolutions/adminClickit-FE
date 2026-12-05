'use client';

import { AlertCircle, Check, Loader2 } from 'lucide-react';

// Primary submit button for the auth pages
export function AuthButton({ loading, loadingText, children, ...props }) {
	return (
		<button
			type='submit'
			className='w-full h-12 rounded-xl bg-[#FAAA32] font-semibold text-[#1A1A1A] flex items-center justify-center gap-2 transition-[background-color,opacity] hover:bg-[#F29E1F] cursor-pointer disabled:opacity-50 disabled:hover:bg-[#FAAA32] disabled:cursor-not-allowed'
			{...props}>
			{loading && (
				<Loader2
					size={18}
					className='animate-spin'
				/>
			)}
			{loading ? loadingText : children}
		</button>
	);
}

export function AuthError({ children }) {
	if (!children) return null;
	return (
		<div
			role='alert'
			className='flex items-start gap-2 rounded-xl bg-[#F20D0D0A] px-4 py-3 text-sm text-[#F20D0D]'>
			<AlertCircle
				size={16}
				className='mt-0.5 shrink-0'
			/>
			<span>{children}</span>
		</div>
	);
}

export const PASSWORD_RULES = [
	{ label: '8 character minimum', test: (p) => p.length >= 8 },
	{ label: 'One uppercase', test: (p) => /[A-Z]/.test(p) },
	{ label: 'One number', test: (p) => /[0-9]/.test(p) },
	{ label: 'One special character', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

export const isStrongPassword = (p) => PASSWORD_RULES.every((r) => r.test(p));

// Orange ticks as each rule is met
export function PasswordRules({ password }) {
	return (
		<ul className='mt-3 grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-6 gap-y-2 text-sm'>
			{PASSWORD_RULES.map((r) => {
				const ok = r.test(password);
				return (
					<li
						key={r.label}
						className='flex items-center gap-2'>
						<span
							className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center transition-colors ${
								ok ? 'bg-[#FAAA32]' : 'bg-gray-300'
							}`}>
							<Check
								size={12}
								className={ok ? '' : 'text-foreground/80'}
							/>
						</span>
						<span className={`transition-colors ${ok ? 'text-[#FAAA32]' : 'text-[#999999]'}`}>
							{r.label}
						</span>
					</li>
				);
			})}
		</ul>
	);
}
