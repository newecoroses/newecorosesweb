'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Star, Quote, Truck, Gift, MessageCircle, ChevronRight } from 'lucide-react';

import HeroSlider from '@/components/home/hero-slider';
import SearchBar from '@/components/home/search-bar';
import CategoryGrid from '@/components/home/category-grid';
import FeaturedPicks from '@/components/home/featured-picks';
import PromoSlider from '@/components/home/promo-slider';
import ReviewVideos from '@/components/home/review-videos';
import PhotoReviews from '@/components/home/photo-reviews';
import CelebrateLove from '@/components/home/celebrate-love';
import ProductCard from '@/components/product/product-card';
import SectionHeader from '@/components/ui/section-header';
import WhatsAppFloat from '@/components/ui/whatsapp-float';

import {
  fetchProducts,
  fetchCollections, fetchCelebrations, fetchRelationships,
  fetchProductsByTag, fetchFeaturedItems, fetchTestimonials,
  fetchAllSettings,
  DBProduct, DBCollection, DBCelebration, DBRelationship,
  DBFeaturedItem, DBTestimonial
} from '@/lib/supabase';

// ── Fallback static data (used only when Supabase is not connected) ──
import { PRODUCTS, getProductsByTag, COLLECTIONS } from '@/lib/products';

const FALLBACK_CELEBRATIONS = [
  { id: '1', name: 'Holi', date_label: '4TH MAR', image_url: '/images/celebrations/holi.webp', is_visible: true, sort_order: 1, created_at: '' },
  { id: '2', name: "Women's Day", date_label: '8TH MAR', image_url: '/images/celebrations/womens-day.webp', is_visible: true, sort_order: 2, created_at: '' },
  { id: '3', name: 'Eid Ul Fitr', date_label: '19TH-20TH MAR', image_url: '/images/celebrations/eid.webp', is_visible: true, sort_order: 3, created_at: '' },
  { id: '4', name: 'Navratri', date_label: '19TH - 27TH MAR', image_url: '/images/celebrations/navratri.webp', is_visible: true, sort_order: 4, created_at: '' },
  { id: '5', name: 'Husband Appreciation Day', date_label: '18TH APR', image_url: '/images/celebrations/husband-appreciation.webp', is_visible: true, sort_order: 5, created_at: '' },
];

const FALLBACK_RELATIONSHIPS = [
  { id: '1', name: 'Him', slug: 'him', image_url: '/images/relationships/forhim.webp', is_visible: true, sort_order: 1, created_at: '' },
  { id: '2', name: 'Her', slug: 'her', image_url: '/images/relationships/forher.webp', is_visible: true, sort_order: 2, created_at: '' },
  { id: '3', name: 'Kids', slug: 'kids', image_url: '/images/relationships/kids.webp', is_visible: true, sort_order: 3, created_at: '' },
  { id: '4', name: 'Friend', slug: 'friend', image_url: '/images/relationships/friends.webp', is_visible: true, sort_order: 4, created_at: '' },
  { id: '5', name: 'Girlfriend', slug: 'girlfriend', image_url: '/images/relationships/girlfriend.webp', is_visible: true, sort_order: 5, created_at: '' },
  { id: '6', name: 'Boyfriend', slug: 'boyfriend', image_url: '/images/relationships/boyfriend.webp', is_visible: true, sort_order: 6, created_at: '' },
  { id: '7', name: 'Wife', slug: 'wife', image_url: '/images/relationships/wife.webp', is_visible: true, sort_order: 7, created_at: '' },
  { id: '8', name: 'Husband', slug: 'husband', image_url: '/images/relationships/husband.webp', is_visible: true, sort_order: 8, created_at: '' },
];

const FALLBACK_FEATURED = [
  { id: '1', label: 'Red Romance', image_url: '/images/handpicked/red-romance.webp', section: 'handpicked', is_visible: true, sort_order: 1, created_at: '' },
  { id: '2', label: 'Pastel Blush', image_url: '/images/handpicked/pastel-blush.webp', section: 'handpicked', is_visible: true, sort_order: 2, created_at: '' },
  { id: '3', label: 'Garden Elegance', image_url: '/images/handpicked/garden-elegance.webp', section: 'handpicked', is_visible: true, sort_order: 3, created_at: '' },
  { id: '4', label: 'Ivory Dream', image_url: '/images/handpicked/ivory-dream.webp', section: 'handpicked', is_visible: true, sort_order: 4, created_at: '' },
];

const FALLBACK_CATEGORIES = COLLECTIONS.map((c, i) => ({
  id: String(i + 1), name: c.name, slug: c.slug,
  image_url: `/images/collections/${c.slug}.webp`, description: '', is_visible: true, sort_order: i + 1, created_at: '',
}));

const COLLECTION_SPANS = ['md:col-span-2 md:row-span-2', '', '', '', '', 'md:col-span-2', 'md:col-span-2', 'md:col-span-4 md:row-span-1', 'md:col-span-4 md:row-span-1'];

// ── Stagger animation container ──
const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

export default function Home() {
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [collections, setCollections] = useState<DBCollection[]>([]);
  const [celebrations, setCelebrations] = useState<DBCelebration[]>(FALLBACK_CELEBRATIONS as DBCelebration[]);
  const [relationships, setRelationships] = useState<DBRelationship[]>(FALLBACK_RELATIONSHIPS as DBRelationship[]);
  const [newArrivals, setNewArrivals] = useState<DBProduct[]>([]);
  const [bestSellers, setBestSellers] = useState<DBProduct[]>([]);
  const [trending, setTrending] = useState<DBProduct[]>([]);
  const [featuredRoses, setFeaturedRoses] = useState<DBFeaturedItem[]>(FALLBACK_FEATURED as DBFeaturedItem[]);
  const [testimonials, setTestimonials] = useState<DBTestimonial[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [showEarlierArrivals, setShowEarlierArrivals] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchProducts(),
      fetchCollections(),
      fetchCelebrations(),
      fetchRelationships(),
      fetchProductsByTag('New Arrival'),
      fetchProductsByTag('Best Seller'),
      fetchProductsByTag('Trending'),
      fetchFeaturedItems('handpicked'),
      fetchTestimonials(),
      fetchAllSettings(),
    ]).then(([prods, cols, celebs, rels, arrivals, sellers, trendList, featured, testimonial, setts]) => {
      if (prods.length > 0) setProducts(prods);
      else setProducts(PRODUCTS as unknown as DBProduct[]); // fallback

      if (cols.length > 0) setCollections(cols);
      if (celebs.length > 0) setCelebrations(celebs);
      if (rels.length > 0) setRelationships(rels);
      if (arrivals.length > 0) setNewArrivals(arrivals);
      if (sellers.length > 0) setBestSellers(sellers);
      if (trendList && trendList.length > 0) setTrending(trendList);
      if (featured.length > 0) setFeaturedRoses(featured);
      if (testimonial.length > 0) setTestimonials(testimonial);
      setSettings(setts);
      setLoaded(true);
    }).catch(() => {
      // Load from static fallback
      setProducts(PRODUCTS as unknown as DBProduct[]);
      setNewArrivals(getProductsByTag('New Arrival') as unknown as DBProduct[]);
      setBestSellers(getProductsByTag('Best Seller') as unknown as DBProduct[]);
      setLoaded(true);
    });
  }, []);

  const displayProducts = useMemo(() => {
    return products.slice(0, 12);
  }, [products]);

  // Use collections from Supabase; fallback to static
  const displayCollections = collections.length > 0 ? collections : FALLBACK_CATEGORIES as unknown as DBCollection[];

  // Site settings helpers
  const showNewArrivals = settings['show_new_arrivals'] !== 'false';
  const showBestSellers = settings['show_best_sellers'] !== 'false';
  const showCelebrations = false; // Hidden for now per user request
  const showRelationships = settings['show_relationships'] !== 'false';
  const showTestimonials = settings['show_testimonials'] !== 'false';
  const showFeaturedRoses = false; // Hidden for now per user request
  const showOurStory = false; // Hidden for now per user request
  const happyCustomers = settings['happy_customers_count'] || '5K+';
  const giftsDelivered = settings['gifts_delivered_count'] || '10K+';
  const starRating = settings['star_rating'] || '4.9';
  const deliveryCutoff = settings['delivery_cutoff_time'] || '5 PM';
  const deliveryRadius = settings['delivery_radius_km'] || '10';
  const whatsappNumber = settings['whatsapp_number'] || '919936911611';

  const ctaWaLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello! I'm interested in ordering from New Eco Roses. Can you help me?")}`;

  // Testimonials for scrolling marquee
  const T1 = testimonials.slice(0, Math.ceil(testimonials.length / 2));
  const T2 = testimonials.slice(Math.ceil(testimonials.length / 2));

  // Celebrations to hide
  const HIDDEN_CELEBRATIONS = ['holi', "women's day", 'womens day'];
  const visibleCelebrations = celebrations.filter(
    e => !HIDDEN_CELEBRATIONS.includes(e.name.toLowerCase())
  );


  if (!loaded) {
    return (
      <div className="pt-[90px] pb-20 min-h-[80vh] bg-white">
        {/* Skeleton hero */}
        <div className="px-4 md:px-8 pt-4">
          <div className="w-full aspect-[21/9] md:aspect-[3/1] rounded-3xl bg-[#f5f0ea] animate-pulse" />
        </div>
        {/* Skeleton search */}
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="h-14 rounded-xl bg-[#faf7f2] animate-pulse" />
        </div>
        {/* Skeleton categories */}
        <div className="flex gap-3 px-4 py-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="w-[72px] h-[72px] rounded-2xl bg-[#faf7f2] animate-pulse flex-shrink-0" />
          ))}
        </div>
        {/* Skeleton products grid */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#faf7f2] rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ═══ 1. HERO BANNER CAROUSEL ═══ */}
      <div className="pt-[90px] sm:pt-[94px] lg:pt-[98px] bg-white">
        <HeroSlider />
      </div>

      {/* ═══ 2. SEARCH BAR WITH TYPING ANIMATION ═══ */}
      <div className="bg-white">
        <SearchBar />
      </div>

      {/* ═══ 3. CATEGORY GRID ═══ */}
      <div className="bg-white">
        <CategoryGrid />
      </div>

      {/* ═══ 3.5 FEATURED PICKS — Fav Flowers + Birthday Gifts ═══ */}
      <div className="bg-white">
        <FeaturedPicks />
      </div>

      {/* ═══ 4. PROMO SLIDER BANNERS ═══ */}
      <div className="bg-white pb-6">
        <PromoSlider />
      </div>

      {/* ═══ 5. PRODUCT GRID — ALL PRODUCTS ═══ */}
      <section className="py-8 md:py-14 bg-white border-t border-[#f0ece4]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-5 md:mb-8"
          >
            <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">CURATED FOR YOU</span>
            <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">Our Best Picks</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5"
          >
            <AnimatePresence mode="wait">
              {displayProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product as unknown as { id: string; name: string; image_url: string; slug: string; stock: number; image_scale?: number; tag?: string }}
                  index={idx}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Explore More Button */}
          {products.length > 0 && (
            <div className="mt-8 md:mt-12 flex justify-center">
              <div className="p-[2px] rounded-full animate-moving-border shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] inline-block">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 bg-white hover:bg-[#faf7f2] text-[#2a2420] border border-[#e8dcc8] px-8 md:px-10 py-3 md:py-4 text-xs uppercase tracking-[0.2em] font-bold rounded-full transition-all duration-300 group cursor-pointer"
                >
                  Explore All Products
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-[#bfaf1a]" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══ SHOP BY RELATIONSHIP ═══ */}
      {showRelationships && (
        <section className="relative py-10 sm:py-14 md:py-16 bg-[#cde5fc] overflow-hidden my-4">
          {/* Top Scalloped Dual Layer Wave Border */}
          <div className="scallop-wave-top pointer-events-none" />

          <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-10"
            >
              <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">Shop By</span>
              <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">For Every Relationship</h2>
            </motion.div>

            {/* Responsive Card Grid: 4 cols on tablet, 8 on desktop, smooth side-scrollable on small mobile with large rich cards */}
            <div className="overflow-x-auto no-scrollbar pb-4 md:pb-0 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
              <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-8 gap-4 sm:gap-5 md:gap-4 lg:gap-4.5 min-w-max sm:min-w-0 justify-start sm:justify-center">
                {relationships.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.03 }}
                    viewport={{ once: true }}
                    className="w-[140px] sm:w-auto flex-shrink-0 flex flex-col items-center"
                  >
                    <Link href={`/shop?relation=${item.name.toLowerCase()}`} className="flex flex-col items-center gap-2.5 sm:gap-3 w-full group">
                      <span className="text-sm sm:text-base font-bold text-[#1c1917] text-center line-clamp-1 group-hover:text-black transition-colors">
                        {item.name}
                      </span>

                      {/* White Card Container — Larger, prominent with soft elevation matching reference */}
                      <div className="w-full aspect-square rounded-2xl sm:rounded-[24px] overflow-hidden relative bg-white shadow-[0_8px_24px_rgba(30,58,138,0.12)] group-hover:shadow-[0_14px_32px_rgba(30,58,138,0.22)] transition-all duration-300 group-hover:-translate-y-1.5 p-2 sm:p-2.5 flex items-center justify-center border border-white/90">
                        <div className="relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#f8fafc]">
                          <Image
                            src={item.image_url}
                            alt={item.name}
                            fill
                            className="object-cover group-hover:scale-108 transition-transform duration-500"
                            sizes="(max-width: 640px) 140px, (max-width: 1024px) 25vw, 15vw"
                          />
                        </div>
                        {/* Floating petal particles on hover */}
                        <span className="rel-petal" style={{ left: '30%', ['--tx' as string]: '-8px', ['--rot' as string]: '-25deg' }}>♥</span>
                        <span className="rel-petal" style={{ left: '55%', ['--tx' as string]: '10px', ['--rot' as string]: '20deg' }}>♥</span>
                        <span className="rel-petal" style={{ left: '20%', ['--tx' as string]: '-12px', ['--rot' as string]: '15deg' }}>♥</span>
                        <span className="rel-petal" style={{ left: '65%', ['--tx' as string]: '6px', ['--rot' as string]: '-30deg' }}>♥</span>
                      </div>

                      {/* Reference-style Clean White Pill Button */}
                      <span className="inline-flex items-center gap-1.5 bg-white hover:bg-white/95 text-[#1c1917] group-hover:text-black text-[10px] sm:text-[11px] font-semibold px-3.5 sm:px-4 py-1.5 rounded-full shadow-xs border border-white/80 transition-all group-hover:shadow-sm">
                        Order Now <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform text-[#1c1917]" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Scalloped Dual Layer Wave Border */}
          <div className="scallop-wave-bottom pointer-events-none" />
        </section>
      )}

      {/* ═══ LUXURY COLLECTION GRID ═══ */}
      <section id="categories" className="py-8 md:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-5 md:mb-8"
          >
            <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">Browse Categories</span>
            <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">Our Collections</h2>
            <p className="text-gray-500 text-xs font-normal mt-0.5 max-w-lg">Discover thoughtfully arranged categories, each designed to make every occasion unforgettable.</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[180px] md:auto-rows-[240px]">
            {displayCollections.map((cat, idx) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                viewport={{ once: true }}
                className={cat.slug === 'decorations' || cat.slug === 'balloon-bouquet' ? 'md:col-span-4 md:row-span-1' : (COLLECTION_SPANS[idx] || '')}
              >
                <Link href={`/shop?cat=${cat.slug}`} className="group relative block h-full overflow-hidden rounded-2xl md:rounded-3xl shadow-sm hover:shadow-card transition-shadow duration-500">
                  <Image
                    src={
                      {
                        'fresh-flower': '/images/collections/Pastel Garden Bouquet in Ceramic Vase_converted.webp',
                        'chocolate-bouquet': '/images/collections/Luxurious Chocolate Bouquet Still Life_converted.webp',
                        'teddy-and-bouquet': '/images/collections/Romantic Teddy Bear and Rose Bouquet_converted.webp',
                        'personalized': '/images/collections/Lavender Gifts and Misty Mountains_converted.webp',
                        'hamper': '/images/collections/Elegant Sage Green Luxury Gift Hamper_converted.webp',
                        'plants': '/images/collections/Sunlit Indoor Botanical Collection_converted.webp',
                        'cake': '/images/collections/Elegant Blush Floral Cake Display_converted.webp',
                        'balloon-bouquet': '/images/collections/Elegant Pastel Balloon Bouquet_converted.webp',
                        'decorations': '/images/collections/Elegant Blush and Gold Dessert Table_converted.webp',
                      }[cat.slug] || cat.image_url
                    }
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent group-hover:from-black/45 transition-all duration-500" />
                  <div className="absolute bottom-0 left-0 p-4 md:p-6">
                    <h3 className="font-serif text-base md:text-xl text-white mb-1">{cat.name}</h3>
                    <span className="inline-flex items-center gap-1 text-white/80 text-[10px] md:text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      Explore <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CELEBRATE LOVE ═══ */}
      <CelebrateLove />

      {/* ═══ REVIEW VIDEOS ═══ */}
      <ReviewVideos />

      {/* ═══ PHOTO REVIEWS ═══ */}
      <PhotoReviews />

      {/* ═══ CELEBRATIONS CALENDAR ═══ */}
      {showCelebrations && visibleCelebrations.length > 0 && (
        <section className="py-12 md:py-16 bg-white border-t border-[#f0ece4]">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-8 md:mb-12"
            >
              <span className="block text-[10px] md:text-xs uppercase tracking-[0.25em] font-medium text-[#bfa81f] mb-3">Mark Your Calendar</span>
              <h2 className="font-serif text-xl md:text-3xl text-[#3a3226]">Celebrations Calendar</h2>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
              {visibleCelebrations.map((event, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/shop?celebration=${encodeURIComponent(event.name.toLowerCase())}`} className="group cursor-pointer block">
                    <div className="relative overflow-hidden rounded-2xl shadow-sm hover:shadow-card transition-all duration-500 group-hover:-translate-y-1">
                      {event.date_label && (
                        <div className="bg-[#faf7f2] text-[#3a3226] text-xs md:text-sm font-bold text-center py-3 md:py-4 uppercase tracking-wider">
                          {event.date_label}
                        </div>
                      )}
                      <div className="relative aspect-[4/3]">
                        <Image src={event.image_url} alt={event.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 640px) 100vw, 33vw" />
                      </div>
                    </div>
                    <h3 className="text-center font-semibold text-[#3a3226] text-sm md:text-base mt-4 group-hover:text-[#bfa81f] transition-colors">{event.name}</h3>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ NEW ARRIVALS ═══ */}
      {showNewArrivals && newArrivals.length > 0 && (() => {
        const isLatestDrop = (p: DBProduct) =>
          (p.image_url || '').includes('/images/products/dec9/') ||
          String(p.id || '').startsWith('dec9-');
        const latestArrivals = newArrivals.filter(isLatestDrop);
        const earlierArrivals = newArrivals.filter(p => !isLatestDrop(p));

        return (
          <section id="new-arrivals" className="py-8 md:py-14 bg-[#faf7f2] border-y border-[#ede4d6]">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="mb-5 md:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fefce8] border border-[#bfa81f]/40 text-[10px] uppercase tracking-[0.16em] font-bold text-[#8a7510]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#bfa81f] animate-pulse" />
                      Just In
                    </span>
                    {latestArrivals.length > 0 && (
                      <span className="text-[10px] uppercase tracking-[0.14em] font-bold text-[#1d4ed8] bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-full">
                        {latestArrivals.length} New Designs
                      </span>
                    )}
                  </div>
                  <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">New Arrivals</h2>
                  <p className="text-gray-500 text-xs font-normal mt-0.5 max-w-lg">Discover our latest collection of handcrafted bouquets, chocolate gifts, and floral surprises.</p>
                </div>
                <Link
                  href="/shop?tag=New%20Arrival"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8a7510] hover:text-[#1c1917] transition-colors self-start sm:self-auto"
                >
                  <span>Explore All New Arrivals</span>
                  <ArrowRight size={13} />
                </Link>
              </motion.div>

              {latestArrivals.length > 0 ? (
                <>
                  {/* Highlighted Latest Drop Showcase */}
                  <div className="rounded-3xl bg-white/90 border border-[#bfa81f]/35 shadow-[0_10px_35px_rgba(191,168,31,0.08)] p-3 sm:p-5 md:p-6">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#ede4d6]">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#bfa81f] text-white text-[10px] font-bold uppercase tracking-wider">
                          Latest Drop
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#1c1917]">
                          Freshly Added Arrangements
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-[#8a7510] hidden sm:inline">
                        {latestArrivals.length} Highlighted Creations
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
                      {latestArrivals.map((product, idx) => (
                        <ProductCard
                          key={product.id}
                          product={product as unknown as { id: string; name: string; image_url: string; slug: string; stock: number; image_scale?: number; tag?: string }}
                          index={idx}
                        />
                      ))}
                    </div>
                  </div>

                  {earlierArrivals.length > 0 && (
                    <div className="mt-6">
                      {!showEarlierArrivals ? (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => setShowEarlierArrivals(true)}
                            className="inline-flex items-center gap-2 bg-white hover:bg-[#fefce8] text-[#1c1917] border border-[#e8dcc8] hover:border-[#bfa81f]/50 px-6 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer shadow-xs"
                          >
                            <span>View Earlier New Arrivals ({earlierArrivals.length})</span>
                            <ChevronRight size={14} className="text-[#8a7510]" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-6 pt-6 border-t border-[#ede4d6]">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                              Earlier New Arrivals ({earlierArrivals.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowEarlierArrivals(false)}
                              className="text-xs font-semibold text-[#8a7510] hover:text-[#1c1917] cursor-pointer"
                            >
                              Show Less
                            </button>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
                            {earlierArrivals.map((product, idx) => (
                              <ProductCard
                                key={product.id}
                                product={product as unknown as { id: string; name: string; image_url: string; slug: string; stock: number; image_scale?: number; tag?: string }}
                                index={idx}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
                  {newArrivals.map((product, idx) => (
                    <ProductCard key={product.id} product={product as unknown as { id: string; name: string; image_url: string; slug: string; stock: number; image_scale?: number; tag?: string }} index={idx} />
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* ═══ BEST SELLERS ═══ */}
      {showBestSellers && bestSellers.length > 0 && (
        <section className="py-8 md:py-14 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-5 md:mb-8"
            >
              <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">Most Loved</span>
              <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">Best Sellers</h2>
              <p className="text-gray-500 text-xs font-normal mt-0.5 max-w-lg">Our most adored premium gifts — curated for those who appreciate the finest.</p>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
              {bestSellers.map((product, idx) => (
                <ProductCard key={product.id} product={product as unknown as { id: string; name: string; image_url: string; slug: string; stock: number; image_scale?: number; tag?: string }} index={idx} />
              ))}
            </div>
            <div className="text-center mt-8 md:mt-10">
              <Link href="/shop" className="group inline-flex items-center gap-2 border border-gray-900 text-[#1c1917] px-7 py-3 text-xs uppercase tracking-[0.15em] font-bold rounded-full hover:bg-black hover:text-white transition-all duration-300 shadow-xs hover:shadow-sm">
                View All Products <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ═══ TRENDING NOW ═══ */}
      {trending.length > 0 && (
        <section className="py-8 md:py-14 bg-[#faf7f2] border-b border-[#ede4d6]">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-5 md:mb-8"
            >
              <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">What's Hot</span>
              <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">Trending Now</h2>
              <p className="text-gray-500 text-xs font-normal mt-0.5 max-w-lg">Customer favorites catching everyone&apos;s attention right now.</p>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
              {trending.map((product, idx) => (
                <ProductCard key={product.id} product={product as any} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ FEATURED ROSES GRID ═══ */}
      {showFeaturedRoses && featuredRoses.length > 0 && (
        <section className="py-8 md:py-16 bg-[#faf7f2]">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-5 md:mb-8"
            >
              <span className="block text-[10px] uppercase tracking-[0.2em] font-medium text-[#bfa81f] mb-1.5">The Rose Collection</span>
              <h2 className="font-serif text-lg md:text-2xl text-[#3a3226]">Handpicked Perfection</h2>
              <p className="text-[#8a7a5a] text-xs font-light mt-1.5">Every rose is carefully selected and arranged by our master florists.</p>
            </motion.div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {featuredRoses.map((rose, idx) => (
                <motion.div
                  key={rose.id ?? idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  viewport={{ once: true }}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl md:rounded-3xl cursor-pointer shadow-sm hover:shadow-card transition-shadow duration-500"
                >
                  <Image src={rose.image_url} alt={rose.label} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 50vw, 25vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 left-0 p-4 md:p-5 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
                    <p className="text-white font-serif text-base md:text-lg">{rose.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ ABOUT BRAND ═══ */}
      {showOurStory && (
        <section id="about" className="py-8 md:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} viewport={{ once: true }} className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-card">
                <Image src="/images/our-story.webp" alt="New Eco Roses Storefront" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} viewport={{ once: true }}>
                <span className="block text-[10px] uppercase tracking-[0.2em] font-medium text-[#bfa81f] mb-3">Our Story</span>
                <h2 className="font-serif text-xl md:text-4xl lg:text-5xl text-[#3a3226] mb-4 leading-tight">
                  Crafted With Love,<br /><em className="italic text-[#bfa81f]">Delivered With Care</em>
                </h2>
                <p className="text-[#8a7a5a] leading-relaxed mb-5 font-light max-w-lg">
                  At New Eco Roses, we believe every occasion deserves to be celebrated beautifully. Located in the heart of Kolkata, we have built a reputation as one of the city&apos;s most trusted and loved gifting destinations.
                </p>
                <p className="text-[#8a7a5a] leading-relaxed mb-10 font-light max-w-lg">
                  Every arrangement is crafted using fresh, handpicked blooms sourced with care and arranged by experienced florists who understand the art of elegance.
                </p>
                <div className="grid grid-cols-3 gap-4 md:gap-6 pt-6 border-t border-[#ede4d6]">
                  <div className="text-center">
                    <p className="font-serif text-2xl md:text-3xl text-[#bfa81f] mb-1">{happyCustomers}</p>
                    <p className="text-[10px] md:text-xs text-[#8a7a5a] uppercase tracking-widest">Happy Customers</p>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-2xl md:text-3xl text-[#bfa81f] mb-1">{giftsDelivered}</p>
                    <p className="text-[10px] md:text-xs text-[#8a7a5a] uppercase tracking-widest">Gifts Delivered</p>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-2xl md:text-3xl text-[#bfa81f] mb-1">{starRating}</p>
                    <p className="text-[10px] md:text-xs text-[#8a7a5a] uppercase tracking-widest">Star Rating</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ TESTIMONIALS ═══ */}
      {showTestimonials && testimonials.length > 0 && (
        <section className="py-8 md:py-16 bg-[#faf7f2] overflow-hidden">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <span className="block text-[10px] uppercase tracking-[0.16em] font-bold text-gray-400 mb-1">What Our Clients Say</span>
              <h2 className="font-sans text-base sm:text-lg md:text-xl font-extrabold text-[#1c1917] tracking-tight">Love Notes</h2>
              <p className="text-gray-500 text-xs font-normal mt-0.5 max-w-lg">Real stories from people who chose us for their most special moments.</p>
            </motion.div>
          </div>
          <div className="relative w-full mask-linear-fade">
            {/* Row 1 */}
            <motion.div className="flex gap-4 md:gap-6 w-max mb-4 md:mb-6 pl-4" animate={{ x: "-50%" }} transition={{ duration: 100, repeat: Infinity, ease: "linear" }}>
              {[...T1, ...T1].map((t, idx) => (
                <div key={`r1-${idx}`} className="bg-white rounded-2xl p-5 md:p-6 shadow-soft w-[280px] md:w-[350px] flex-shrink-0 relative border border-[#ede4d6]/50">
                  <Quote size={18} className="text-[#bfa81f]/20 absolute top-4 right-4" />
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} className={i < Math.floor(t.rating) ? "text-[#c9a247] fill-[#c9a247]" : i < t.rating ? "text-[#c9a247] fill-[#c9a247]/50" : "text-gray-200 fill-gray-200"} />
                    ))}
                  </div>
                  <p className="text-[#8a7a5a] text-xs md:text-sm leading-relaxed mb-3 font-light italic line-clamp-3">&ldquo;{t.review_text}&rdquo;</p>
                  <p className="font-semibold text-[#3a3226] text-[10px] md:text-xs uppercase tracking-wider">{t.customer_name}</p>
                </div>
              ))}
            </motion.div>
            {/* Row 2 */}
            {T2.length > 0 && (
              <motion.div className="flex gap-4 md:gap-6 w-max pl-4" animate={{ x: "0%" }} initial={{ x: "-50%" }} transition={{ duration: 100, repeat: Infinity, ease: "linear" }}>
                {[...T2, ...T2].map((t, idx) => (
                  <div key={`r2-${idx}`} className="bg-white rounded-2xl p-5 md:p-6 shadow-soft w-[280px] md:w-[350px] flex-shrink-0 relative border border-[#ede4d6]/50">
                    <Quote size={18} className="text-[#bfa81f]/20 absolute top-4 right-4" />
                    <div className="flex gap-0.5 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={13} className={i < Math.floor(t.rating) ? "text-[#c9a247] fill-[#c9a247]" : i < t.rating ? "text-[#c9a247] fill-[#c9a247]/50" : "text-gray-200 fill-gray-200"} />
                      ))}
                    </div>
                    <p className="text-[#8a7a5a] text-xs md:text-sm leading-relaxed mb-3 font-light italic line-clamp-3">&ldquo;{t.review_text}&rdquo;</p>
                    <p className="font-semibold text-[#3a3226] text-[10px] md:text-xs uppercase tracking-wider">{t.customer_name}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* ═══ WHY CHOOSE US ═══ */}
      <section className="py-20 md:py-32 overflow-hidden relative bg-[#FAF7F2]">
        {/* Custom Luxury Background Image */}
        <Image
          src="/why%20new%20eco%20roses%20banner.webp"
          alt="Why New Eco Roses background"
          fill
          className="object-cover opacity-20"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/85 via-[#FAF7F2]/65 to-[#FAF7F2]/90 backdrop-blur-[2px]" />

        {/* Organic Soft Radial Glow & Texture */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#556B4E]/8 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.025] bg-[radial-gradient(#2E2A26_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        
        {/* Subtle Decorative Background Elements */}
        <div className="absolute top-1/2 -left-20 w-80 h-80 bg-[#556B4E]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -right-20 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 md:px-8 relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-center mb-16 md:mb-20"
          >
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] font-semibold mb-4 text-[#556B4E] px-4 py-1.5 rounded-full bg-[#556B4E]/10 border border-[#556B4E]/20 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#556B4E] animate-pulse" />
              Our Promise
            </span>
            <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-[#2E2A26] mb-4 font-bold tracking-tight">
              Why New Eco Roses?
            </h2>
            
            {/* Elegant Botanical Divider */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-[#556B4E]/30 to-transparent" />
              <svg className="w-4 h-4 text-[#556B4E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 14c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" />
              </svg>
              <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-[#556B4E]/30 to-transparent" />
            </div>

            <p className="text-[#6D6A66] text-sm md:text-base font-light max-w-xl mx-auto leading-relaxed">
              Every detail is crafted to make your gifting experience effortless, elegant, and unforgettable.
            </p>
          </motion.div>

          {/* Three Floating Luxury Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-stretch">
            {[
              {
                icon: <Truck className="w-7 h-7 text-white stroke-[1.75]" />,
                title: 'Same-Day Delivery',
                desc: 'Same-day delivery available across Kolkata.',
                isFeatured: false,
              },
              {
                icon: <Gift className="w-7 h-7 text-white stroke-[1.75]" />,
                title: 'Premium Packaging',
                desc: 'Every gift is wrapped in our signature luxury packaging — ribbons, tissue, and a personal handwritten note included.',
                isFeatured: true,
              },
              {
                icon: <MessageCircle className="w-7 h-7 text-white stroke-[1.75]" />,
                title: 'Instant WhatsApp Support',
                desc: 'Direct line to our team. Get recommendations, customise orders, and track your delivery in real time.',
                isFeatured: false,
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                viewport={{ once: true }}
                className={`group relative bg-white/95 backdrop-blur-md rounded-3xl p-8 md:p-10 flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-2.5 hover:scale-[1.02] overflow-hidden ${
                  item.isFeatured
                    ? 'shadow-[0_20px_45px_-5px_rgba(85,107,78,0.12)] hover:shadow-[0_30px_60px_-10px_rgba(85,107,78,0.22)] border border-[#556B4E]/30 md:-translate-y-3'
                    : 'shadow-[0_15px_35px_-5px_rgba(46,42,38,0.06)] hover:shadow-[0_25px_50px_-12px_rgba(85,107,78,0.18)] border border-[#2E2A26]/5 hover:border-[#556B4E]/40'
                }`}
              >
                {/* Top Subtle Shimmer Line */}
                <div
                  className={`absolute top-0 inset-x-0 h-[2px] transition-opacity duration-500 ${
                    item.isFeatured
                      ? 'bg-gradient-to-r from-[#C9A86A]/80 via-[#556B4E] to-[#C9A86A]/80 opacity-100'
                      : 'bg-gradient-to-r from-transparent via-[#556B4E]/40 to-transparent opacity-40 group-hover:opacity-100'
                  }`}
                />

                {/* Olive Green Icon Container with Soft Glow */}
                <div className="relative mb-7">
                  <div className="absolute -inset-1.5 bg-[#556B4E]/20 rounded-2xl blur-md -z-10 group-hover:bg-[#556B4E]/35 transition-colors" />
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#556B4E] flex items-center justify-center shadow-lg shadow-[#556B4E]/25 ring-4 ring-[#556B4E]/10 group-hover:scale-105 group-hover:rotate-3 transition-all duration-500 border border-white/20">
                    {item.icon}
                  </div>
                </div>

                <h3 className="font-serif text-xl md:text-2xl text-[#2E2A26] font-bold mb-3 group-hover:text-[#556B4E] transition-colors">
                  {item.title}
                </h3>
                <div className="w-10 h-0.5 mb-4 mx-auto bg-gradient-to-r from-transparent via-[#556B4E]/30 to-transparent group-hover:via-[#556B4E] transition-colors" />
                <p className="text-[#6D6A66] text-xs md:text-sm font-light leading-relaxed max-w-[270px]">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Premium Trust Metrics Bar */}
          <div className="mt-16 md:mt-24 pt-12 border-t border-[#556B4E]/15">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 text-center">
              {[
                { value: '10,000+', label: 'Happy Customers' },
                { value: 'Same-Day', label: 'Guaranteed Delivery' },
                { value: 'Signature', label: 'Luxury Packaging' },
                {
                  value: (
                    <span className="inline-flex items-center gap-1.5">
                      <span>4.9</span>
                      <span className="inline-block bg-gradient-to-r from-amber-200 via-yellow-50 to-amber-200 bg-[length:200%_100%] bg-clip-text text-transparent animate-gold-shimmer drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] text-2xl md:text-3xl leading-none select-none">
                        ★
                      </span>
                    </span>
                  ),
                  label: 'Customer Rating',
                },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="space-y-1 p-4 rounded-2xl hover:bg-white/50 transition-colors"
                >
                  <div className="font-serif text-2xl md:text-3xl lg:text-4xl text-[#2E2A26] font-bold tracking-tight flex items-center justify-center">
                    {stat.value}
                  </div>
                  <p className="text-[11px] md:text-xs text-[#6D6A66] uppercase tracking-[0.15em] font-medium">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CTA BANNER ═══ */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <Image src="/images/banners/cta-banner.webp" alt="Premium gifts" fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} viewport={{ once: true }}>
            <h2 className="font-serif text-2xl md:text-5xl text-white mb-4">Ready to Make Someone&apos;s Day?</h2>
            <p className="text-white/60 mb-8 max-w-lg mx-auto font-light text-sm md:text-base">Browse our collection or message us on WhatsApp for a bespoke gift.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4">
              <Link href="/shop" className="inline-flex items-center gap-2 bg-white text-[#3a3226] px-7 md:px-8 py-3.5 md:py-4 text-xs uppercase tracking-[0.2em] font-semibold rounded-full hover:bg-[#bfa81f] hover:text-white transition-all duration-400">
                Browse Collection <ArrowRight size={14} />
              </Link>
              <a href={ctaWaLink} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-white px-7 md:px-8 py-3.5 md:py-4 text-xs uppercase tracking-[0.2em] font-semibold rounded-full hover:bg-[#1fb855] transition-all duration-300">
                Message on WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <WhatsAppFloat />
    </>
  );
}
