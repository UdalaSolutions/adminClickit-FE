import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import heroImage from '../../../public/onboarding/auth-hero.jpg';

// Split screen for every auth page: brand panel on large screens, form on the right
export default function AuthShell({ title, subtitle, backHref, children }) {
	return (
		<div className='w-full min-h-screen grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] bg-white'>
			{/* Brand panel */}
			<aside className='hidden lg:block sticky top-0 h-screen overflow-hidden bg-[#D5C70F]'>
				{/* Stock photo (Unsplash, free under the Unsplash License). The yellow
				    backdrop was extended upwards so the photo fills a tall panel. */}
				{/* Lazy: the panel is hidden on phones, so they never download it.
				    The static import gives a blurred preview while it loads. */}
				<Image
					src={heroImage}
					alt=''
					aria-hidden
					fill
					loading='lazy'
					placeholder='blur'
					sizes='(min-width: 1024px) 42vw, 0px'
					className='object-cover object-bottom'
				/>
				<div className='absolute left-8 top-8 xl:left-10 xl:top-10 rounded-2xl bg-white px-4 py-3 shadow-[0_2px_8px_rgba(26,26,26,0.08)]'>
					<Image
						src='/appDashboard/clickit-logo.svg'
						alt='Clickit'
						width={120}
						height={37}
						loading='lazy'
					/>
				</div>
			</aside>

			{/* Form */}
			<main className='flex flex-col items-center justify-center px-5 py-10 sm:px-10'>
				<div className='w-full max-w-[420px]'>
					<Image
						src='/appDashboard/clickit-logo.svg'
						alt='Clickit'
						width={120}
						height={37}
						priority
						className='lg:hidden mb-10'
					/>
					{backHref && (
						<Link
							href={backHref}
							aria-label='Go back'
							className='mb-8 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E6E6] text-[#1A1A1A] hover:border-[#FAAA32] transition-colors'>
							<ArrowLeft size={20} />
						</Link>
					)}
					<h1 className='text-[28px] sm:text-[32px] font-bold text-[#1A1A1A] leading-tight'>
						{title}
					</h1>
					{subtitle && <p className='mt-2 text-[#999999]'>{subtitle}</p>}
					<div className='mt-8'>{children}</div>
				</div>
			</main>
		</div>
	);
}
