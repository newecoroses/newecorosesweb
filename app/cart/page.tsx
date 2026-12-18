'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
    ChevronDown,
    ChevronUp,
    ChevronRight,
    ChevronLeft,
    MapPin,
    Calendar,
    X,
    Plus,
    Check,
    Tag,
    CreditCard,
    FileText,
    ArrowRight,
    ShoppingBag,
    Gift,
    Heart,
    Sparkles,
    Zap,
    Clock,
    AlertCircle,
    Sun,
    PartyPopper,
    Crown,
    Edit3,
    Camera
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import {
    ADDON_CATEGORIES,
    OCCASION_RECOMMENDATION_MAP,
    UNIVERSAL_ADDON_IDS,
    PREMIUM_ADDON_IDS,
    AddonItem,
    addonHasImage,
} from '@/lib/addons';
import { useLiveAddons } from '@/lib/use-live-addons';
import { calculateAutoDiscount } from '@/lib/coupons';
import {
    DELIVERY_SLOTS,
    DeliverySlotOption,
    getDeliveryBounds,
    isSlotAvailableForDate,
    getFirstAvailableSlotForDate,
    getSlotById,
    formatDeliveryDateDisplay,
    loadStoredDeliverySchedule,
    saveStoredDeliverySchedule,
} from '@/lib/delivery-schedule';
import DeliveryLocationModal from '@/components/ui/delivery-location-modal';
import PreorderCalendarButton from '@/components/ui/preorder-calendar-button';
import AuthDrawer from '@/components/cart/auth-drawer';
import { consumeResume, signOutCustomer, normalizePhone, readStoredCustomer } from '@/lib/customer-auth';
import AnimatedDeliveryScooter, { FreeDeliveryBadge, FreeDeliveryPillButton } from '@/components/ui/animated-delivery-scooter';
import WhatsappIcon from '@/components/ui/whatsapp-icon';
import { fetchWhatsappSettings } from '@/lib/supabase';

const FALLBACK_WHATSAPP_PHONE = '919936911611';

interface OccasionOption {
    id: string;
    label: string;
    image: string;
    title: string;
    suggestionIds: string[];
}

const OCCASIONS: OccasionOption[] = [
    {
        id: 'birthday',
        label: 'Birthday',
        image: '/images/occasions/birthday.jpg',
        title: 'Birthday Celebration',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['birthday'] || [],
    },
    {
        id: 'anniversary',
        label: 'Anniversary',
        image: '/images/occasions/anniversary.jpg',
        title: 'Anniversary Special',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['anniversary'] || [],
    },
    {
        id: 'romance',
        label: 'Romance & Love',
        image: '/images/occasions/romance.jpg',
        title: 'Love & Romance',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['romance'] || [],
    },
    {
        id: 'wedding',
        label: 'Wedding / Engagement',
        image: '/images/occasions/wedding.jpg',
        title: 'Wedding & Engagement',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['wedding'] || [],
    },
    {
        id: 'congratulations',
        label: 'Congratulations',
        image: '/images/occasions/congratulations.jpg',
        title: 'Congratulations',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['congratulations'] || [],
    },
    {
        id: 'get-well',
        label: 'Get Well Soon',
        image: '/images/occasions/get-well.jpg',
        title: 'Get Well Soon',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['get-well'] || [],
    },
    {
        id: 'thank-you',
        label: 'Thank You',
        image: '/images/occasions/thank-you.jpg',
        title: 'Thank You & Gratitude',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['thank-you'] || [],
    },
    {
        id: 'housewarming',
        label: 'Housewarming',
        image: '/images/occasions/housewarming.jpg',
        title: 'Housewarming',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['housewarming'] || [],
    },
    {
        id: 'just-because',
        label: 'Just Because / Thinking of You',
        image: '/images/occasions/just-because.jpg',
        title: 'Special Surprise',
        suggestionIds: OCCASION_RECOMMENDATION_MAP['just-because'] || [],
    },
];

type MessageTone = 'sweet' | 'romantic' | 'warm' | 'playful';

const MESSAGE_SUGGESTIONS: Record<string, Record<MessageTone, string[]>> = {
    birthday: {
        sweet: ["May your birthday bloom as beautifully as these flowers! 🌸 Wishing you joy, laughter, and a day as magical as you are. Happy Birthday!", "Sending you a bouquet full of birthday wishes and warm hugs! 🌷 Hope your special day is filled with everything you love."],
        romantic: ["On your birthday, I want you to know how deeply loved you are. 💕 Every day with you is a gift — today we celebrate YOU. Happy Birthday, my love.", "You make every day feel special just by being in my life. 💝 Happy Birthday — here's to another year of love and adventures together."],
        warm: ["Wishing you a birthday that's as warm and wonderful as you are. 🌻 May this year bring you everything your heart desires. Happy Birthday!", "So grateful to celebrate another year of your amazing life! 🎉 Sending all my love and best wishes on your special day."],
        playful: ["Happy Birthday! 🎂 You're not getting older — you're just getting more fabulous! Hope your day is as awesome as you are! 🎂🎈", "Warning: These flowers may cause extreme happiness and uncontrollable smiling! 🎁 Happy Birthday — have the most epic day ever!"],
    },
    anniversary: {
        sweet: ["Every year with you is a beautiful chapter in our story. 💍 Happy Anniversary — here's to forever and beyond.", "These flowers are as timeless as the love we share. 🌹 Wishing us many more beautiful years together. Happy Anniversary!"],
        romantic: ["From the moment I met you, my world became more beautiful. ✨ Happy Anniversary, my love — you are my greatest adventure.", "Every rose in this bouquet represents a reason I love you more with each passing day. 🌹 Happy Anniversary!"],
        warm: ["Happy Anniversary! 💕 Celebrating the love, laughter, and beautiful memories we've built together. Here's to us!", "Another year of growing together, laughing together, and loving each other. 💕 Happy Anniversary — you mean the world to me."],
        playful: ["Happy Anniversary! 💕 Still my favourite person to be weird with after all these years! Love you tons! 💕", "Roses are red, violets are blue — these flowers are for you because I love only you! 💐 Happy Anniversary!"],
    },
    romance: {
        sweet: ["Just wanted to remind you how special you are to me. 💐 These flowers carry all the love I have for you. With all my heart.", "No reason needed to say 'I love you'. 💗 You make my world so much brighter just by being in it."],
        romantic: ["You are the poetry my heart writes every single day. 🌹 These roses are just a small reflection of how deeply I love you.", "In a garden full of flowers, you would still be my favourite bloom. 🌹 Yours, forever."],
        warm: ["Thinking of you today and always. 💕 Sending these flowers with all the love and warmth I feel for you every day.", "You deserve all the beautiful things in this world. 🌸 Starting with these flowers and all the love I have for you."],
        playful: ["Surprise! These flowers are as extra as my love for you! 💐💕 Just because you're awesome and I love you tons!", "I saw these flowers and thought of you. 🌸 Because you're beautiful, wonderful, and I really like you a lot (understatement of the year)!"],
    },
    wedding: {
        sweet: ["Wishing you both a lifetime of love, laughter, and endless joy. 💒 May your journey together be as beautiful as today. Congratulations!", "May your marriage be filled with all the magic and wonder of this day. 💍 Wishing you both endless happiness. Congratulations!"],
        romantic: ["Two souls becoming one — today marks the beginning of your most beautiful story. 💑 May your love grow deeper with every passing day.", "Love found its perfect home in both of you. 💕 Wishing you a lifetime of romance, adventure, and unwavering love. Congratulations!"],
        warm: ["Warmest congratulations on your wedding! 💐 May your home be filled with love, your hearts with laughter, and your life with blessings.", "What a beautiful day to celebrate two beautiful people! 🎊 Wishing you both a lifetime of happiness. Congratulations!"],
        playful: ["You two are officially stuck with each other — and we couldn't be happier about it! 🎉 Congratulations and welcome to forever!", "Love is in the air (and so are flower petals)! 💐 Congratulations on your wedding — may you always make each other laugh!"],
    },
    congratulations: {
        sweet: ["Your hard work and dedication have truly paid off. 🌟 So proud of you and everything you've achieved. Congratulations!", "Every great achievement begins with someone who dared to dream. ✨ Congratulations on making yours come true!"],
        romantic: ["Your success is a reflection of your beautiful soul and incredible spirit. 💫 So incredibly proud of you. Congratulations, my love!", "Celebrating your amazing achievement with all the love in my heart. 💕 You deserve every bit of this success. Congratulations!"],
        warm: ["Congratulations! 🎉 Your determination and passion brought you here. We're all so proud and happy for you!", "This is YOUR moment — earned by your talent, your effort, and your beautiful heart. 🌟 Congratulations!"],
        playful: ["YOU DID IT! 🎉🎊 We always knew you would — now it's time to celebrate! Congratulations, superstar!", "Warning: This success may lead to even greater things! 🚀 Congratulations — here's to the first of many achievements!"],
    },
    'get-well': {
        sweet: ["Sending you these flowers and all my healing thoughts. 🌿 Wishing you a quick and peaceful recovery. Take care!", "May these blooms brighten your day and remind you that you're deeply loved. 🌸 Get well soon!"],
        romantic: ["Being apart from you while you're unwell is hard — these flowers carry all my love to you. 💕 Get well soon, my darling.", "I'm sending all my love and warmth with these flowers. 💐 Come back to full health soon — I miss you dearly."],
        warm: ["Hope these flowers bring a little sunshine to your recovery. ☀️ Sending warm thoughts, healing wishes, and lots of love your way!", "Take all the rest you need — healing takes time. 🌸 These flowers are here to cheer you on. Get well soon!"],
        playful: ["Get well soon! 🌿 The world is a better place with you healthy and happy in it! These flowers are rooting for you!", "Doctor's orders: Accept these flowers, rest lots, and get back to being your amazing self ASAP! 💪 Get well soon!"],
    },
    'thank-you': {
        sweet: ["These flowers are a small token of my deep gratitude. 🙏 Thank you so much for everything — you truly made a difference.", "Your kindness means more than words can express. 💐 Thank you from the bottom of my heart."],
        romantic: ["You are the most thoughtful person I know. 💕 Thank you for everything you do — I'm so grateful to have you in my life.", "Every act of kindness you show makes my world a little brighter. ✨ Thank you for being so wonderful."],
        warm: ["Thank you for your warmth, generosity, and kindness. 🌻 These flowers are a small reflection of how grateful I am for you!", "Your support means everything to me. 💕 Thank you so much — you are truly one in a million!"],
        playful: ["THANK YOU! 🙏 You're basically a superhero and these flowers are your cape! So grateful for you! 💐", "These flowers = 1% of how grateful I am (the other 99% is in my heart)! 💕 Thank you so much!"],
    },
    housewarming: {
        sweet: ["May your new home be filled with love, laughter, and beautiful memories. 🏠 Wishing you all the warmth and happiness in your new space!", "A new home is where new stories begin. 🏡 Wishing you joy and peace in every corner of your beautiful new home!"],
        romantic: ["A new home, a new chapter — may it be filled with all our love and dreams. 🏠 Here's to building our most beautiful life together.", "Every corner of your new home will hold a piece of our hearts. 💕 Wishing you endless happiness here."],
        warm: ["Warmest wishes for your beautiful new home! 🏡 May it be a place of comfort, joy, and endless wonderful memories.", "May your new home always be filled with laughter, the smell of fresh flowers, and the warmth of loved ones. 🌷 Congratulations!"],
        playful: ["Welcome to your new home! 🏡 May it be as amazing as you are (and may the Wi-Fi always be strong)! 🏠", "New house alert! 🏠 These flowers are your first official housewarming gift — may many more good things follow! Congratulations!"],
    },
    'just-because': {
        sweet: ["No special occasion needed — you deserve beautiful things every day. 🌸 Just a little reminder of how special you are to me.", "Sometimes love needs no reason. 💐 These flowers are just a small way of saying how much you mean to me."],
        romantic: ["Just wanted you to know that I'm thinking of you today and always. 💕 You make my ordinary days extraordinary. With all my love.", "You deserve to be surprised with flowers just because — because you're wonderful, because you're you. 🌹 Thinking of you always."],
        warm: ["Just because you're amazing and you deserve lovely things! 🌻 Sending these with all my warmth and affection. Hope this makes you smile!", "Life is better with you in it. 💕 These flowers are just a little thank-you for being the wonderful person you are!"],
        playful: ["SURPRISE! 🎁 No reason needed — just wanted to remind you that you're awesome! 🌸 Hope these flowers make your day!", "These flowers arrived with a simple mission: make you smile! 🌸 Mission status: hopefully accomplished! Just because you're wonderful! 💐"],
    },
};

const TONES: { id: MessageTone; label: string; icon: React.ReactNode }[] = [
    { id: 'sweet', label: 'Sweet', icon: <Sparkles size={11} className="inline mr-1" /> },
    { id: 'romantic', label: 'Romantic', icon: <Heart size={11} className="inline mr-1" /> },
    { id: 'warm', label: 'Warm', icon: <Sun size={11} className="inline mr-1" /> },
    { id: 'playful', label: 'Playful', icon: <PartyPopper size={11} className="inline mr-1" /> },
];

const CART_SNAPSHOT_KEY = 'ner_cart_snapshot';

export default function CartPage() {
    const router = useRouter();
    const { items, removeItem, updateQuantity, addItem, itemCount } = useCart();
    const liveAddons = useLiveAddons();

    // Verification state
    const [isVerified, setIsVerified] = useState(false);
    const [verifiedUser, setVerifiedUser] = useState<{ email: string; name: string; phone: string } | null>(null);
    const [isAuthDrawerOpen, setIsAuthDrawerOpen] = useState(false);
    const [startAtPhone, setStartAtPhone] = useState(false);
    // "Continue to checkout" flag left by a Google sign-in redirect (read once on mount)
    const resumeRef = useRef<'checkout' | null>(null);
    const resumeDone = useRef(false);

    // Delivery location modal & values
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
    const [deliveryPincode, setDeliveryPincode] = useState('700040');
    const [deliveryArea, setDeliveryArea] = useState('Kolkata, West Bengal');

    // Addon category tab & scroll refs
    const [selectedAddonCategory, setSelectedAddonCategory] = useState<string>('all');
    const [isAddonsExpanded, setIsAddonsExpanded] = useState(true);
    const occasionScrollRef = useRef<HTMLDivElement>(null);
    const personaliseScrollRef = useRef<HTMLDivElement>(null);
    const addonsScrollRefMobile = useRef<HTMLDivElement>(null);
    const addonsScrollRefDesktop = useRef<HTMLDivElement>(null);
    const premiumScrollRefMobile = useRef<HTMLDivElement>(null);
    const premiumScrollRefDesktop = useRef<HTMLDivElement>(null);

    // Occasion state (Mandatory checklist)
    const [selectedOccasion, setSelectedOccasion] = useState<string>('');
    const [occasionError, setOccasionError] = useState(false);
    const occasionSectionRef = useRef<HTMLDivElement>(null);

    // Personalisation modal & storage state
    const [personalisationModalItem, setPersonalisationModalItem] = useState<AddonItem | null>(null);
    const [personalisationData, setPersonalisationData] = useState<Record<string, { message?: string; recipientName?: string; note?: string }>>({});
    const [activePersonalisationInput, setActivePersonalisationInput] = useState<{ message: string; recipientName: string; note: string }>({ message: '', recipientName: '', note: '' });

    // Right column expandables
    const [isMessageCardOpen, setIsMessageCardOpen] = useState(false);
    const [messageCardText, setMessageCardText] = useState('');
    const [messageRecipient, setMessageRecipient] = useState('');
    const [messageSender, setMessageSender] = useState('');
    const [messageSaved, setMessageSaved] = useState(false);
    const [messageTone, setMessageTone] = useState<MessageTone | ''>('');

    const [isTotalBillOpen, setIsTotalBillOpen] = useState(true);
    const [isOfferApplied, setIsOfferApplied] = useState(false);
    const [qtyDropdownOpenId, setQtyDropdownOpenId] = useState<string | null>(null);
    const [whatsappPhone, setWhatsappPhone] = useState(FALLBACK_WHATSAPP_PHONE);
    const [wpRedirectUrl, setWpRedirectUrl] = useState('');

    // Delivery Date (Today / Tomorrow / Pre-order up to 3 months) & 3 Time Slots
    const deliveryBounds = useMemo(() => getDeliveryBounds(), []);
    const [selectedDateISO, setSelectedDateISO] = useState<string>(() => getDeliveryBounds().minDateISO);
    const [selectedSlotId, setSelectedSlotId] = useState<DeliverySlotOption['id']>(() =>
        getFirstAvailableSlotForDate(getDeliveryBounds().minDateISO)
    );

    useEffect(() => {
        fetchWhatsappSettings()
            .then((s) => { if (s?.phone_number) setWhatsappPhone(s.phone_number); })
            .catch(() => {});
    }, []);

    // Check verification status and saved selections from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem('ner_verified_user');
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed.verified && parsed.email) {
                    setIsVerified(true);
                    setVerifiedUser(parsed);
                }
            }
            const savedLoc = localStorage.getItem('newecoroses_delivery_loc');
            const savedPin = localStorage.getItem('newecoroses_delivery_pincode');
            if (savedPin) setDeliveryPincode(savedPin);
            if (savedLoc) setDeliveryArea(savedLoc);

            const savedMsg = localStorage.getItem('ner_message_card');
            if (savedMsg) {
                setMessageCardText(savedMsg);
                setMessageSaved(true);
            }

            const savedOccasion = localStorage.getItem('ner_cart_occasion');
            if (savedOccasion) {
                setSelectedOccasion(savedOccasion);
            }

            const savedP = sessionStorage.getItem('ner_addon_personalisation');
            if (savedP) {
                setPersonalisationData(JSON.parse(savedP));
            }

            const savedSchedule = loadStoredDeliverySchedule();
            setSelectedDateISO(savedSchedule.dateISO);
            setSelectedSlotId(savedSchedule.slotId);

            const savedOffer = sessionStorage.getItem('ner_10pct_offer_applied');
            if (savedOffer === 'true') {
                setIsOfferApplied(true);
            }

            // Returning from Google sign-in: put back everything the customer had typed / chosen
            resumeRef.current = consumeResume();
            const snapRaw = sessionStorage.getItem(CART_SNAPSHOT_KEY);
            if (snapRaw) {
                sessionStorage.removeItem(CART_SNAPSHOT_KEY);
                const snap = JSON.parse(snapRaw);
                if (typeof snap.messageCardText === 'string') setMessageCardText(snap.messageCardText);
                if (typeof snap.messageRecipient === 'string') setMessageRecipient(snap.messageRecipient);
                if (typeof snap.messageSender === 'string') setMessageSender(snap.messageSender);
                if (snap.messageTone) setMessageTone(snap.messageTone);
                if (snap.messageSaved) setMessageSaved(true);
                if (snap.isMessageCardOpen) setIsMessageCardOpen(true);
                if (snap.selectedOccasion) setSelectedOccasion(snap.selectedOccasion);
                if (snap.isOfferApplied) setIsOfferApplied(true);
                if (snap.personalisationData && typeof snap.personalisationData === 'object') setPersonalisationData(snap.personalisationData);
                if (typeof snap.selectedDateISO === 'string' && snap.selectedDateISO >= deliveryBounds.minDateISO && snap.selectedDateISO <= deliveryBounds.maxDateISO) {
                    const slot = isSlotAvailableForDate(snap.selectedSlotId, snap.selectedDateISO)
                        ? snap.selectedSlotId
                        : getFirstAvailableSlotForDate(snap.selectedDateISO);
                    setSelectedDateISO(snap.selectedDateISO);
                    setSelectedSlotId(slot);
                    saveStoredDeliverySchedule({ dateISO: snap.selectedDateISO, slotId: slot });
                }
            }
        } catch {}
    }, []);

    // Save every unsaved choice before the browser leaves for Google (cart items are already in localStorage)
    const snapshotCartState = () => {
        try {
            sessionStorage.setItem(CART_SNAPSHOT_KEY, JSON.stringify({
                messageCardText, messageRecipient, messageSender, messageTone, messageSaved, isMessageCardOpen,
                selectedOccasion, selectedDateISO, selectedSlotId, isOfferApplied, personalisationData,
            }));
            if (selectedOccasion) localStorage.setItem('ner_cart_occasion', selectedOccasion);
            saveStoredDeliverySchedule({ dateISO: selectedDateISO, slotId: selectedSlotId });
        } catch {}
    };

    // Keep this page in step with sign-in/out happening elsewhere (session expiry, wishlist drawer...)
    useEffect(() => {
        const sync = () => {
            const u = readStoredCustomer();
            if (u && (u as { verified?: boolean }).verified) {
                setIsVerified(true);
                setVerifiedUser({ email: u.email, name: u.name, phone: u.phone });
            } else {
                setIsVerified(false);
                setVerifiedUser(null);
            }
        };
        window.addEventListener('ner:auth-changed', sync);
        return () => window.removeEventListener('ner:auth-changed', sync);
    }, []);

    const handleSignOut = async () => {
        await signOutCustomer();
        setIsVerified(false);
        setVerifiedUser(null);
    };

    const handleToggleOffer = (apply: boolean) => {
        setIsOfferApplied(apply);
        try {
            if (apply) sessionStorage.setItem('ner_10pct_offer_applied', 'true');
            else sessionStorage.removeItem('ner_10pct_offer_applied');
        } catch {}
    };

    const handleSelectDeliveryDate = (nextDateISO: string) => {
        if (!nextDateISO) return;
        const clamped =
            nextDateISO < deliveryBounds.minDateISO
                ? deliveryBounds.minDateISO
                : nextDateISO > deliveryBounds.maxDateISO
                ? deliveryBounds.maxDateISO
                : nextDateISO;
        const nextSlot = isSlotAvailableForDate(selectedSlotId, clamped)
            ? selectedSlotId
            : getFirstAvailableSlotForDate(clamped);
        setSelectedDateISO(clamped);
        setSelectedSlotId(nextSlot);
        saveStoredDeliverySchedule({ dateISO: clamped, slotId: nextSlot });
    };

    const handleSelectDeliverySlot = (slotId: DeliverySlotOption['id']) => {
        if (!isSlotAvailableForDate(slotId, selectedDateISO)) return;
        setSelectedSlotId(slotId);
        saveStoredDeliverySchedule({ dateISO: selectedDateISO, slotId });
    };

    const handleSelectOccasion = (id: string) => {
        setSelectedOccasion(id);
        setOccasionError(false);
        try {
            localStorage.setItem('ner_cart_occasion', id);
        } catch {}
    };

    // Smart delivery date & schedule logic:
    // IST = UTC + 5:30. Same-day delivery accepted until 8:00 PM (20:00 IST).
    // After 8:00 PM IST, delivery is automatically scheduled for the next day.
    const deliveryInfo = useMemo(() => {
        const display = formatDeliveryDateDisplay(selectedDateISO);
        const activeSlot = getSlotById(selectedSlotId);
        return {
            isSameDay: !deliveryBounds.isPastCutoff && display.isToday,
            isPastCutoff: deliveryBounds.isPastCutoff,
            isPreOrder: display.isPreOrder,
            cutoffHour: 20,
            dateFormatted: display.formattedDate,
            fullFormatted: display.fullFormatted,
            bannerText: display.isPreOrder
                ? `Pre-Order: ${display.fullFormatted}`
                : `Delivery ${display.fullFormatted}`,
            windowText: activeSlot.label,
        };
    }, [selectedDateISO, selectedSlotId, deliveryBounds.isPastCutoff]);

    // Calculate subtotal & estimated MRP savings
    const hasUnpricedItems = useMemo(() => {
        return items.some((item) => !item.price || Number(item.price) <= 0);
    }, [items]);

    const subtotal = useMemo(() => {
        return items.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);
    }, [items]);

    const estimatedSavings = useMemo(() => {
        return Math.max(200, Math.round(subtotal * 0.12));
    }, [subtotal]);

    const estimatedMRP = subtotal + estimatedSavings;

    // 10% discount up to ₹120 only when customer clicks Apply (never auto-applied)
    const eligibleDiscountAmount = useMemo(() => {
        if (hasUnpricedItems || subtotal <= 0) return 0;
        return calculateAutoDiscount(subtotal);
    }, [subtotal, hasUnpricedItems]);

    const discountAmount = isOfferApplied ? eligibleDiscountAmount : 0;

    const totalBill = Math.max(0, subtotal - discountAmount);

    // Save message card to localStorage
    const handleSaveMessageCard = () => {
        const fullMessage = [
            messageRecipient ? `To: ${messageRecipient}` : '',
            messageCardText ? `"${messageCardText}"` : '',
            messageSender ? `From: ${messageSender}` : ''
        ].filter(Boolean).join('\n');

        if (fullMessage) {
            localStorage.setItem('ner_message_card', fullMessage);
            setMessageSaved(true);
        }
    };

    // Dynamic occasion-based add-ons (only showing active items with actual pictures)
    const occasionAddons = useMemo(() => {
        if (!selectedOccasion) return [];
        const ids = OCCASION_RECOMMENDATION_MAP[selectedOccasion] || [];
        return ids
            .map(id => liveAddons.find(a => a.id === id))
            .filter((item): item is AddonItem => Boolean(item && item.isActive !== false && addonHasImage(item)));
    }, [selectedOccasion, liveAddons]);

    // Personalise your gift products (only showing active items with actual pictures)
    const personaliseAddons = useMemo(() => {
        return liveAddons
            .filter(item => item.isActive !== false && (item.personalisable || item.category === 'personalisation') && addonHasImage(item));
    }, [liveAddons]);

    // Premium add-ons prioritised by selected occasion (only showing active items with actual pictures)
    const premiumAddons = useMemo(() => {
        const pool = PREMIUM_ADDON_IDS
            .map(id => liveAddons.find(a => a.id === id))
            .filter((item): item is AddonItem => Boolean(item && item.isActive !== false && addonHasImage(item)));
        if (!selectedOccasion) return pool;
        return [...pool].sort((a, b) => {
            const aMatch = a.occasions.includes(selectedOccasion) || a.occasions.includes('all');
            const bMatch = b.occasions.includes(selectedOccasion) || b.occasions.includes('all');
            if (aMatch && !bMatch) return -1;
            if (!aMatch && bMatch) return 1;
            return 0;
        });
    }, [selectedOccasion, liveAddons]);

    // Filter universal/catalogue addons by category tab (only showing active items with actual pictures)
    const filteredAddons = useMemo(() => {
        if (selectedAddonCategory === 'all') {
            return UNIVERSAL_ADDON_IDS
                .map(id => liveAddons.find(a => a.id === id))
                .filter((item): item is AddonItem => Boolean(item && item.isActive !== false && addonHasImage(item)));
        }
        return liveAddons.filter(a => a.isActive !== false && a.category === selectedAddonCategory && addonHasImage(a));
    }, [selectedAddonCategory, liveAddons]);

    // Filter category tabs to only those with at least one active image-ready product
    const availableCategories = useMemo(() => {
        return ADDON_CATEGORIES.filter(tab => {
            if (tab.id === 'all') return true;
            return liveAddons.some(a => a.isActive !== false && a.category === tab.id && addonHasImage(a));
        });
    }, [liveAddons]);

    const handleOpenPersonalisation = (addon: AddonItem) => {
        const existing = personalisationData[addon.id] || { message: '', recipientName: '', note: '' };
        setActivePersonalisationInput({
            message: existing.message || '',
            recipientName: existing.recipientName || '',
            note: existing.note || '',
        });
        setPersonalisationModalItem(addon);
    };

    const handleSavePersonalisation = () => {
        if (!personalisationModalItem) return;
        const updated = {
            ...personalisationData,
            [personalisationModalItem.id]: { ...activePersonalisationInput }
        };
        setPersonalisationData(updated);
        try {
            sessionStorage.setItem('ner_addon_personalisation', JSON.stringify(updated));
        } catch {}

        if (!items.some(i => i.id === personalisationModalItem.id)) {
            addItem({
                id: personalisationModalItem.id,
                name: personalisationModalItem.name,
                slug: personalisationModalItem.id,
                price: personalisationModalItem.price,
                image_url: personalisationModalItem.image_url,
            });
        }
        setPersonalisationModalItem(null);
    };

    const scrollShelf = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
        if (ref.current) {
            const amount = direction === 'left' ? -260 : 260;
            ref.current.scrollBy({ left: amount, behavior: 'smooth' });
        }
    };

    const buildCartWhatsAppUrl = (userOverride?: { email: string; name: string; phone: string }) => {
        const u = userOverride || verifiedUser;
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.newecoroses.com';
        const itemLines = items.map((item, idx) => {
            const p = Number(item.price) || 0;
            const priceLabel = p > 0 ? `₹${p.toLocaleString('en-IN')}` : 'Price on Request';
            return `${idx + 1}. ${item.name} (Qty: ${item.quantity}) — ${priceLabel}\n   ${origin}/product/${item.slug}`;
        });
        const customerLines = [
            u?.name ? `Name: ${u.name}` : '',
            u?.phone ? `Phone: ${u.phone}` : '',
            u?.email ? `Email: ${u.email}` : '',
            selectedOccasion ? `Occasion: ${selectedOccasion}` : '',
            `Preferred Delivery: ${deliveryInfo.fullFormatted} (${deliveryInfo.windowText})`,
        ].filter(Boolean);

        const message = [
            'Hi! I would like to enquire & place an order on WhatsApp:',
            '',
            ...itemLines,
            ...(customerLines.length ? ['', 'Customer Details:', ...customerLines] : []),
            '',
            'Please share final quote & availability. Thank you!',
        ].join('\n');

        return `https://wa.me/${whatsappPhone.replace(/\D/g, '') || FALLBACK_WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
    };

    const openWhatsAppEnquiry = (userOverride?: { email: string; name: string; phone: string }) => {
        const waUrl = buildCartWhatsAppUrl(userOverride);
        setWpRedirectUrl(waUrl);
        const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
        if (!win) {
            window.location.href = waUrl;
        }
    };

    // Auth drawer completed callback
    const handleAuthSuccess = (userData: { email: string; name: string; phone: string }) => {
        setIsVerified(true);
        setVerifiedUser(userData);
        setIsAuthDrawerOpen(false);
        // Products without a fixed price MUST NOT go to checkout — route to WhatsApp (wp) instead
        if (hasUnpricedItems) {
            openWhatsAppEnquiry(userData);
            return;
        }
        router.push('/checkout');
    };

    // Main CTA button click (Occasion is mandatory before proceeding)
    const handleMainCtaClick = () => {
        if (!selectedOccasion) {
            setOccasionError(true);
            occasionSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        // Save occasion to localStorage for checkout
        try {
            localStorage.setItem('ner_cart_occasion', selectedOccasion);
        } catch {}

        if (!isVerified) {
            setStartAtPhone(false);
            setIsAuthDrawerOpen(true);
        } else if (!normalizePhone(verifiedUser?.phone || '')) {
            // signed in with Google but no delivery mobile number yet
            setStartAtPhone(true);
            setIsAuthDrawerOpen(true);
        } else if (hasUnpricedItems) {
            openWhatsAppEnquiry();
        } else {
            router.push('/checkout');
        }
    };

    // After Google sign-in: carry on to checkout (or ask for the mobile number first)
    useEffect(() => {
        if (resumeDone.current || resumeRef.current !== 'checkout' || items.length === 0) return;
        resumeDone.current = true;
        const u = readStoredCustomer();
        if (!u) return;
        if (normalizePhone(u.phone)) {
            handleAuthSuccess({ email: u.email, name: u.name, phone: u.phone });
        } else {
            setStartAtPhone(true);
            setIsAuthDrawerOpen(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items.length]);

    // Universal Add-ons renderer (Used for PC under login button & Mobile under occasions)
    const renderUniversalAddons = (device: 'mobile' | 'desktop') => {
        const scrollRef = device === 'desktop' ? addonsScrollRefDesktop : addonsScrollRefMobile;
        return (
            <div className="bg-white border border-black/[0.08] rounded-[16px] p-4 shadow-2xs space-y-3.5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="relative w-6 h-6 rounded-md overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                            <Image
                                src="/images/cart/make-it-extra-special.jpg"
                                alt="Make It Extra Special"
                                fill
                                className="object-cover"
                                sizes="24px"
                            />
                        </div>
                        <div>
                            <h3 className="font-sans text-[14.5px] font-bold text-[#111] tracking-tight">
                                Make Your Gift Extra Special
                            </h3>
                            <p className="text-[11px] text-[#666]">
                                Little additions that make every gift more memorable.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsAddonsExpanded(!isAddonsExpanded)}
                        className="p-1 text-gray-500 hover:text-black cursor-pointer"
                        aria-label="Toggle section"
                    >
                        {isAddonsExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                </div>

                {isAddonsExpanded && (
                    <>
                        {/* Category Filter Tabs */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11.5px] font-bold select-none">
                            {availableCategories.map((tab) => {
                                const isActive = selectedAddonCategory === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setSelectedAddonCategory(tab.id)}
                                        className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                                            isActive
                                                ? 'bg-black text-white shadow-2xs'
                                                : 'bg-[#f5f5f5] hover:bg-[#eaeaea] text-[#666]'
                                        }`}
                                    >
                                        <span>{tab.icon}</span>
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Horizontal Addons Row */}
                        <div className="relative">
                            <div
                                ref={scrollRef}
                                className="flex items-start gap-3.5 overflow-x-auto no-scrollbar py-1 scroll-smooth"
                            >
                                {filteredAddons.map((addon) => {
                                    const isAlreadyInCart = items.some(i => i.id === addon.id);
                                    return (
                                        <div
                                            key={`${device}-${addon.id}`}
                                            className="flex-shrink-0 w-[115px] sm:w-[130px] flex flex-col group select-none"
                                        >
                                            {/* Addon Image with Overlay '+' Button */}
                                            <div className="relative w-full h-[115px] sm:h-[130px] rounded-[12px] overflow-hidden bg-gray-50 border border-black/[0.08]">
                                                <Image
                                                    src={addon.image_url || '/images/placeholder.webp'}
                                                    alt={addon.name}
                                                    fill
                                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                    sizes="130px"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = '/images/placeholder.webp';
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (isAlreadyInCart) {
                                                            removeItem(addon.id);
                                                        } else if (addon.personalisable) {
                                                            handleOpenPersonalisation(addon);
                                                        } else {
                                                            addItem({
                                                                id: addon.id,
                                                                name: addon.name,
                                                                slug: addon.id,
                                                                price: addon.price,
                                                                image_url: addon.image_url,
                                                            });
                                                        }
                                                    }}
                                                    className={`absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer ${
                                                        isAlreadyInCart
                                                            ? 'bg-black text-white hover:bg-neutral-800'
                                                            : 'bg-white hover:bg-black hover:text-white text-black border border-black/20'
                                                    }`}
                                                    title={isAlreadyInCart ? 'Remove from order' : 'Add to order'}
                                                >
                                                    {isAlreadyInCart ? (
                                                        <Check size={14} className="stroke-[3]" />
                                                    ) : (
                                                        <Plus size={15} className="stroke-[2.5]" />
                                                    )}
                                                </button>
                                            </div>

                                            {/* Name */}
                                            <div className="mt-1.5 text-[11.5px] font-medium text-[#222] line-clamp-1 leading-snug">
                                                {addon.name}
                                            </div>

                                            {/* Price */}
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[12.5px] font-semibold text-[#111]">
                                                    ₹{addon.price}
                                                </span>
                                                {addon.originalPrice && (
                                                    <span className="text-[10px] text-gray-400 line-through font-normal">
                                                        ₹{addon.originalPrice}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Left & Right Scroll Arrow Buttons */}
                            {filteredAddons.length > 3 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => scrollShelf(scrollRef, 'left')}
                                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all active:scale-95 cursor-pointer z-10"
                                        aria-label="Scroll left"
                                    >
                                        <ChevronLeft size={15} className="stroke-[2.5]" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scrollShelf(scrollRef, 'right')}
                                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all active:scale-95 cursor-pointer z-10"
                                        aria-label="Scroll right"
                                    >
                                        <ChevronRight size={15} className="stroke-[2.5]" />
                                    </button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    };

    // Premium Add-ons renderer (Used for PC under login button & Mobile under occasions)
    const renderPremiumAddons = (device: 'mobile' | 'desktop') => {
        if (premiumAddons.length === 0) return null;
        const scrollRef = device === 'desktop' ? premiumScrollRefDesktop : premiumScrollRefMobile;
        return (
            <div className="bg-white border border-black/[0.08] rounded-[16px] p-4 shadow-2xs space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-md overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                            <Image
                                src="/images/cart/something-extra-special-icon.jpg"
                                alt="Something Extra Special"
                                fill
                                className="object-cover"
                                sizes="28px"
                            />
                        </div>
                        <div>
                            <h3 className="font-sans text-[14.5px] font-bold text-[#111] tracking-tight">
                                Something Extra Special
                            </h3>
                            <p className="text-[11px] text-[#666]">
                                Thoughtful upgrades for an unforgettable gifting experience.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative">
                    <div
                        ref={scrollRef}
                        className="flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1 scroll-smooth"
                    >
                        {premiumAddons.map((addon) => {
                            const inCart = items.some(i => i.id === addon.id);
                            return (
                                <div key={`${device}-${addon.id}`} className="flex-shrink-0 w-[175px] sm:w-[195px]">
                                    <AddonCard
                                        addon={addon}
                                        inCart={inCart}
                                        onAdd={() => addon.personalisable ? handleOpenPersonalisation(addon) : addItem({ id: addon.id, name: addon.name, slug: addon.id, price: addon.price, image_url: addon.image_url })}
                                        onRemove={() => removeItem(addon.id)}
                                        onPersonalise={addon.personalisable ? () => handleOpenPersonalisation(addon) : undefined}
                                        hasPersonalisation={Boolean(personalisationData[addon.id])}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    {premiumAddons.length > 2 && (
                        <>
                            <button
                                type="button"
                                onClick={() => scrollShelf(scrollRef, 'left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                aria-label="Scroll left"
                            >
                                <ChevronLeft size={15} className="stroke-[2.5]" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollShelf(scrollRef, 'right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                aria-label="Scroll right"
                            >
                                <ChevronRight size={15} className="stroke-[2.5]" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#fcfbfa] text-[#111] antialiased">
            {/* -- TOP HEADER WITH STEPPER (Reference Image 1) -- */}
            <header className="sticky top-0 z-40 bg-white border-b border-black/[0.08] shadow-2xs">
                <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between">
                    {/* Brand Logo */}
                    <Link href="/" className="flex items-center gap-2 group flex-shrink-0 select-none">
                        <Image
                            src="/favicon_io/android-chrome-512x512.png"
                            alt="New Eco Roses Logo"
                            width={32}
                            height={32}
                            priority
                            className="rounded-full transition-transform group-hover:scale-105"
                        />
                        <div className="flex items-center gap-2">
                            <span className="font-sans text-[19px] sm:text-[21px] font-black text-[#1c1917] tracking-tight">
                                ner
                            </span>
                            <div className="h-4 w-[1.5px] bg-[#1c1917]/25" />
                            <div className="flex flex-col text-[7.5px] font-extrabold tracking-[0.14em] uppercase text-[#1c1917] leading-none">
                                <span>NEW</span>
                                <span className="my-[1px]">ECO</span>
                                <span>ROSES</span>
                            </div>
                        </div>
                    </Link>

                    {/* Stepper Navigation (Login -> Address -> Payment) */}
                    <div className="flex items-center gap-3 sm:gap-6 md:gap-10 flex-1 justify-center max-w-[540px] mx-3">
                        {/* Step 1: Login */}
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <div
                                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold transition-all shadow-2xs overflow-hidden relative ${
                                    isVerified
                                        ? 'bg-[#16a34a] text-white'
                                        : 'border border-amber-300 bg-white'
                                }`}
                            >
                                {isVerified ? (
                                    <Check size={14} className="stroke-[3]" />
                                ) : (
                                    <Image
                                        src="/images/cart/login-icon.jpg"
                                        alt="Login"
                                        fill
                                        className="object-cover"
                                        sizes="28px"
                                    />
                                )}
                            </div>
                            <span
                                className={`text-[12px] sm:text-[13px] font-bold tracking-tight whitespace-nowrap ${
                                    isVerified ? 'text-[#16a34a]' : 'text-[#bfa81f]'
                                }`}
                            >
                                Login
                            </span>
                        </div>

                        {/* Connector 1 */}
                        <div className="h-[1.5px] w-8 sm:w-14 md:w-20 bg-black/[0.12] flex-shrink-0" />

                        {/* Step 2: Address */}
                        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-400">
                            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gray-100 border border-black/[0.08] flex items-center justify-center text-[11px] sm:text-xs font-semibold text-gray-500">
                                <MapPin size={13} />
                            </div>
                            <span className="text-[12px] sm:text-[13px] font-semibold text-gray-500 hidden sm:inline">
                                Address
                            </span>
                        </div>

                        {/* Connector 2 */}
                        <div className="h-[1.5px] w-8 sm:w-14 md:w-20 bg-black/[0.12] flex-shrink-0" />

                        {/* Step 3: Payment */}
                        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-400">
                            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gray-100 border border-black/[0.08] flex items-center justify-center text-[11px] sm:text-xs font-semibold text-gray-500">
                                <CreditCard size={13} />
                            </div>
                            <span className="text-[12px] sm:text-[13px] font-semibold text-gray-500 hidden sm:inline">
                                Payment
                            </span>
                        </div>
                    </div>

                    {/* Right support / Back link */}
                    <Link
                        href="/shop"
                        className="text-[12px] font-medium text-[#666] hover:text-[#111] transition-colors whitespace-nowrap hidden md:inline-flex items-center gap-1"
                    >
                        <span>Continue Shopping</span>
                    </Link>
                </div>
            </header>

            {/* -- MAIN CART CONTENT CONTAINER -- */}
            <main className="max-w-[1180px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
                {/* Cart Heading */}
                <div className="mb-5 flex items-baseline gap-2.5">
                    <h1 className="font-sans text-2xl sm:text-[26px] font-black text-[#111] tracking-tight">
                        Cart
                    </h1>
                    <span className="text-[#888] font-bold text-lg">•</span>
                    <span className="text-sm sm:text-base font-normal text-[#666]">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </span>
                </div>

                {/* Empty Cart State */}
                {items.length === 0 ? (
                    <div className="bg-white border border-black/[0.08] rounded-[20px] p-10 sm:p-16 text-center max-w-lg mx-auto shadow-2xs my-8">
                        <div className="w-16 h-16 bg-[#faf8f0] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#bfa81f]/20">
                            <ShoppingBag size={28} className="text-[#bfa81f]" />
                        </div>
                        <h2 className="font-sans text-xl sm:text-2xl font-black text-[#111] mb-2 tracking-tight">
                            Your cart is empty
                        </h2>
                        <p className="text-xs sm:text-sm text-[#666] max-w-xs mx-auto mb-6 font-medium">
                            Explore our handcrafted luxury bouquets, flowers &amp; celebratory hampers.
                        </p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs uppercase tracking-wider font-bold shadow-sm transition-all"
                        >
                            <span>Explore Collections</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                ) : (
                    /* -- 2-Column Layout (Matches Reference Image 1) -- */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                        
                        {/* -- LEFT COLUMN (7 COLS): Deliver Card + Product List + Occasion + Addon Shelf -- */}
                        <div className="lg:col-span-7 space-y-4">
                            
                            {/* 1. Deliver To Card */}
                            <div className="bg-white border border-[#e8e4dc] rounded-[16px] p-4 flex items-center justify-between shadow-2xs gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-full bg-gray-100 border border-black/[0.08] flex items-center justify-center flex-shrink-0 text-black">
                                        <MapPin size={18} className="stroke-[2.3] text-black" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <div className="text-[13.5px] font-semibold text-[#111] tracking-tight leading-snug">
                                                Deliver to: {deliveryPincode}
                                            </div>
                                            <FreeDeliveryPillButton onClick={() => setIsLocationModalOpen(true)} showScooter={false} />
                                        </div>
                                        <div className="text-[12px] text-[#666] font-medium leading-tight mt-0.5 truncate">
                                            {deliveryArea}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setIsLocationModalOpen(true)}
                                        className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.18] hover:border-black/[0.35] bg-white hover:bg-gray-50 text-[12px] font-medium text-[#111] transition-all cursor-pointer shadow-2xs"
                                    >
                                        Change
                                    </button>
                                </div>
                            </div>

                            {/* 2. Delivery Date Header + Product Rows */}
                            <div className="bg-white border border-[#e8e4dc] rounded-[16px] overflow-hidden shadow-2xs">
                                {/* Attractive, warm luxury banner with perfectly aligned delivery badge */}
                                <div className="bg-gradient-to-r from-[#fbf9f5] via-[#f7f5ed] to-[#f2f9f4] px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ece7dc]">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-full bg-white shadow-2xs border border-gray-300 flex items-center justify-center flex-shrink-0 text-black">
                                            <Calendar size={15} className="stroke-[2.4] text-black" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-baseline gap-1.5 flex-wrap">
                                                <span className="text-[13.5px] font-bold text-[#1c1917] tracking-tight">
                                                    {deliveryInfo.bannerText}
                                                </span>
                                                <span className="text-[11.5px] text-[#78716c] font-medium">
                                                    ({deliveryInfo.windowText})
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Perfectly Aligned Attractive Same-Day / Next-Day / Pre-Order Pill */}
                                    <div className="flex-shrink-0 flex items-center">
                                        {deliveryInfo.isPreOrder ? (
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#fefce8] border border-[#bfa81f]/40 text-[#854d0e] shadow-2xs">
                                                <span className="w-2 h-2 rounded-full bg-[#bfa81f] flex-shrink-0" />
                                                <span className="text-[11.5px] sm:text-xs font-bold tracking-wide whitespace-nowrap">
                                                    Pre-Order Scheduled
                                                </span>
                                            </div>
                                        ) : deliveryInfo.isSameDay ? (
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#16a34a]/[0.08] border border-[#16a34a]/30 text-[#16a34a] shadow-2xs">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse flex-shrink-0" />
                                                    <span className="text-[11.5px] sm:text-xs font-bold text-[#16a34a] tracking-wide whitespace-nowrap">
                                                        Same-Day Delivery
                                                    </span>
                                                </div>
                                                <span className="text-[#16a34a]/30 font-light hidden sm:inline">|</span>
                                                <span className="text-[11px] sm:text-xs font-bold text-[#16a34a] whitespace-nowrap hidden sm:inline">
                                                    Order by 8:00 PM
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-amber-900 shadow-2xs">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                                                    <span className="text-[11.5px] sm:text-xs font-bold text-amber-900 tracking-wide whitespace-nowrap">
                                                        Next-Day Delivery
                                                    </span>
                                                </div>
                                                <span className="text-amber-300 font-light hidden sm:inline">|</span>
                                                <span className="text-[11px] font-semibold text-amber-800 whitespace-nowrap hidden sm:inline">
                                                    After 8:00 PM cutoff
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Delivery Date (Up to 3 Months Pre-Order) & 3 Delivery Slots */}
                                <div className="px-4 sm:px-5 py-3 bg-[#fcfbf8] border-b border-[#ece7dc] space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[11.5px] font-bold text-[#1c1917] uppercase tracking-wider">
                                            Choose Date &amp; Pre-Order (Up to 3 Months)
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {!deliveryBounds.isPastCutoff && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectDeliveryDate(deliveryBounds.todayISO)}
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                                        selectedDateISO === deliveryBounds.todayISO
                                                            ? 'bg-[#111] text-white border-[#111]'
                                                            : 'bg-white text-[#1c1917] border-black/[0.12] hover:border-black/30'
                                                    }`}
                                                >
                                                    Today
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleSelectDeliveryDate(deliveryBounds.tomorrowISO)}
                                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                                    selectedDateISO === deliveryBounds.tomorrowISO
                                                        ? 'bg-[#111] text-white border-[#111]'
                                                        : 'bg-white text-[#1c1917] border-black/[0.12] hover:border-black/30'
                                                }`}
                                            >
                                                Tomorrow
                                            </button>
                                            <PreorderCalendarButton
                                                selectedDateISO={selectedDateISO}
                                                minDateISO={deliveryBounds.minDateISO}
                                                maxDateISO={deliveryBounds.maxDateISO}
                                                onSelectDateISO={handleSelectDeliveryDate}
                                                buttonLabel="Pre-Order Date"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-[11px] font-semibold text-[#666] block mb-1.5">
                                            Select Delivery Time Slot
                                        </span>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            {DELIVERY_SLOTS.map(slot => {
                                                const available = isSlotAvailableForDate(slot.id, selectedDateISO);
                                                const active = selectedSlotId === slot.id;
                                                return (
                                                    <button
                                                        key={slot.id}
                                                        type="button"
                                                        disabled={!available}
                                                        onClick={() => handleSelectDeliverySlot(slot.id)}
                                                        className={`p-2.5 rounded-xl border text-left transition-all ${
                                                            !available
                                                                ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed opacity-60'
                                                                : active
                                                                ? 'bg-[#fefce8] border-[#bfa81f] text-[#111] shadow-2xs cursor-pointer ring-1 ring-[#bfa81f]/30'
                                                                : 'bg-white border-black/[0.12] text-[#1c1917] hover:border-[#bfa81f]/60 cursor-pointer'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="text-[11.5px] font-bold">{slot.label}</span>
                                                            {active && <Check size={12} className="text-[#8a7510] stroke-[2.8]" />}
                                                        </div>
                                                        <span className="text-[10px] text-[#666] block mt-0.5">
                                                            {available ? slot.subtitle : 'Slot closed for today'}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Items Container */}
                                <div className="bg-white divide-y divide-black/[0.06] p-4 space-y-4">
                                    {items.map((item) => {
                                        const price = Number(item.price) || 0;
                                        return (
                                            <div key={item.id} className="pt-3 first:pt-0 flex gap-4 items-start relative">
                                                {/* Thumbnail */}
                                                <Link
                                                    href={`/product/${item.slug}`}
                                                    className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-[12px] overflow-hidden bg-gray-50 border border-black/[0.08] flex-shrink-0"
                                                >
                                                    <Image
                                                        src={item.image_url || '/images/placeholder.webp'}
                                                        alt={item.name}
                                                        fill
                                                        className="object-cover hover:scale-105 transition-transform duration-300"
                                                        sizes="90px"
                                                    />
                                                </Link>

                                                {/* Title & Price & Qty */}
                                                <div className="flex-1 min-w-0 pr-6">
                                                    <Link
                                                        href={`/product/${item.slug}`}
                                                        className="font-sans text-[14.5px] sm:text-[15px] font-semibold text-[#111] hover:text-[#bfa81f] transition-colors leading-snug line-clamp-1"
                                                    >
                                                        {item.name}
                                                    </Link>

                                                    <div className="text-[15px] font-bold text-[#111] mt-1">
                                                        {price > 0 ? (
                                                            `₹${price.toLocaleString('en-IN')}`
                                                        ) : (
                                                            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                                                Price on Request · WP Enquiry
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Dropdown Qty Selector (Matches "Qty 1 ?" in Image 1) */}
                                                    <div className="relative inline-block mt-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setQtyDropdownOpenId(qtyDropdownOpenId === item.id ? null : item.id)}
                                                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] border border-black/[0.18] hover:border-black/[0.3] bg-white text-[12px] font-medium text-[#111] cursor-pointer shadow-2xs"
                                                        >
                                                            <span>Qty {item.quantity}</span>
                                                            <ChevronDown size={12} className="stroke-[2.5]" />
                                                        </button>

                                                        {qtyDropdownOpenId === item.id && (
                                                            <div className="absolute left-0 top-full mt-1 w-24 bg-white border border-black/[0.12] rounded-[10px] shadow-lg py-1 z-30 max-h-48 overflow-y-auto">
                                                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                                                    <button
                                                                        key={num}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            updateQuantity(item.id, num);
                                                                            setQtyDropdownOpenId(null);
                                                                        }}
                                                                        className={`w-full text-left px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                                                            item.quantity === num
                                                                                ? 'bg-[#bfa81f] text-white'
                                                                                : 'text-[#111] hover:bg-gray-100'
                                                                        }`}
                                                                    >
                                                                        Qty {num}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Remove (X) Button */}
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="absolute top-0 right-0 p-1 text-gray-400 hover:text-black transition-colors cursor-pointer rounded-full"
                                                    title="Remove item"
                                                >
                                                    <X size={16} className="stroke-[2.2]" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 3. Occasion Checklist (Mandatory Selection) */}
                            <div
                                ref={occasionSectionRef}
                                className={`bg-white rounded-[16px] p-4 sm:p-5 shadow-2xs transition-all border ${
                                    occasionError
                                        ? 'border-rose-500 ring-4 ring-rose-500/20 bg-rose-50/15 shadow-md'
                                        : 'border-black/[0.08]'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                                            <Image
                                                src="/images/cart/occasion-icon.jpg"
                                                alt="What's the Occasion"
                                                fill
                                                className="object-cover"
                                                sizes="32px"
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-sans text-[14.5px] sm:text-[15px] font-bold text-[#111] tracking-tight">
                                                    What&apos;s the Occasion?
                                                </h3>
                                                <span className="px-1.5 py-0.5 rounded-[4px] bg-rose-500 text-white text-[9.5px] font-bold uppercase tracking-wide">
                                                    Mandatory
                                                </span>
                                            </div>
                                            <p className="text-[11.5px] text-[#666] font-normal leading-tight">
                                                Let us make your gift even more special. Choose the occasion to discover thoughtful additions.
                                            </p>
                                        </div>
                                    </div>
                                    {selectedOccasion && (
                                        <span className="text-[11px] font-semibold text-[#16a34a] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 hidden sm:inline-flex items-center gap-1">
                                            <Check size={12} className="stroke-[3]" /> Selected
                                        </span>
                                    )}
                                </div>

                                {occasionError && (
                                    <div className="mb-3 px-3.5 py-2.5 rounded-[10px] bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2.5 shadow-2xs">
                                        <AlertCircle size={16} className="flex-shrink-0 text-rose-600" />
                                        <span>Action Required: Please select an occasion below to continue to checkout.</span>
                                    </div>
                                )}

                                {/* Occasion checklist options */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                                    {OCCASIONS.map((occ) => {
                                        const isSelected = selectedOccasion === occ.id;
                                        return (
                                            <button
                                                key={occ.id}
                                                type="button"
                                                onClick={() => handleSelectOccasion(occ.id)}
                                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] text-left text-[12.5px] transition-all cursor-pointer border ${
                                                    isSelected
                                                        ? 'bg-black text-white border-black font-semibold shadow-xs'
                                                        : 'bg-[#fafafa] hover:bg-white text-[#111] border-black/[0.08] hover:border-black/30 font-medium'
                                                }`}
                                            >
                                                <div
                                                    className={`w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0 transition-all ${
                                                        isSelected
                                                            ? 'ring-1.5 ring-white shadow-xs scale-105'
                                                            : 'bg-white shadow-2xs border border-black/[0.06]'
                                                    }`}
                                                >
                                                    <Image
                                                        src={occ.image}
                                                        alt={occ.label}
                                                        width={28}
                                                        height={28}
                                                        className="object-cover w-full h-full"
                                                    />
                                                </div>
                                                <span className="truncate flex-1 font-semibold">{occ.label}</span>
                                                <div
                                                    className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 border ${
                                                        isSelected
                                                            ? 'bg-white text-black border-white'
                                                            : 'border-black/[0.2] bg-white'
                                                    }`}
                                                >
                                                    {isSelected && <Check size={11} className="stroke-[3.5]" />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {!selectedOccasion && (
                                    <div className="mt-3.5 pt-3.5 border-t border-black/[0.06] flex items-center gap-2.5 text-[#888] text-[12px] bg-amber-50/30 p-2.5 rounded-[10px]">
                                        <Sparkles size={14} className="text-[#bfa81f] flex-shrink-0" />
                                        <span>Select an occasion above to discover personalized gift add-ons and curated recommendations.</span>
                                    </div>
                                )}
                            </div>

                            {/* ── SECTION A: OCCASION RECOMMENDATIONS ── */}
                            {selectedOccasion && occasionAddons.length > 0 && (
                                <div className="bg-white border border-black/[0.08] rounded-[16px] p-4 shadow-2xs space-y-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="relative w-6 h-6 rounded-md overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                                                <Image
                                                    src="/images/cart/recommended-addons-icon.jpg"
                                                    alt="Recommended Add-ons"
                                                    fill
                                                    className="object-cover"
                                                    sizes="24px"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="font-sans text-[14.5px] font-bold text-[#111] tracking-tight">
                                                    Recommended Add-ons for {OCCASIONS.find(o => o.id === selectedOccasion)?.label || 'This Occasion'}
                                                </h3>
                                                <p className="text-[11px] text-[#666]">
                                                    Thoughtfully selected additions to make your gift unforgettable.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <div
                                            ref={occasionScrollRef}
                                            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1 scroll-smooth"
                                        >
                                            {occasionAddons.map((addon) => {
                                                const inCart = items.some(i => i.id === addon.id);
                                                return (
                                                    <div key={addon.id} className="flex-shrink-0 w-[180px] sm:w-[200px]">
                                                        <AddonCard
                                                            addon={addon}
                                                            inCart={inCart}
                                                            onAdd={() => addon.personalisable ? handleOpenPersonalisation(addon) : addItem({ id: addon.id, name: addon.name, slug: addon.id, price: addon.price, image_url: addon.image_url })}
                                                            onRemove={() => removeItem(addon.id)}
                                                            onPersonalise={addon.personalisable ? () => handleOpenPersonalisation(addon) : undefined}
                                                            hasPersonalisation={Boolean(personalisationData[addon.id])}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {occasionAddons.length > 2 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => scrollShelf(occasionScrollRef, 'left')}
                                                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                                    aria-label="Scroll left"
                                                >
                                                    <ChevronLeft size={15} className="stroke-[2.5]" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => scrollShelf(occasionScrollRef, 'right')}
                                                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                                    aria-label="Scroll right"
                                                >
                                                    <ChevronRight size={15} className="stroke-[2.5]" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ── SECTION B: PERSONALISED GIFTS ── */}
                            {personaliseAddons.length > 0 && (
                                <div className="bg-white border border-black/[0.08] rounded-[16px] p-4 shadow-2xs space-y-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-md overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                                                <Image
                                                    src="/images/cart/make-it-personal-icon.jpg"
                                                    alt="Make It Personal"
                                                    fill
                                                    className="object-cover"
                                                    sizes="28px"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="font-sans text-[14.5px] font-bold text-[#111] tracking-tight">
                                                    Make It Personal
                                                </h3>
                                                <p className="text-[11px] text-[#666]">
                                                    Add a personal touch that makes your gift truly yours.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <div
                                            ref={personaliseScrollRef}
                                            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1 scroll-smooth"
                                        >
                                            {personaliseAddons.map((addon) => {
                                                const inCart = items.some(i => i.id === addon.id);
                                                return (
                                                    <div key={addon.id} className="flex-shrink-0 w-[180px] sm:w-[200px]">
                                                        <AddonCard
                                                            addon={addon}
                                                            inCart={inCart}
                                                            onAdd={() => handleOpenPersonalisation(addon)}
                                                            onRemove={() => removeItem(addon.id)}
                                                            onPersonalise={() => handleOpenPersonalisation(addon)}
                                                            hasPersonalisation={Boolean(personalisationData[addon.id])}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {personaliseAddons.length > 2 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => scrollShelf(personaliseScrollRef, 'left')}
                                                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                                    aria-label="Scroll left"
                                                >
                                                    <ChevronLeft size={15} className="stroke-[2.5]" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => scrollShelf(personaliseScrollRef, 'right')}
                                                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2.5 w-7 h-7 rounded-full bg-white text-black shadow-md border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer z-10"
                                                    aria-label="Scroll right"
                                                >
                                                    <ChevronRight size={15} className="stroke-[2.5]" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ── FOR MOBILE ONLY (< lg): Universal Add-ons & Premium Add-ons Flow In Main Column ── */}
                            <div className="lg:hidden space-y-4">
                                {renderUniversalAddons('mobile')}
                                {renderPremiumAddons('mobile')}
                            </div>
                        </div>

                        {/* -- RIGHT COLUMN (5 COLS): Message Card + Coupon + nerCash + Total Bill -- */}
                        <div className="lg:col-span-5 space-y-3.5">
                            
                            {/* 1. Add Message Card FREE (Reference Image 1) */}
                            <div className="bg-white border border-black/[0.08] rounded-[16px] overflow-hidden shadow-2xs">
                                <button
                                    type="button"
                                    onClick={() => setIsMessageCardOpen(!isMessageCardOpen)}
                                    className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-amber-200/80 flex items-center justify-center flex-shrink-0 bg-white shadow-2xs">
                                            <Image
                                                src="/images/cart/message-card-icon.jpg"
                                                alt="Message Card"
                                                fill
                                                className="object-cover"
                                                sizes="32px"
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[13.5px] font-semibold text-[#111] tracking-tight">
                                                    Add Message Card
                                                </span>
                                                <span className="px-2 py-0.5 rounded-[5px] bg-[#16a34a] text-white text-[10px] font-black tracking-wide uppercase">
                                                    FREE
                                                </span>
                                            </div>
                                            <p className="text-[11.5px] text-[#666] font-medium leading-tight">
                                                {messageSaved ? 'Card message added ✨' : 'Make your gift more special'}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight
                                        size={17}
                                        className={`text-gray-400 transition-transform duration-200 ${
                                            isMessageCardOpen ? 'rotate-90' : ''
                                        }`}
                                    />
                                </button>

                                {isMessageCardOpen && (
                                    <div className="px-4 pb-4 pt-2 border-t border-black/[0.06] space-y-3 bg-[#faf9f6]/40">

                                        {/* Smart Suggestions — show when occasion is selected */}
                                        {selectedOccasion && MESSAGE_SUGGESTIONS[selectedOccasion] && (
                                            <div className="space-y-2">
                                                <p className="text-[11px] font-bold text-black flex items-center gap-1.5">
                                                    <Sparkles size={12} className="text-black" />
                                                    Message suggestions for {OCCASIONS.find(o => o.id === selectedOccasion)?.label}:
                                                </p>
                                                {/* Tone selector with black icons */}
                                                <div className="flex gap-1.5 flex-wrap">
                                                    {TONES.map(t => (
                                                        <button
                                                            key={t.id}
                                                            type="button"
                                                            onClick={() => setMessageTone(prev => prev === t.id ? '' : t.id)}
                                                            className={`px-2.5 py-1 rounded-[8px] border text-[11px] font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                                                                messageTone === t.id
                                                                    ? 'bg-[#111] text-white border-[#111]'
                                                                    : 'bg-white text-black border-black/[0.15] hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <span className={messageTone === t.id ? 'text-white' : 'text-black'}>{t.icon}</span>
                                                            <span>{t.label}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                                {/* Message chips */}
                                                {messageTone && MESSAGE_SUGGESTIONS[selectedOccasion]?.[messageTone as MessageTone] && (
                                                    <div className="space-y-1.5">
                                                        {MESSAGE_SUGGESTIONS[selectedOccasion][messageTone as MessageTone].map((msg, i) => (
                                                            <button
                                                                key={i}
                                                                type="button"
                                                                onClick={() => { setMessageCardText(msg); setMessageSaved(false); }}
                                                                className="w-full text-left px-3 py-2 rounded-[9px] border border-[#bfa81f]/30 bg-[#bfa81f]/5 hover:bg-[#bfa81f]/10 text-[11px] text-[#333] leading-relaxed transition-all cursor-pointer"
                                                            >
                                                                {msg}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                <div className="border-t border-black/[0.06]" />
                                            </div>
                                        )}

                                        <textarea
                                            rows={3}
                                            value={messageCardText}
                                            onChange={(e) => { setMessageCardText(e.target.value); setMessageSaved(false); }}
                                            placeholder="Write your heartfelt message here..."
                                            className="w-full text-xs font-medium p-3 rounded-[10px] border border-black/[0.15] bg-white focus:outline-none focus:border-[#bfa81f] placeholder:text-gray-400"
                                        />

                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="text"
                                                value={messageRecipient}
                                                onChange={(e) => { setMessageRecipient(e.target.value); setMessageSaved(false); }}
                                                placeholder="Recipient Name"
                                                className="w-full text-xs font-semibold p-2.5 rounded-[8px] border border-black/[0.15] bg-white focus:outline-none focus:border-[#bfa81f]"
                                            />
                                            <input
                                                type="text"
                                                value={messageSender}
                                                onChange={(e) => { setMessageSender(e.target.value); setMessageSaved(false); }}
                                                placeholder="Your Name (Sender)"
                                                className="w-full text-xs font-semibold p-2.5 rounded-[8px] border border-black/[0.15] bg-white focus:outline-none focus:border-[#bfa81f]"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleSaveMessageCard}
                                            className="w-full py-2 rounded-[8px] bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs"
                                        >
                                            {messageSaved ? 'Card Saved ✓' : 'Save Message Card'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* 2. 10% Instant Discount Offer (Up to ₹120 — click Apply, never auto-applied) */}
                            {eligibleDiscountAmount > 0 && (
                                <div className={`border rounded-[16px] p-3.5 flex items-center justify-between gap-3 shadow-2xs transition-colors ${
                                    isOfferApplied
                                        ? 'bg-emerald-50/80 border-emerald-200'
                                        : 'bg-white border-black/[0.08]'
                                }`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${
                                            isOfferApplied
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                                : 'bg-gray-100 text-black border-black/[0.08]'
                                        }`}>
                                            <Tag size={15} className="stroke-[2.3]" />
                                        </div>
                                        <div>
                                            <div className={`text-[13px] font-bold tracking-tight ${
                                                isOfferApplied ? 'text-emerald-900' : 'text-[#111]'
                                            }`}>
                                                {isOfferApplied ? '10% Discount Applied' : '10% Off (Up to ₹120)'}
                                            </div>
                                            <p className={`text-[11px] font-medium leading-tight ${
                                                isOfferApplied ? 'text-emerald-700' : 'text-[#666]'
                                            }`}>
                                                {isOfferApplied
                                                    ? `Saving ₹${eligibleDiscountAmount.toLocaleString('en-IN')} on this order`
                                                    : `Save ₹${eligibleDiscountAmount.toLocaleString('en-IN')} on your order`}
                                            </p>
                                        </div>
                                    </div>
                                    {isOfferApplied ? (
                                        <button
                                            type="button"
                                            onClick={() => handleToggleOffer(false)}
                                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleToggleOffer(true)}
                                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white transition-colors cursor-pointer shadow-2xs"
                                        >
                                            Apply
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* 3. Total Bill Card (Reference Image 1) */}
                            <div className="bg-white border border-black/[0.08] rounded-[18px] p-5 shadow-2xs space-y-4">
                                {/* Header */}
                                <div
                                    onClick={() => setIsTotalBillOpen(!isTotalBillOpen)}
                                    className="flex items-center justify-between cursor-pointer select-none"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <FileText size={18} className="text-[#bfa81f] stroke-[2.3]" />
                                        <div>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-[15px] font-bold text-[#111] tracking-tight">
                                                    Total Bill
                                                </span>
                                                <span className="text-[17px] font-black text-[#111]">
                                                    ₹{totalBill.toLocaleString('en-IN')}
                                                </span>
                                                <span className="text-xs text-gray-400 line-through font-semibold">
                                                    ₹{estimatedMRP.toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                            <p className="text-[10.5px] text-[#777] font-medium leading-none mt-0.5">
                                                Price inclusive of all taxes
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-400 transition-transform ${
                                            isTotalBillOpen ? 'rotate-180' : ''
                                        }`}
                                    />
                                </div>

                                {/* Collapsible breakdown */}
                                {isTotalBillOpen && (
                                    <div className="pt-2 border-t border-black/[0.06] space-y-2 text-xs">
                                        <div className="flex justify-between text-[#666]">
                                            <span className="font-normal">Cart Subtotal</span>
                                            <span className="font-bold text-[#111]">₹{subtotal.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="flex justify-between text-[#666]">
                                            <span className="font-normal">Delivery Charges</span>
                                            <span className="font-bold text-[#16a34a]">FREE</span>
                                        </div>
                                        <div className="flex justify-between text-[#666]">
                                            <span className="font-normal">Luxury Packaging</span>
                                            <span className="font-bold text-[#16a34a]">FREE</span>
                                        </div>
                                        {discountAmount > 0 && (
                                            <div className="flex justify-between text-emerald-700 font-bold">
                                                <span>10% Instant Discount (Max ₹120)</span>
                                                <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Savings Banner with Modern Luxury SVG */}
                                <div className="bg-gradient-to-r from-[#fefce8] via-[#fef9c3]/50 to-[#fefce8] border border-[#fde047]/80 rounded-[12px] p-2.5 sm:p-3 flex items-center gap-2.5 text-[12px] sm:text-[12.5px] font-semibold text-[#854d0e] shadow-2xs">
                                    <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5">
                                            <defs>
                                                <linearGradient id="premiumGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor="#ca8a04" />
                                                    <stop offset="50%" stopColor="#eab308" />
                                                    <stop offset="100%" stopColor="#854d0e" />
                                                </linearGradient>
                                            </defs>
                                            <circle cx="12" cy="12" r="10" fill="url(#premiumGoldGrad)" fillOpacity="0.18" stroke="url(#premiumGoldGrad)" strokeWidth="1.5" />
                                            <circle cx="12" cy="12" r="7.2" stroke="#ca8a04" strokeWidth="0.8" strokeDasharray="1.5 1.5" opacity="0.6" />
                                            <path
                                                d="M12 6.5 L13.3 10.3 L17.5 11.2 L14.2 13.8 L15.2 18 L12 15.8 L8.8 18 L9.8 13.8 L6.5 11.2 L10.7 10.3 Z"
                                                fill="url(#premiumGoldGrad)"
                                            />
                                            <circle cx="17.5" cy="6.5" r="1.2" fill="#eab308" />
                                            <path d="M17.5 4.5 V8.5 M15.5 6.5 H19.5" stroke="#ca8a04" strokeWidth="0.8" strokeLinecap="round" />
                                        </svg>
                                    </span>
                                    <span>
                                        You saved ₹{(estimatedSavings + discountAmount).toLocaleString('en-IN')} on this order
                                    </span>
                                </div>

                                {occasionError && !selectedOccasion && (
                                    <div className="mb-2.5 px-3 py-2 rounded-[8px] bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                                        <AlertCircle size={15} className="flex-shrink-0 text-rose-600" />
                                        <span>Please select an occasion above to proceed</span>
                                    </div>
                                )}

                                {hasUnpricedItems && (
                                    <div className="mb-2.5 px-3 py-2.5 rounded-[10px] bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium leading-snug">
                                        Your cart includes <strong>Price on Request</strong> item(s). After verification, you&apos;ll be directed to <strong>WhatsApp</strong> instead of online checkout.
                                    </div>
                                )}

                                {wpRedirectUrl && (
                                    <a
                                        href={wpRedirectUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mb-2.5 w-full px-3 py-2.5 rounded-[10px] bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-100 transition-colors"
                                    >
                                        <WhatsappIcon size={15} className="text-[#16a34a]" />
                                        <span>Verified! Click here if WhatsApp didn&apos;t open</span>
                                    </a>
                                )}

                                {/* BIG CTA BUTTON: Login/Signup, WhatsApp Enquiry, or Proceed to Checkout */}
                                <button
                                    type="button"
                                    onClick={handleMainCtaClick}
                                    className={`w-full h-[50px] rounded-[12px] active:scale-[0.99] text-white font-bold text-[14px] uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                                        isVerified && hasUnpricedItems
                                            ? 'bg-[#16a34a] hover:bg-[#15803d]'
                                            : 'bg-[#bfa81f] hover:bg-[#a89216]'
                                    }`}
                                >
                                    {!isVerified && (
                                        <div className="relative w-5 h-5 rounded-full overflow-hidden flex-shrink-0 border border-white/60 shadow-2xs">
                                            <Image
                                                src="/images/cart/login-icon.jpg"
                                                alt="Login"
                                                fill
                                                className="object-cover"
                                                sizes="20px"
                                            />
                                        </div>
                                    )}
                                    {isVerified && hasUnpricedItems && <WhatsappIcon size={17} />}
                                    <span>
                                        {!isVerified
                                            ? 'Login/Signup'
                                            : hasUnpricedItems
                                            ? 'Enquire on WhatsApp'
                                            : 'Proceed to Checkout'}
                                    </span>
                                    <ArrowRight size={15} />
                                </button>

                                {/* Legal text below button (Matches Image 1) */}
                                <p className="text-[10px] text-[#777] text-center leading-relaxed select-none">
                                    By continuing you agree to NER&apos;s{' '}
                                    <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Terms &amp; Conditions</a>,{' '}
                                    <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Privacy Policy</a> &amp;{' '}
                                    <a href="/disclaimer" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Disclaimer</a>
                                </p>
                                {isVerified && verifiedUser && (
                                    <p className="text-[11.5px] text-[#555] text-center">
                                        Signed in as <b className="text-[#111]">{verifiedUser.name}</b>
                                        {' · '}
                                        <button type="button" onClick={handleSignOut} className="underline underline-offset-2 font-semibold text-[#111] hover:text-[#bfa81f] cursor-pointer">
                                            Sign out
                                        </button>
                                    </p>
                                )}
                            </div>

                            {/* ── FOR PC / DESKTOP ONLY: Universal Add-ons & Premium Add-ons Under Login/Signup ── */}
                            <div className="hidden lg:block space-y-3.5 pt-1">
                                {renderUniversalAddons('desktop')}
                                {renderPremiumAddons('desktop')}
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* -- Slide-Over Login / Signup Drawer (Reference Images 2, 3, 4) -- */}
            <AuthDrawer
                isOpen={isAuthDrawerOpen}
                onClose={() => { setIsAuthDrawerOpen(false); setStartAtPhone(false); }}
                onSuccess={handleAuthSuccess}
                initialEmail={verifiedUser?.email || ''}
                onBeforeGoogleRedirect={snapshotCartState}
                returnTo="/cart"
                resumeCheckout
                startAtPhone={startAtPhone}
            />

            {/* -- Delivery Location Modal -- */}
            <DeliveryLocationModal
                isOpen={isLocationModalOpen}
                onClose={() => setIsLocationModalOpen(false)}
                onLocationSet={(loc) => {
                    setDeliveryArea(loc);
                    const match = loc.match(/\b700\d{3}\b/);
                    if (match) setDeliveryPincode(match[0]);
                }}
            />

            {/* -- Add-on Personalisation Modal -- */}
            {personalisationModalItem && (
                <div
                    className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
                    onClick={() => setPersonalisationModalItem(null)}
                >
                    <div
                        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 sm:p-6 overflow-hidden space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-black/[0.08] pb-3.5">
                            <div className="flex items-center gap-3">
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-50 border border-black/[0.08] flex-shrink-0">
                                    <Image
                                        src={personalisationModalItem.image_url || '/images/placeholder.webp'}
                                        alt={personalisationModalItem.name}
                                        fill
                                        className="object-cover"
                                        sizes="48px"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = '/images/placeholder.webp';
                                        }}
                                    />
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#bfa81f] block">
                                        Personalise Your Gift
                                    </span>
                                    <h3 className="text-sm sm:text-base font-bold text-[#111] line-clamp-1">
                                        {personalisationModalItem.name}
                                    </h3>
                                    <span className="text-xs font-semibold text-[#111]">
                                        ₹{personalisationModalItem.price}
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPersonalisationModalItem(null)}
                                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center cursor-pointer transition-colors"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        {/* Input Fields based on personalisationType */}
                        <div className="space-y-3.5 text-left">
                            {(personalisationModalItem.personalisationType === 'name' || personalisationModalItem.category === 'personalisation') && (
                                <div>
                                    <label className="block text-xs font-bold text-[#111] mb-1">
                                        Recipient / Inscription Name
                                    </label>
                                    <input
                                        type="text"
                                        maxLength={40}
                                        placeholder="e.g. Priya & Rahul, or Mom"
                                        value={activePersonalisationInput.recipientName}
                                        onChange={(e) => setActivePersonalisationInput(prev => ({ ...prev, recipientName: e.target.value }))}
                                        className="w-full h-10 px-3 rounded-[10px] border border-black/[0.12] focus:border-[#bfa81f] focus:ring-2 focus:ring-[#bfa81f]/20 text-xs text-[#111] outline-hidden transition-all"
                                    />
                                </div>
                            )}

                            {(personalisationModalItem.personalisationType === 'message' || personalisationModalItem.category === 'cards' || personalisationModalItem.category === 'personalisation') && (
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-xs font-bold text-[#111]">
                                            Personal Note / Message
                                        </label>
                                        <span className="text-[10px] text-gray-400">
                                            {activePersonalisationInput.message.length}/200
                                        </span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        maxLength={200}
                                        placeholder="Write your heartfelt message here..."
                                        value={activePersonalisationInput.message}
                                        onChange={(e) => setActivePersonalisationInput(prev => ({ ...prev, message: e.target.value }))}
                                        className="w-full p-2.5 rounded-[10px] border border-black/[0.12] focus:border-[#bfa81f] focus:ring-2 focus:ring-[#bfa81f]/20 text-xs text-[#111] outline-hidden resize-none transition-all"
                                    />
                                </div>
                            )}

                            {['photo', 'photos2', 'photos4', 'scrapbook'].includes(personalisationModalItem.personalisationType || '') && (
                                <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1.5">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                                        <Camera size={14} className="text-[#bfa81f]" />
                                        <span>Photo Sharing Instructions</span>
                                    </div>
                                    <p className="text-[11px] text-amber-800 leading-relaxed">
                                        You can WhatsApp your photos to our team at <strong className="font-bold text-black">+91 82403 91617</strong> along with your order number after placing the order, or enter special photo notes below.
                                    </p>
                                    <input
                                        type="text"
                                        placeholder="Optional instructions (e.g. Portrait photo of couple)"
                                        value={activePersonalisationInput.note}
                                        onChange={(e) => setActivePersonalisationInput(prev => ({ ...prev, note: e.target.value }))}
                                        className="w-full h-8 px-2.5 rounded-lg border border-amber-300/70 bg-white text-[11px] text-[#111] outline-hidden mt-1"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Modal Action Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black/[0.06]">
                            <button
                                type="button"
                                onClick={() => setPersonalisationModalItem(null)}
                                className="px-4 py-2 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSavePersonalisation}
                                className="px-5 py-2 rounded-lg bg-black hover:bg-neutral-800 text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                            >
                                Save &amp; Add to Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function AddonCard({
    addon,
    inCart,
    onAdd,
    onRemove,
    onPersonalise,
    hasPersonalisation,
    badge
}: {
    addon: AddonItem;
    inCart: boolean;
    onAdd: () => void;
    onRemove: () => void;
    onPersonalise?: () => void;
    hasPersonalisation?: boolean;
    badge?: string;
}) {
    return (
        <div className="flex flex-col justify-between h-full p-2.5 rounded-[12px] bg-white border border-black/[0.08] hover:border-black/30 hover:shadow-xs transition-all group select-none">
            <div className="flex items-start gap-2.5">
                <div className="relative w-12 h-12 rounded-[9px] overflow-hidden bg-gray-50 border border-black/[0.06] flex-shrink-0">
                    <Image
                        src={addon.image_url || '/images/placeholder.webp'}
                        alt={addon.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="48px"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/placeholder.webp';
                        }}
                    />
                    {badge && (
                        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded-[3px] bg-black text-white text-[7.5px] font-bold uppercase tracking-wider">
                            {badge}
                        </span>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-[#111] line-clamp-2 leading-tight">
                        {addon.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[12px] font-bold text-[#111]">₹{addon.price}</span>
                        {addon.originalPrice && (
                            <span className="text-gray-400 line-through text-[10px]">
                                ₹{addon.originalPrice}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-black/[0.04] flex items-center justify-between gap-1.5">
                {onPersonalise ? (
                    <button
                        type="button"
                        onClick={onPersonalise}
                        className="text-[10.5px] font-semibold text-black hover:underline flex items-center gap-1 cursor-pointer truncate"
                    >
                        <Edit3 size={11} />
                        {hasPersonalisation ? 'Edit Note' : 'Customise'}
                    </button>
                ) : (
                    <span className="text-[10px] text-gray-400 capitalize truncate">
                        {addon.category}
                    </span>
                )}

                <button
                    type="button"
                    onClick={inCart ? onRemove : onAdd}
                    className={`px-3 py-1 rounded-[6px] text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                        inCart
                            ? 'bg-black text-white hover:bg-neutral-800'
                            : 'bg-white border border-black text-black hover:bg-black hover:text-white shadow-2xs'
                    }`}
                >
                    {inCart ? (
                        <>
                            <Check size={11} className="stroke-[3]" />
                            <span>Added</span>
                        </>
                    ) : (
                        <>
                            <Plus size={15} className="stroke-[2.5]" />
                            <span>Add</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
