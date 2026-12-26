'use client';

import { useState, useEffect } from 'react';
import { X, MapPin, Navigation, AlertTriangle, Loader2, Check, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { evaluatePincode, PincodeCheckResult } from '@/lib/kolkata-pincodes';

interface DeliveryLocationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLocationSet: (locationName: string, isAvailable: boolean) => void;
}

const POPULAR_PINCODES = [
    { code: '700053', name: 'New Alipore' },
    { code: '700033', name: 'Tollygunge' },
    { code: '700019', name: 'Ballygunge' },
    { code: '700016', name: 'Park Street' },
    { code: '700091', name: 'Salt Lake' },
    { code: '700040', name: 'Regent Park' },
];

export default function DeliveryLocationModal({ isOpen, onClose, onLocationSet }: DeliveryLocationModalProps) {
    const [pincode, setPincode] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkResult, setCheckResult] = useState<PincodeCheckResult | null>(null);
    const [detectedArea, setDetectedArea] = useState('');

    // iOS-safe scroll lock when modal is open
    useEffect(() => {
        if (isOpen) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.style.overflowY = 'scroll';
        } else {
            const top = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflowY = '';
            if (top) window.scrollTo(0, parseInt(top || '0', 10) * -1);
        }
        return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflowY = '';
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            const saved = localStorage.getItem('newecoroses_delivery_loc');
            if (saved) setDetectedArea(saved);
            setCheckResult(null);
            setPincode('');
        }
    }, [isOpen]);

    const performPincodeCheck = (code: string) => {
        const clean = code.trim().replace(/\D/g, '');
        setPincode(clean);
        if (clean.length === 6) {
            setLoading(true);
            setTimeout(() => {
                const res = evaluatePincode(clean);
                setCheckResult(res);
                setLoading(false);
                if (res.isServiceable) {
                    const locLabel = res.area ? res.area.split('/')[0].trim() : `Kolkata, ${clean}`;
                    setDetectedArea(locLabel);
                    localStorage.setItem('newecoroses_delivery_loc', locLabel);
                    onLocationSet(locLabel, true);
                } else {
                    onLocationSet(`PIN ${clean}`, false);
                }
            }, 250);
        }
    };

    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }
        setLoading(true);
        setCheckResult(null);

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                let areaName = 'Kolkata Central';
                let detectedPostcode = '700040';

                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14`,
                        { headers: { 'User-Agent': 'NewEcoRoses/1.0' } }
                    );
                    const data = await res.json();
                    if (data?.address) {
                        detectedPostcode = data.address.postcode || '700040';
                        areaName = data.address.suburb || data.address.neighbourhood || data.address.city || 'Kolkata';
                    }
                } catch {}

                setLoading(false);
                performPincodeCheck(detectedPostcode);
            },
            () => {
                setLoading(false);
                alert('Could not access current location. Please enter your 6-digit pincode.');
            },
            { timeout: 9000 }
        );
    };

    if (!isOpen) return null;

    const SERIF = { fontFamily: 'var(--font-cormorant), Georgia, serif' } as const;
    const INK = '#1c1917';
    const GOLD = '#bfa81f';

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 bg-black/45 backdrop-blur-[3px]"
                    onClick={onClose}
                />

                {/* Modal: centred card on desktop, bottom sheet on phones */}
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 30, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
                    className="relative w-full sm:max-w-[640px] bg-[#faf9f6] rounded-t-[28px] sm:rounded-[28px] shadow-[0_24px_70px_rgba(0,0,0,0.22)] z-10 overflow-hidden max-h-[92vh] overflow-y-auto"
                >
                    {/* soft gold glow, top left */}
                    <div
                        aria-hidden="true"
                        className="sm:hidden pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full"
                        style={{ background: 'radial-gradient(circle, rgba(191,168,31,0.16) 0%, rgba(191,168,31,0) 70%)' }}
                    />

                    {/* Pink lilies background, desktop only */}
                    <div
                        aria-hidden="true"
                        className="hidden sm:block pointer-events-none absolute inset-0"
                        style={{ backgroundImage: "url('/images/home/delivery-bg.webp')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}
                    />

                    {/* Mobile drag bar */}
                    <div className="sm:hidden flex justify-center pt-3">
                        <div className="w-10 h-1 rounded-full bg-black/20" />
                    </div>

                    {/* Close */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 w-9 h-9 rounded-full hover:bg-black/[0.06] text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Close"
                    >
                        <X size={20} className="stroke-[1.8]" />
                    </button>

                    <div className="relative px-6 sm:px-14 pt-5 sm:pt-8 pb-7 sm:pb-9">
                        {/* Brand + pin + heading */}
                        <div className="flex flex-col items-center text-center">
                            <span style={{ ...SERIF, color: INK, letterSpacing: '0.3em', fontSize: 22, fontWeight: 600 }}>ner</span>
                            <span className="mt-4 w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(191,168,31,0.16)' }}>
                                <MapPin size={20} style={{ color: GOLD }} className="stroke-[1.8]" />
                            </span>
                            <h3 className="mt-3 text-[26px] sm:text-[32px] leading-tight" style={{ ...SERIF, color: INK, fontWeight: 600 }}>
                                Where are we delivering?
                            </h3>
                            <p className="mt-1.5 text-[13px] sm:text-sm text-[#57534e]">
                                Beautiful gifts, delivered to your doorstep.
                            </p>
                        </div>

                        {/* Pincode */}
                        <div className="mt-7">
                            <label htmlFor="delivery-pincode" className="block text-[13px] font-bold mb-2" style={{ color: INK }}>
                                Delivery Pincode
                            </label>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="flex-1 flex items-center gap-2.5 h-[50px] px-4 rounded-full bg-white border border-black/[0.14] focus-within:border-[#bfa81f] focus-within:ring-2 focus-within:ring-[#bfa81f]/20 transition-all">
                                    <MapPin size={17} className="text-[#57534e] stroke-[1.8] flex-shrink-0" />
                                    <input
                                        id="delivery-pincode"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        maxLength={6}
                                        value={pincode}
                                        onChange={(e) => performPincodeCheck(e.target.value)}
                                        placeholder="Enter 6-digit pincode"
                                        className="w-full text-[15px] text-[#1c1917] placeholder:text-[#8a8580] focus:outline-none bg-transparent tracking-wide"
                                    />
                                </div>
                                <button
                                    type="button"
                                    disabled={pincode.length !== 6 || loading}
                                    onClick={() => performPincodeCheck(pincode)}
                                    className="h-[50px] px-7 rounded-full text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-95"
                                    style={{ backgroundColor: GOLD }}
                                >
                                    {loading ? <Loader2 size={17} className="animate-spin" /> : <>Continue <ArrowRight size={17} className="stroke-[2]" /></>}
                                </button>
                            </div>
                        </div>

                        {/* Result: fixed-height slot so the card never changes size */}
                        <div className="mt-4 h-[76px] sm:h-[68px]">
                            {checkResult ? (
                                <motion.div
                                    key={checkResult.isServiceable ? 'ok' : 'no'}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="h-full flex items-center gap-3 rounded-2xl px-3.5 sm:px-4"
                                    style={{ backgroundColor: checkResult.isServiceable ? '#f1eee4' : '#fbf1dc' }}
                                >
                                    <span
                                        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                                        style={{ backgroundColor: checkResult.isServiceable ? GOLD : '#b45309' }}
                                    >
                                        {checkResult.isServiceable ? (
                                            <Check size={18} className="stroke-[3]" style={{ color: '#ffffff' }} />
                                        ) : (
                                            <AlertTriangle size={17} className="stroke-[2.4]" style={{ color: '#ffffff' }} />
                                        )}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[15px] sm:text-[16px] leading-tight truncate" style={{ ...SERIF, color: INK, fontWeight: 700 }}>
                                            {checkResult.isServiceable ? 'We Deliver Here' : 'Delivery Not Available'}
                                        </p>
                                        <p className="text-[11.5px] sm:text-[12px] leading-snug mt-0.5 text-[#57534e] line-clamp-2">{checkResult.message}</p>
                                    </div>
                                    {checkResult.isServiceable && (
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="h-10 px-4 sm:px-5 rounded-full text-[13px] sm:text-[14px] font-semibold whitespace-nowrap flex-shrink-0 transition-all cursor-pointer hover:brightness-95 active:scale-[0.98]"
                                            style={{ backgroundColor: GOLD, color: '#ffffff' }}
                                        >
                                            Confirm &amp; Use
                                        </button>
                                    )}
                                </motion.div>
                            ) : (
                                <div className="h-full flex items-center justify-center rounded-2xl border border-dashed border-black/[0.14] text-[12.5px] text-[#57534e] text-center px-4">
                                    Enter a pincode to see if we can deliver there
                                </div>
                            )}
                        </div>

                        {/* Use my current location */}
                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleDetectLocation}
                            className="mt-4 mx-auto flex items-center justify-center gap-2.5 text-[15px] font-semibold cursor-pointer disabled:opacity-60 hover:opacity-80 transition-opacity"
                            style={{ color: INK }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" style={{ color: GOLD }} />
                                    <span>Detecting location…</span>
                                </>
                            ) : (
                                <>
                                    <Navigation size={18} className="stroke-[1.7]" style={{ color: GOLD }} />
                                    <span>Use my current location</span>
                                </>
                            )}
                        </button>

                        {/* Popular locations */}
                        <div className="mt-6 pt-6 border-t border-black/[0.09]">
                            <p className="text-center text-[11px] font-semibold uppercase text-[#57534e] mb-4" style={{ letterSpacing: '0.24em' }}>
                                Popular locations in Kolkata
                            </p>
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                                {POPULAR_PINCODES.map((p) => (
                                    <button
                                        key={p.code}
                                        type="button"
                                        onClick={() => performPincodeCheck(p.code)}
                                        className="h-10 sm:h-11 px-2 rounded-full bg-[#f0ece3] hover:bg-[#bfa81f]/20 text-[13px] sm:text-[14px] font-medium text-[#1c1917] transition-colors cursor-pointer truncate"
                                    >
                                        {p.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
