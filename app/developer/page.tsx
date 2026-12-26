import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata = {
    title: 'Crafted by Aditya Choudhury — New Eco Roses',
    description: 'The developer behind the New Eco Roses website, customer accounts, admin and staff panels.',
};

const BUILT = [
    { t: 'Storefront', d: 'Product catalogue, collections, search, wishlist and a fast, mobile-first shopping experience.' },
    { t: 'Cart & checkout', d: 'Delivery date and slot selection, gift message cards, pincode-based delivery checks and secure online payments with Razorpay.' },
    { t: 'Customer accounts', d: 'Sign in with Google or email, saved details and addresses, special dates, order history and birthday and anniversary rewards.' },
    { t: 'Admin & staff panels', d: 'Orders, products, customers, analytics, in-store billing, gift-card printing and activity logs, with separate secure logins.' },
    { t: 'Media & performance', d: 'Review photos and videos served from Cloudinary, with careful loading so the site stays quick.' },
];

const STACK = ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Razorpay', 'Cloudinary', 'Framer Motion'];

export default function DeveloperPage() {
    return (
        <main className="relative overflow-hidden min-h-screen bg-[#faf9f6] pt-28 sm:pt-36 pb-16 sm:pb-20 px-5 sm:px-6" style={{ color: '#1c1917' }}>
            {/* Lily background: sits behind the top of the page and fades into the cream below */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[64px] h-[500px] sm:h-[640px]"
                style={{
                    backgroundImage: "url('/images/developer/developer-bg.webp')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'right top',
                    backgroundRepeat: 'no-repeat',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 58%, transparent 100%)',
                    maskImage: 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 58%, transparent 100%)',
                }}
            />
            <div className="relative max-w-[1080px] mx-auto">
                <header className="pb-10 sm:pb-14 border-b border-black/[0.1]">
                    <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#bfa81f]">Crafted by</p>
                    <h1 className="font-sans font-semibold tracking-[-0.035em] leading-[1.02] text-[44px] sm:text-[76px] mt-4" style={{ color: '#1c1917' }}>
                        Aditya Choudhury
                    </h1>
                    <p className="mt-5 text-[15px] sm:text-[17px] leading-relaxed max-w-[520px] text-[#6b665c]">
                        Freelance full-stack developer in Kolkata, building premium web platforms and e-commerce systems.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <a
                            href="https://www.linkedin.com/in/adityabuilds/" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#1c1917] hover:bg-black active:scale-[0.99] text-[13px] font-semibold tracking-wide transition-all"
                            style={{ color: '#ffffff' }}
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ color: '#ffffff' }}>
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                            <span style={{ color: '#ffffff' }}>Connect on LinkedIn</span>
                        </a>
                        <Link href="/" className="inline-flex items-center gap-1 h-12 px-5 text-[13px] font-medium text-[#6b665c] hover:text-[#1c1917] transition-colors">
                            Back to the shop <ArrowUpRight size={14} strokeWidth={1.6} />
                        </Link>
                    </div>
                </header>

                <div className="grid md:grid-cols-[200px_1fr] gap-x-16 gap-y-12 pt-12 sm:pt-16">
                    <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a857b] md:pt-1.5">About</h2>
                    <p className="text-[17px] sm:text-[19px] leading-[1.7] tracking-[-0.01em] max-w-[620px]">
                        Every part of this website, from the storefront and checkout to the customer accounts and the admin and staff panels, was designed and built by Aditya for New Eco Roses.
                    </p>

                    <div className="relative hidden md:block">
                        <h2 className="relative z-10 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a857b] md:pt-1.5">What was built</h2>
                        {/* Second lily: starts at the very left edge of the screen, fills the empty space beside the list and melts into the page colour on every side */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 bottom-0 max-h-[680px]"
                            style={{
                                left: 'calc(-1 * (max(0px, (100vw - 1080px) / 2) + 1.5rem))',
                                width: 'calc(max(0px, (100vw - 1080px) / 2) + 1.5rem + 300px)',
                                backgroundImage: "url('/images/developer/developer-bg-2.webp')",
                                backgroundSize: 'auto 100%',
                                backgroundPosition: 'left top',
                                backgroundRepeat: 'no-repeat',
                                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 22%, #000 74%, transparent 100%), linear-gradient(to right, #000 52%, transparent 100%)',
                                maskImage: 'linear-gradient(to bottom, transparent 0%, #000 22%, #000 74%, transparent 100%), linear-gradient(to right, #000 52%, transparent 100%)',
                                WebkitMaskComposite: 'source-in',
                                maskComposite: 'intersect',
                            }}
                        />
                    </div>
                    <h2 className="md:hidden text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a857b]">What was built</h2>
                    <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
                        {BUILT.map((b, i) => (
                            <div key={b.t} className="py-6 grid sm:grid-cols-[40px_200px_1fr] gap-x-4 gap-y-1">
                                <span className="text-[13px] text-[#a8a398] tabular-nums pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                                <h3 className="text-[16px] font-semibold tracking-[-0.01em]">{b.t}</h3>
                                <p className="text-[14.5px] leading-[1.75] text-[#6b665c]">{b.d}</p>
                            </div>
                        ))}
                    </div>

                    <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a857b] md:pt-1.5">Technology</h2>
                    <ul className="flex flex-wrap gap-2">
                        {STACK.map(t => (
                            <li key={t} className="h-9 px-4 rounded-full bg-white border border-black/[0.09] text-[13px] font-medium text-[#44403c] inline-flex items-center">{t}</li>
                        ))}
                    </ul>
                </div>
            </div>

        </main>
    );
}
