'use client';

import { useState, useEffect } from 'react';
import WhatsAppFloat from '@/components/ui/whatsapp-float';
import { ArrowUpRight } from 'lucide-react';
import WhatsappIcon from '@/components/ui/whatsapp-icon';
import { fetchWhatsappSettings } from '@/lib/supabase';

const FALLBACK_PHONE = '919936911611';
const SECONDARY_PHONE = '+91 91995 01655';
const FALLBACK_MSG = "Hi, I'd like to enquire about a gift.";

const STORES = [
    {
        id: 'all',
        name: 'All Outlets (Both Locations)',
        shortName: 'Both Outlets Map',
        address: 'Searching "new eco roses" on Google Maps shows both Kolkata outlets',
        mapEmbedUrl: 'https://maps.google.com/maps?q=new+eco+roses&ll=22.5020,88.3400&z=12&output=embed',
        mapDirectUrl: 'https://www.google.com/maps/search/new+eco+roses',
    },
    {
        id: 'outlet1',
        name: 'Outlet 1 — Regent Park',
        shortName: 'Outlet 1 (Regent Park)',
        address: '140/1/306, Netaji Subhash Chandra Bose Rd, near RUPAYAN JEWELLERY, Regent Colony, Regent Park, Kolkata, West Bengal 700040',
        mapEmbedUrl: 'https://maps.google.com/maps?q=NEW+ECO+ROSES+Regent+Park+Kolkata&z=15&output=embed',
        mapDirectUrl: 'https://maps.app.goo.gl/RbKpGWan1p9qDxhr6',
    },
    {
        id: 'outlet2',
        name: 'Outlet 2 — New Alipore',
        shortName: 'Outlet 2 (New Alipore)',
        address: '92/C/1, BL-J, Sahapur, New Alipore, Kolkata, West Bengal 700053',
        mapEmbedUrl: 'https://maps.google.com/maps?q=NEW+ECO+ROSES+New+Alipore+Kolkata&z=15&output=embed',
        mapDirectUrl: 'https://maps.app.goo.gl/iGyTCXfQG8oEZmv57',
    },
];

const OUTLETS = [
    { n: '01', name: 'Regent Park', address: STORES[1].address, link: 'https://maps.google.com/?q=NEW+ECO+ROSES,+140/1/306,+Netaji+Subhash+Chandra+Bose+Rd,+Regent+Park,+Kolkata+700040' },
    { n: '02', name: 'New Alipore', address: STORES[2].address, link: STORES[2].mapDirectUrl },
];

const rowLabel = 'text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a857b]';

export default function Contact() {
    const [waLink, setWaLink] = useState(`https://wa.me/${FALLBACK_PHONE}?text=${encodeURIComponent(FALLBACK_MSG)}`);
    const [primaryPhoneDisplay, setPrimaryPhoneDisplay] = useState('+91 99369 11611');
    const [selectedOutlet, setSelectedOutlet] = useState(0);

    useEffect(() => {
        fetchWhatsappSettings().then(s => {
            if (s) {
                const phone = s.phone_number ?? FALLBACK_PHONE;
                const msg = s.default_message ?? FALLBACK_MSG;
                setWaLink(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`);
                if (phone.startsWith('91') && phone.length === 12) {
                    const digits = phone.slice(2);
                    setPrimaryPhoneDisplay(`+91 ${digits.slice(0, 5)} ${digits.slice(5)}`);
                } else {
                    setPrimaryPhoneDisplay(`+${phone}`);
                }
            }
        }).catch(() => { });
    }, []);

    const activeStore = STORES[selectedOutlet];

    return (
        <div className="pt-28 sm:pt-36 pb-24 bg-[#faf9f6] min-h-screen" style={{ color: '#1c1917' }}>
            <div className="max-w-[1180px] mx-auto px-5 sm:px-6">
                {/* Header */}
                <header className="pb-10 sm:pb-14 border-b border-black/[0.1]">
                    <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#bfa81f]">Contact</p>
                    <h1 className="font-sans font-semibold tracking-[-0.035em] leading-[1.04] text-[40px] sm:text-[64px] mt-4" style={{ color: '#1c1917' }}>
                        We&apos;d love to<br className="hidden sm:block" /> hear from you
                    </h1>
                    <p className="mt-5 text-[15px] sm:text-[16px] leading-relaxed max-w-[480px] text-[#6b665c]">
                        Visit one of our stores, call us, or message on WhatsApp for the quickest reply.
                    </p>
                </header>

                <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 mt-10 sm:mt-14 items-start">
                    {/* Details */}
                    <div>
                        {/* Outlets */}
                        <div className="divide-y divide-black/[0.08] border-b border-black/[0.08]">
                            {OUTLETS.map(o => (
                                <div key={o.n} className="py-7 first:pt-0 grid grid-cols-[36px_1fr] gap-x-3">
                                    <span className="text-[13px] text-[#a8a398] tabular-nums pt-1">{o.n}</span>
                                    <div>
                                        <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{o.name}</h2>
                                        <p className="text-[14px] leading-[1.7] text-[#6b665c] mt-1.5">{o.address}</p>
                                        <a href={o.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-3 text-[13px] font-medium underline underline-offset-4 decoration-black/25 hover:decoration-black transition-colors">
                                            Open in Google Maps <ArrowUpRight size={14} strokeWidth={1.6} />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Reach us */}
                        <dl className="divide-y divide-black/[0.08] border-b border-black/[0.08]">
                            <div className="py-5 grid grid-cols-[110px_1fr] gap-x-3 items-baseline">
                                <dt className={rowLabel}>Call</dt>
                                <dd className="text-[15px] leading-relaxed">
                                    <a href={`tel:${primaryPhoneDisplay.replace(/\s+/g, '')}`} className="font-medium hover:text-[#9a8514] transition-colors">{primaryPhoneDisplay}</a>
                                    <span className="text-[#c4bfb5]"> · </span>
                                    <a href="tel:+919199501655" className="font-medium hover:text-[#9a8514] transition-colors">{SECONDARY_PHONE}</a>
                                </dd>
                            </div>
                            <div className="py-5 grid grid-cols-[110px_1fr] gap-x-3 items-baseline">
                                <dt className={rowLabel}>Email</dt>
                                <dd className="text-[15px] min-w-0">
                                    <a href="https://mail.google.com/mail/?view=cm&fs=1&to=newecoroses@gmail.com" target="_blank" rel="noopener noreferrer" className="font-medium hover:text-[#9a8514] transition-colors break-all">newecoroses@gmail.com</a>
                                </dd>
                            </div>
                            <div className="py-5 grid grid-cols-[110px_1fr] gap-x-3 items-baseline">
                                <dt className={rowLabel}>Hours</dt>
                                <dd className="text-[15px]">Every day, 8 AM to 10 PM</dd>
                            </div>
                        </dl>

                        <a
                            href={waLink} target="_blank" rel="noopener noreferrer"
                            className="mt-8 flex items-center justify-center gap-3 w-full h-14 rounded-full bg-[#25D366] hover:bg-[#1fb855] active:scale-[0.99] text-[13px] font-semibold uppercase tracking-[0.16em] transition-all shadow-[0_14px_30px_-14px_rgba(37,211,102,0.7)]"
                            style={{ color: '#ffffff' }}
                        >
                            <WhatsappIcon size={18} />
                            <span style={{ color: '#ffffff' }}>Message on WhatsApp</span>
                        </a>
                    </div>

                    {/* Map */}
                    <div className="flex flex-col rounded-3xl overflow-hidden bg-white border border-black/[0.07] lg:sticky lg:top-28">
                        <div className="px-4 sm:px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06]">
                            <div className="inline-flex p-1 rounded-full bg-[#f1ede6]">
                                {STORES.map((store, idx) => (
                                    <button
                                        key={store.id}
                                        onClick={() => setSelectedOutlet(idx)}
                                        className={`h-9 px-4 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${selectedOutlet === idx ? 'bg-[#1c1917]' : 'text-[#6b665c] hover:text-[#1c1917]'}`}
                                        style={selectedOutlet === idx ? { color: '#ffffff' } : undefined}
                                    >
                                        {idx === 0 ? 'Both stores' : idx === 1 ? 'Regent Park' : 'New Alipore'}
                                    </button>
                                ))}
                            </div>
                            <a
                                href={activeStore.mapDirectUrl} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6b665c] hover:text-[#1c1917] transition-colors"
                            >
                                Open in Maps <ArrowUpRight size={14} strokeWidth={1.6} />
                            </a>
                        </div>

                        <div className="relative flex-1 min-h-[380px] lg:min-h-[520px]">
                            <iframe
                                key={activeStore.id}
                                src={activeStore.mapEmbedUrl}
                                width="100%"
                                height="100%"
                                style={{ border: 0, minHeight: 380, position: 'absolute', inset: 0 }}
                                allowFullScreen
                                loading="lazy"
                                title={`${activeStore.name} Location`}
                            />
                        </div>
                    </div>
                </div>

                {/* Delivery note */}
                <div className="mt-16 sm:mt-20 pt-8 border-t border-black/[0.1] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                    <p className="text-[17px] font-semibold tracking-[-0.01em]">Same-day delivery across Kolkata</p>
                    <p className="text-[14px] text-[#6b665c]">From our Regent Park and New Alipore stores.</p>
                </div>
            </div>

            <WhatsAppFloat />
        </div>
    );
}
