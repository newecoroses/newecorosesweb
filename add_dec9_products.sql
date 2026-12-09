-- ============================================================
-- NER WEBSITE — Add 64 New Arrival Products (Dec 9 Collection)
-- Prices intentionally omitted (managed via Staff Panel)
-- ============================================================

DO $$
BEGIN
  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Blue and White Rose Bouquet',
    'blue-and-white-rose-bouquet',
    'Handcrafted Blue and White Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/blue-and-white-rose-bouquet.webp',
    ARRAY['/images/products/dec9/blue-and-white-rose-bouquet.webp'],
    15, 1, true, false, 2001, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'blue-and-white-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Chocolate and Rose Heart Bouquet',
    'cadbury-chocolate-and-rose-heart-bouquet',
    'Handcrafted Cadbury Chocolate and Rose Heart Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec9/cadbury-chocolate-and-rose-heart-bouquet.webp',
    ARRAY['/images/products/dec9/cadbury-chocolate-and-rose-heart-bouquet.webp'],
    15, 1, true, false, 2002, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-chocolate-and-rose-heart-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Chocolate Gift Bouquet',
    'cadbury-chocolate-gift-bouquet',
    'Handcrafted Cadbury Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/cadbury-chocolate-gift-bouquet.webp',
    ARRAY['/images/products/dec9/cadbury-chocolate-gift-bouquet.webp'],
    15, 1, true, false, 2003, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-chocolate-gift-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Coral Gerbera Bouquet with Pink Ribbon',
    'coral-gerbera-bouquet-with-pink-ribbon',
    'Handcrafted Coral Gerbera Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/coral-gerbera-bouquet-with-pink-ribbon.webp',
    ARRAY['/images/products/dec9/coral-gerbera-bouquet-with-pink-ribbon.webp'],
    15, 1, true, false, 2004, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'coral-gerbera-bouquet-with-pink-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Diagonal Ferrero Rocher Chocolate Bouquet',
    'diagonal-ferrero-rocher-chocolate-bouquet',
    'Handcrafted Diagonal Ferrero Rocher Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/diagonal-ferrero-rocher-chocolate-bouquet.webp',
    ARRAY['/images/products/dec9/diagonal-ferrero-rocher-chocolate-bouquet.webp'],
    15, 1, true, false, 2005, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'diagonal-ferrero-rocher-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pastel Rose and Lily Bouquet',
    'elegant-pastel-rose-and-lily-bouquet',
    'Handcrafted Elegant Pastel Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-pastel-rose-and-lily-bouquet.webp',
    ARRAY['/images/products/dec9/elegant-pastel-rose-and-lily-bouquet.webp'],
    15, 1, true, false, 2006, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pastel-rose-and-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pastel-Wrapped Rose Bouquet',
    'elegant-pastel-wrapped-rose-bouquet',
    'Handcrafted Elegant Pastel-Wrapped Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-pastel-wrapped-rose-bouquet.webp',
    ARRAY['/images/products/dec9/elegant-pastel-wrapped-rose-bouquet.webp'],
    15, 1, true, false, 2007, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pastel-wrapped-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pink Lily and Rose Bouquet',
    'elegant-pink-lily-and-rose-bouquet',
    'Handcrafted Elegant Pink Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-pink-lily-and-rose-bouquet.webp',
    ARRAY['/images/products/dec9/elegant-pink-lily-and-rose-bouquet.webp'],
    15, 1, true, false, 2008, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pink-lily-and-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pink Orchid and Rose Bouquet',
    'elegant-pink-orchid-and-rose-bouquet',
    'Handcrafted Elegant Pink Orchid and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-pink-orchid-and-rose-bouquet.webp',
    ARRAY['/images/products/dec9/elegant-pink-orchid-and-rose-bouquet.webp'],
    15, 1, true, false, 2009, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pink-orchid-and-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pink Rose Bouquet on Marble',
    'elegant-pink-rose-bouquet-on-marble',
    'Handcrafted Elegant Pink Rose Bouquet on Marble arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-pink-rose-bouquet-on-marble.webp',
    ARRAY['/images/products/dec9/elegant-pink-rose-bouquet-on-marble.webp'],
    15, 1, true, false, 2010, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pink-rose-bouquet-on-marble');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Red Rose Bouquet in Soft Wrap',
    'elegant-red-rose-bouquet-in-soft-wrap',
    'Handcrafted Elegant Red Rose Bouquet in Soft Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-red-rose-bouquet-in-soft-wrap.webp',
    ARRAY['/images/products/dec9/elegant-red-rose-bouquet-in-soft-wrap.webp'],
    15, 1, true, false, 2011, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-red-rose-bouquet-in-soft-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Red Rose Bouquet with Ivory Wrapping',
    'elegant-red-rose-bouquet-with-ivory-wrapping',
    'Handcrafted Elegant Red Rose Bouquet with Ivory Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-red-rose-bouquet-with-ivory-wrapping.webp',
    ARRAY['/images/products/dec9/elegant-red-rose-bouquet-with-ivory-wrapping.webp'],
    15, 1, true, false, 2012, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-red-rose-bouquet-with-ivory-wrapping');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Red Rose Bouquet with Pink Ribbon',
    'elegant-red-rose-bouquet-with-pink-ribbon',
    'Handcrafted Elegant Red Rose Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-red-rose-bouquet-with-pink-ribbon.webp',
    ARRAY['/images/products/dec9/elegant-red-rose-bouquet-with-pink-ribbon.webp'],
    15, 1, true, false, 2013, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-red-rose-bouquet-with-pink-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Red Rose Bouquet with Satin Bow',
    'elegant-red-rose-bouquet-with-satin-bow',
    'Handcrafted Elegant Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/elegant-red-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec9/elegant-red-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2014, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-red-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Roses and Chocolate Cake',
    'elegant-roses-and-chocolate-cake',
    'A celebratory Elegant Roses and Chocolate Cake combining farm-fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/elegant-roses-and-chocolate-cake.webp',
    ARRAY['/images/products/dec9/elegant-roses-and-chocolate-cake.webp'],
    15, 1, true, false, 2015, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-roses-and-chocolate-cake');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Chocolate Bouquet with Baby''s Breath',
    'golden-chocolate-bouquet-with-babys-breath',
    'Handcrafted Golden Chocolate Bouquet with Baby''s Breath pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/golden-chocolate-bouquet-with-babys-breath.webp',
    ARRAY['/images/products/dec9/golden-chocolate-bouquet-with-babys-breath.webp'],
    15, 1, true, false, 2016, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-chocolate-bouquet-with-babys-breath');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Chocolate Bouquet with Pink Ruffles',
    'golden-chocolate-bouquet-with-pink-ruffles',
    'Handcrafted Golden Chocolate Bouquet with Pink Ruffles pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/golden-chocolate-bouquet-with-pink-ruffles.webp',
    ARRAY['/images/products/dec9/golden-chocolate-bouquet-with-pink-ruffles.webp'],
    15, 1, true, false, 2017, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-chocolate-bouquet-with-pink-ruffles');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Chocolate Bouquet with Red Wrapping',
    'golden-chocolate-bouquet-with-red-wrapping',
    'Handcrafted Golden Chocolate Bouquet with Red Wrapping pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/golden-chocolate-bouquet-with-red-wrapping.webp',
    ARRAY['/images/products/dec9/golden-chocolate-bouquet-with-red-wrapping.webp'],
    15, 1, true, false, 2018, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-chocolate-bouquet-with-red-wrapping');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Chocolate Rose Bouquet',
    'golden-chocolate-rose-bouquet',
    'Handcrafted Golden Chocolate Rose Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/golden-chocolate-rose-bouquet.webp',
    ARRAY['/images/products/dec9/golden-chocolate-rose-bouquet.webp'],
    15, 1, true, false, 2019, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-chocolate-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Roses in Aqua Wrapping',
    'golden-roses-in-aqua-wrapping',
    'Handcrafted Golden Roses in Aqua Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/golden-roses-in-aqua-wrapping.webp',
    ARRAY['/images/products/dec9/golden-roses-in-aqua-wrapping.webp'],
    15, 1, true, false, 2020, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-roses-in-aqua-wrapping');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Happy Birthday Sweet Bouquet',
    'happy-birthday-sweet-bouquet',
    'Handcrafted Happy Birthday Sweet Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/happy-birthday-sweet-bouquet.webp',
    ARRAY['/images/products/dec9/happy-birthday-sweet-bouquet.webp'],
    15, 1, true, false, 2021, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'happy-birthday-sweet-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Heart-Shaped Chocolate and Rose Gift Box',
    'heart-shaped-chocolate-and-rose-gift-box',
    'Handcrafted Heart-Shaped Chocolate and Rose Gift Box pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box.webp',
    ARRAY['/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box.webp', '/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box-2.webp'],
    15, 1, true, false, 2022, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'heart-shaped-chocolate-and-rose-gift-box');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'KitKat Chocolate Gift Cake with Red Bows',
    'kitkat-chocolate-gift-cake-with-red-bows',
    'Handcrafted KitKat Chocolate Gift Cake with Red Bows pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/kitkat-chocolate-gift-cake-with-red-bows.webp',
    ARRAY['/images/products/dec9/kitkat-chocolate-gift-cake-with-red-bows.webp'],
    15, 1, true, false, 2023, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'kitkat-chocolate-gift-cake-with-red-bows');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Lavender Wrapped Yellow Flower Bouquet',
    'lavender-wrapped-yellow-flower-bouquet',
    'Handcrafted Lavender Wrapped Yellow Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/lavender-wrapped-yellow-flower-bouquet.webp',
    ARRAY['/images/products/dec9/lavender-wrapped-yellow-flower-bouquet.webp'],
    15, 1, true, false, 2024, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'lavender-wrapped-yellow-flower-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Lush Pink Rose Bouquet with Satin Bow',
    'lush-pink-rose-bouquet-with-satin-bow',
    'Handcrafted Lush Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/lush-pink-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec9/lush-pink-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2025, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'lush-pink-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Lush Red Rose Bouquet with Black and Gold Wrap',
    'lush-red-rose-bouquet-with-black-and-gold-wrap',
    'Handcrafted Lush Red Rose Bouquet with Black and Gold Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/lush-red-rose-bouquet-with-black-and-gold-wrap.webp',
    ARRAY['/images/products/dec9/lush-red-rose-bouquet-with-black-and-gold-wrap.webp'],
    15, 1, true, false, 2026, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'lush-red-rose-bouquet-with-black-and-gold-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Luxurious Gold Chocolate Bouquet',
    'luxurious-gold-chocolate-bouquet',
    'Handcrafted Luxurious Gold Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/luxurious-gold-chocolate-bouquet.webp',
    ARRAY['/images/products/dec9/luxurious-gold-chocolate-bouquet.webp'],
    15, 1, true, false, 2027, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'luxurious-gold-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Blue Wrapped Flower Bouquet',
    'pastel-blue-wrapped-flower-bouquet',
    'Handcrafted Pastel Blue Wrapped Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/pastel-blue-wrapped-flower-bouquet.webp',
    ARRAY['/images/products/dec9/pastel-blue-wrapped-flower-bouquet.webp'],
    15, 1, true, false, 2028, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-blue-wrapped-flower-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Lavender Flower Bouquet',
    'pastel-lavender-flower-bouquet',
    'Handcrafted Pastel Lavender Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/pastel-lavender-flower-bouquet.webp',
    ARRAY['/images/products/dec9/pastel-lavender-flower-bouquet.webp'],
    15, 1, true, false, 2029, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-lavender-flower-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Pink Rose Bouquet with Satin Bow',
    'pastel-pink-rose-bouquet-with-satin-bow',
    'Handcrafted Pastel Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/pastel-pink-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec9/pastel-pink-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2030, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-pink-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Wrapped Floral Bouquet',
    'pastel-wrapped-floral-bouquet',
    'Handcrafted Pastel Wrapped Floral Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/pastel-wrapped-floral-bouquet.webp',
    ARRAY['/images/products/dec9/pastel-wrapped-floral-bouquet.webp'],
    15, 1, true, false, 2031, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-wrapped-floral-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Polka-Dot Lily Bouquet',
    'polka-dot-lily-bouquet',
    'Handcrafted Polka-Dot Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/polka-dot-lily-bouquet.webp',
    ARRAY['/images/products/dec9/polka-dot-lily-bouquet.webp'],
    15, 1, true, false, 2032, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'polka-dot-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red and Pink Rose Bouquet on Cadbury Box',
    'red-and-pink-rose-bouquet-on-cadbury-box',
    'Thoughtfully curated Red and Pink Rose Bouquet on Cadbury Box featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-and-pink-rose-bouquet-on-cadbury-box.webp',
    ARRAY['/images/products/dec9/red-and-pink-rose-bouquet-on-cadbury-box.webp'],
    15, 1, true, false, 2033, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-and-pink-rose-bouquet-on-cadbury-box');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Carnation Bouquet with White Bow',
    'red-carnation-bouquet-with-white-bow',
    'Handcrafted Red Carnation Bouquet with White Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-carnation-bouquet-with-white-bow.webp',
    ARRAY['/images/products/dec9/red-carnation-bouquet-with-white-bow.webp'],
    15, 1, true, false, 2034, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-carnation-bouquet-with-white-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Gerbera Bouquet with Pink Ribbon',
    'red-gerbera-bouquet-with-pink-ribbon',
    'Handcrafted Red Gerbera Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-gerbera-bouquet-with-pink-ribbon.webp',
    ARRAY['/images/products/dec9/red-gerbera-bouquet-with-pink-ribbon.webp'],
    15, 1, true, false, 2035, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-gerbera-bouquet-with-pink-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose and Chocolate Bouquet',
    'red-rose-and-chocolate-bouquet',
    'Handcrafted Red Rose and Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-rose-and-chocolate-bouquet.webp',
    ARRAY['/images/products/dec9/red-rose-and-chocolate-bouquet.webp'],
    15, 1, true, false, 2036, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-and-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose and Dairy Milk Bouquet',
    'red-rose-and-dairy-milk-bouquet',
    'Handcrafted Red Rose and Dairy Milk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-rose-and-dairy-milk-bouquet.webp',
    ARRAY['/images/products/dec9/red-rose-and-dairy-milk-bouquet.webp'],
    15, 1, true, false, 2037, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-and-dairy-milk-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose and Gold Chocolate Heart',
    'red-rose-and-gold-chocolate-heart',
    'Handcrafted Red Rose and Gold Chocolate Heart pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec9/red-rose-and-gold-chocolate-heart.webp',
    ARRAY['/images/products/dec9/red-rose-and-gold-chocolate-heart.webp'],
    15, 1, true, false, 2038, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-and-gold-chocolate-heart');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Bouquet in Black Wrap',
    'red-rose-bouquet-in-black-wrap',
    'Handcrafted Red Rose Bouquet in Black Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-rose-bouquet-in-black-wrap.webp',
    ARRAY['/images/products/dec9/red-rose-bouquet-in-black-wrap.webp'],
    15, 1, true, false, 2039, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-bouquet-in-black-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Bouquet with Cadbury Chocolates',
    'red-rose-bouquet-with-cadbury-chocolates',
    'Handcrafted Red Rose Bouquet with Cadbury Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-rose-bouquet-with-cadbury-chocolates.webp',
    ARRAY['/images/products/dec9/red-rose-bouquet-with-cadbury-chocolates.webp'],
    15, 1, true, false, 2040, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-bouquet-with-cadbury-chocolates');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Dome with Black and Gold Wrap',
    'red-rose-dome-with-black-and-gold-wrap',
    'Handcrafted Red Rose Dome with Black and Gold Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-rose-dome-with-black-and-gold-wrap.webp',
    ARRAY['/images/products/dec9/red-rose-dome-with-black-and-gold-wrap.webp'],
    15, 1, true, false, 2041, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-dome-with-black-and-gold-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Cadbury Celebrations Gift Set',
    'red-roses-and-cadbury-celebrations-gift-set',
    'Thoughtfully curated Red Roses and Cadbury Celebrations Gift Set featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/red-roses-and-cadbury-celebrations-gift-set.webp',
    ARRAY['/images/products/dec9/red-roses-and-cadbury-celebrations-gift-set.webp'],
    15, 1, true, false, 2042, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-cadbury-celebrations-gift-set');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Dark Chocolate Gift Bouquet',
    'red-roses-and-dark-chocolate-gift-bouquet',
    'Handcrafted Red Roses and Dark Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/red-roses-and-dark-chocolate-gift-bouquet.webp',
    ARRAY['/images/products/dec9/red-roses-and-dark-chocolate-gift-bouquet.webp'],
    15, 1, true, false, 2043, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-dark-chocolate-gift-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Pink Rose and Lily Bouquet',
    'romantic-pink-rose-and-lily-bouquet',
    'Handcrafted Romantic Pink Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec9/romantic-pink-rose-and-lily-bouquet.webp',
    ARRAY['/images/products/dec9/romantic-pink-rose-and-lily-bouquet.webp'],
    15, 1, true, false, 2044, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-pink-rose-and-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Red Rose Bouquet with Parisian Accents',
    'romantic-red-rose-bouquet-with-parisian-accents',
    'Handcrafted Romantic Red Rose Bouquet with Parisian Accents arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec9/romantic-red-rose-bouquet-with-parisian-accents.webp',
    ARRAY['/images/products/dec9/romantic-red-rose-bouquet-with-parisian-accents.webp'],
    15, 1, true, false, 2045, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-red-rose-bouquet-with-parisian-accents');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Rose and Chocolate Bouquet with Gold Bow',
    'rose-and-chocolate-bouquet-with-gold-bow',
    'Handcrafted Rose and Chocolate Bouquet with Gold Bow pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/rose-and-chocolate-bouquet-with-gold-bow.webp',
    ARRAY['/images/products/dec9/rose-and-chocolate-bouquet-with-gold-bow.webp'],
    15, 1, true, false, 2046, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'rose-and-chocolate-bouquet-with-gold-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Roses and Cadbury Celebrations Gift Set',
    'roses-and-cadbury-celebrations-gift-set',
    'Thoughtfully curated Roses and Cadbury Celebrations Gift Set featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/roses-and-cadbury-celebrations-gift-set.webp',
    ARRAY['/images/products/dec9/roses-and-cadbury-celebrations-gift-set.webp'],
    15, 1, true, false, 2047, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'roses-and-cadbury-celebrations-gift-set');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Roses, Chocolates, and Cherry Cake Gift Set',
    'roses-chocolates-and-cherry-cake-gift-set',
    'A celebratory Roses, Chocolates, and Cherry Cake Gift Set combining farm-fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Kids'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec9/roses-chocolates-and-cherry-cake-gift-set.webp',
    ARRAY['/images/products/dec9/roses-chocolates-and-cherry-cake-gift-set.webp'],
    15, 1, true, false, 2048, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'roses-chocolates-and-cherry-cake-gift-set');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet in Glossy Black Wrap',
    'sunflower-bouquet-in-glossy-black-wrap',
    'Handcrafted Sunflower Bouquet in Glossy Black Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/sunflower-bouquet-in-glossy-black-wrap.webp',
    ARRAY['/images/products/dec9/sunflower-bouquet-in-glossy-black-wrap.webp'],
    15, 1, true, false, 2049, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-in-glossy-black-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet with Beige Ribbon',
    'sunflower-bouquet-with-beige-ribbon',
    'Handcrafted Sunflower Bouquet with Beige Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/sunflower-bouquet-with-beige-ribbon.webp',
    ARRAY['/images/products/dec9/sunflower-bouquet-with-beige-ribbon.webp'],
    15, 1, true, false, 2050, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-with-beige-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet with Golden Ribbon',
    'sunflower-bouquet-with-golden-ribbon',
    'Handcrafted Sunflower Bouquet with Golden Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/sunflower-bouquet-with-golden-ribbon.webp',
    ARRAY['/images/products/dec9/sunflower-bouquet-with-golden-ribbon.webp'],
    15, 1, true, false, 2051, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-with-golden-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet with Lace Bow',
    'sunflower-bouquet-with-lace-bow',
    'Handcrafted Sunflower Bouquet with Lace Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/sunflower-bouquet-with-lace-bow.webp',
    ARRAY['/images/products/dec9/sunflower-bouquet-with-lace-bow.webp'],
    15, 1, true, false, 2052, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-with-lace-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet with Olive Ribbon',
    'sunflower-bouquet-with-olive-ribbon',
    'Handcrafted Sunflower Bouquet with Olive Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/sunflower-bouquet-with-olive-ribbon.webp',
    ARRAY['/images/products/dec9/sunflower-bouquet-with-olive-ribbon.webp'],
    15, 1, true, false, 2053, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-with-olive-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Teal Wrapped Lily and Rose Bouquet',
    'teal-wrapped-lily-and-rose-bouquet',
    'Handcrafted Teal Wrapped Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/teal-wrapped-lily-and-rose-bouquet.webp',
    ARRAY['/images/products/dec9/teal-wrapped-lily-and-rose-bouquet.webp'],
    15, 1, true, false, 2054, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'teal-wrapped-lily-and-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Mixed Rose Bouquet with Pink Ribbon',
    'vibrant-mixed-rose-bouquet-with-pink-ribbon',
    'Handcrafted Vibrant Mixed Rose Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vibrant-mixed-rose-bouquet-with-pink-ribbon.webp',
    ARRAY['/images/products/dec9/vibrant-mixed-rose-bouquet-with-pink-ribbon.webp'],
    15, 1, true, false, 2055, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-mixed-rose-bouquet-with-pink-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Orchid Bouquet in Blue Wrap',
    'vibrant-orchid-bouquet-in-blue-wrap',
    'Handcrafted Vibrant Orchid Bouquet in Blue Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vibrant-orchid-bouquet-in-blue-wrap.webp',
    ARRAY['/images/products/dec9/vibrant-orchid-bouquet-in-blue-wrap.webp'],
    15, 1, true, false, 2056, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-orchid-bouquet-in-blue-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Pink Lily Bouquet',
    'vibrant-pink-lily-bouquet',
    'Handcrafted Vibrant Pink Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vibrant-pink-lily-bouquet.webp',
    ARRAY['/images/products/dec9/vibrant-pink-lily-bouquet.webp'],
    15, 1, true, false, 2057, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-pink-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Pink Orchid Bouquet with Lace Bow',
    'vibrant-pink-orchid-bouquet-with-lace-bow',
    'Handcrafted Vibrant Pink Orchid Bouquet with Lace Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vibrant-pink-orchid-bouquet-with-lace-bow.webp',
    ARRAY['/images/products/dec9/vibrant-pink-orchid-bouquet-with-lace-bow.webp'],
    15, 1, true, false, 2058, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-pink-orchid-bouquet-with-lace-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vivid Red Rose Bouquet with Satin Bow',
    'vivid-red-rose-bouquet-with-satin-bow',
    'Handcrafted Vivid Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vivid-red-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec9/vivid-red-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2059, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vivid-red-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vivid Yellow Rose Bouquet in Blue Wrapping',
    'vivid-yellow-rose-bouquet-in-blue-wrapping',
    'Handcrafted Vivid Yellow Rose Bouquet in Blue Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/vivid-yellow-rose-bouquet-in-blue-wrapping.webp',
    ARRAY['/images/products/dec9/vivid-yellow-rose-bouquet-in-blue-wrapping.webp'],
    15, 1, true, false, 2060, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vivid-yellow-rose-bouquet-in-blue-wrapping');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'White Lily Bouquet in Pink Wrap',
    'white-lily-bouquet-in-pink-wrap',
    'Handcrafted White Lily Bouquet in Pink Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/white-lily-bouquet-in-pink-wrap.webp',
    ARRAY['/images/products/dec9/white-lily-bouquet-in-pink-wrap.webp'],
    15, 1, true, false, 2061, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'white-lily-bouquet-in-pink-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Rose Bouquet with Bournville Chocolates',
    'yellow-rose-bouquet-with-bournville-chocolates',
    'Handcrafted Yellow Rose Bouquet with Bournville Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/yellow-rose-bouquet-with-bournville-chocolates.webp',
    ARRAY['/images/products/dec9/yellow-rose-bouquet-with-bournville-chocolates.webp'],
    15, 1, true, false, 2062, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-rose-bouquet-with-bournville-chocolates');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Rose Bouquet with Chocolate Bars',
    'yellow-rose-bouquet-with-chocolate-bars',
    'Handcrafted Yellow Rose Bouquet with Chocolate Bars pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/yellow-rose-bouquet-with-chocolate-bars.webp',
    ARRAY['/images/products/dec9/yellow-rose-bouquet-with-chocolate-bars.webp'],
    15, 1, true, false, 2063, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-rose-bouquet-with-chocolate-bars');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Roses with Red Envelope and Cadbury Gift Box',
    'yellow-roses-with-red-envelope-and-cadbury-gift-box',
    'Thoughtfully curated Yellow Roses with Red Envelope and Cadbury Gift Box featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.',
    'Hamper',
    'hamper',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec9/yellow-roses-with-red-envelope-and-cadbury-gift-box.webp',
    ARRAY['/images/products/dec9/yellow-roses-with-red-envelope-and-cadbury-gift-box.webp'],
    15, 1, true, false, 2064, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-roses-with-red-envelope-and-cadbury-gift-box');

END $$;
