'use client';

import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Labelled input with an optional leading icon and a show/hide toggle for passwords
export default function AuthInput({
	label,
	icon: Icon,
	type = 'text',
	error,
	hint,
	className = '',
	...props
}) {
	const id = useId();
	const [visible, setVisible] = useState(false);
	const isPassword = type === 'password';

	return (
		<div className={className}>
			<label
				htmlFor={id}
				className='block text-sm font-medium text-[#1A1A1A] mb-2'>
				{label}
			</label>
			<div className='relative'>
				{Icon && (
					<Icon
						size={18}
						className='absolute left-4 top-1/2 -translate-y-1/2 text-[#999999] pointer-events-none'
					/>
				)}
				<input
					id={id}
					type={isPassword && visible ? 'text' : type}
					aria-invalid={!!error}
					className={`w-full h-12 rounded-xl border bg-white text-[15px] text-[#1A1A1A] placeholder:text-[#B3B3B3] outline-none transition-[border-color,box-shadow] ${
						Icon ? 'pl-11' : 'pl-4'
					} ${isPassword ? 'pr-12' : 'pr-4'} ${
						error
							? 'border-[#F20D0D] focus:ring-4 focus:ring-[#F20D0D]/10'
							: 'border-[#E6E6E6] hover:border-[#CCCCCC] focus:border-[#FAAA32] focus:ring-4 focus:ring-[#FAAA32]/15'
					}`}
					{...props}
				/>
				{isPassword && (
					<button
						type='button'
						onClick={() => setVisible((v) => !v)}
						aria-label={visible ? 'Hide password' : 'Show password'}
						className='absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-lg text-[#999999] hover:text-[#1A1A1A] cursor-pointer'>
						{visible ? <EyeOff size={18} /> : <Eye size={18} />}
					</button>
				)}
			</div>
			{error ? (
				<p className='mt-1.5 text-sm text-[#F20D0D]'>{error}</p>
			) : (
				hint && <p className='mt-1.5 text-sm text-[#999999]'>{hint}</p>
			)}
		</div>
	);
}
