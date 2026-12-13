-- ============================================================
-- NER WEBSITE — Add 85 New Arrival Products (Dec 13 Collection)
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
    'Abundant Red Rose Bouquet with Satin Bow',
    'abundant-red-rose-bouquet-with-satin-bow',
    'Handcrafted Abundant Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/abundant-red-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/abundant-red-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2101, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'abundant-red-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Bamboo, Chocolates, and Roses Display',
    'bamboo-chocolates-and-roses-display',
    'Thoughtfully curated Bamboo, Chocolates, and Roses Display bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/bamboo-chocolates-and-roses-display.webp',
    ARRAY['/images/products/dec13/bamboo-chocolates-and-roses-display.webp'],
    15, 1, true, false, 2102, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'bamboo-chocolates-and-roses-display');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Black Box Bouquet of Roses and Lilies',
    'black-box-bouquet-of-roses-and-lilies',
    'Handcrafted Black Box Bouquet of Roses and Lilies arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/black-box-bouquet-of-roses-and-lilies.webp',
    ARRAY['/images/products/dec13/black-box-bouquet-of-roses-and-lilies.webp'],
    15, 1, true, false, 2103, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'black-box-bouquet-of-roses-and-lilies');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Blue Orchids and Ivory Rose Bouquet',
    'blue-orchids-and-ivory-rose-bouquet',
    'Handcrafted Blue Orchids and Ivory Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/blue-orchids-and-ivory-rose-bouquet.webp',
    ARRAY['/images/products/dec13/blue-orchids-and-ivory-rose-bouquet.webp'],
    15, 1, true, false, 2104, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'blue-orchids-and-ivory-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Celebrations Cake and Bamboo Display',
    'cadbury-celebrations-cake-and-bamboo-display',
    'A celebratory Cadbury Celebrations Cake and Bamboo Display combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/cadbury-celebrations-cake-and-bamboo-display.webp',
    ARRAY['/images/products/dec13/cadbury-celebrations-cake-and-bamboo-display.webp'],
    15, 1, true, false, 2105, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-celebrations-cake-and-bamboo-display');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Dairy Milk Birthday Bouquet',
    'cadbury-dairy-milk-birthday-bouquet',
    'Handcrafted Cadbury Dairy Milk Birthday Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/cadbury-dairy-milk-birthday-bouquet.webp',
    ARRAY['/images/products/dec13/cadbury-dairy-milk-birthday-bouquet.webp'],
    15, 1, true, false, 2106, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-dairy-milk-birthday-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Dairy Milk Chocolate Bouquet',
    'cadbury-dairy-milk-chocolate-bouquet',
    'Handcrafted Cadbury Dairy Milk Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/cadbury-dairy-milk-chocolate-bouquet.webp',
    ARRAY['/images/products/dec13/cadbury-dairy-milk-chocolate-bouquet.webp'],
    15, 1, true, false, 2107, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-dairy-milk-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Cadbury Dairy Milk Chocolate Cake with Ribbon Bows',
    'cadbury-dairy-milk-chocolate-cake-with-ribbon-bows',
    'A celebratory Cadbury Dairy Milk Chocolate Cake with Ribbon Bows combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/cadbury-dairy-milk-chocolate-cake-with-ribbon-bows.webp',
    ARRAY['/images/products/dec13/cadbury-dairy-milk-chocolate-cake-with-ribbon-bows.webp'],
    15, 1, true, false, 2108, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'cadbury-dairy-milk-chocolate-cake-with-ribbon-bows');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Candy Rose Chocolate Bouquet',
    'candy-rose-chocolate-bouquet',
    'Handcrafted Candy Rose Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/candy-rose-chocolate-bouquet.webp',
    ARRAY['/images/products/dec13/candy-rose-chocolate-bouquet.webp'],
    15, 1, true, false, 2109, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'candy-rose-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Celebration Cake and Potted Pothos',
    'celebration-cake-and-potted-pothos',
    'A celebratory Celebration Cake and Potted Pothos combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/celebration-cake-and-potted-pothos.webp',
    ARRAY['/images/products/dec13/celebration-cake-and-potted-pothos.webp'],
    15, 1, true, false, 2110, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'celebration-cake-and-potted-pothos');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Celebration Chocolates with Jade Plant',
    'celebration-chocolates-with-jade-plant',
    'Thoughtfully curated Celebration Chocolates with Jade Plant bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/celebration-chocolates-with-jade-plant.webp',
    ARRAY['/images/products/dec13/celebration-chocolates-with-jade-plant.webp'],
    15, 1, true, false, 2111, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'celebration-chocolates-with-jade-plant');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Chocolate Cake and Red Rose Bouquet',
    'chocolate-cake-and-red-rose-bouquet',
    'A celebratory Chocolate Cake and Red Rose Bouquet combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/chocolate-cake-and-red-rose-bouquet.webp',
    ARRAY['/images/products/dec13/chocolate-cake-and-red-rose-bouquet.webp'],
    15, 1, true, false, 2112, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'chocolate-cake-and-red-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Colorful Lily Bouquet with Pink Ribbon',
    'colorful-lily-bouquet-with-pink-ribbon',
    'Handcrafted Colorful Lily Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/colorful-lily-bouquet-with-pink-ribbon.webp',
    ARRAY['/images/products/dec13/colorful-lily-bouquet-with-pink-ribbon.webp'],
    15, 1, true, false, 2113, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'colorful-lily-bouquet-with-pink-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Colorful Rose Bouquet with Red Ribbon',
    'colorful-rose-bouquet-with-red-ribbon',
    'Handcrafted Colorful Rose Bouquet with Red Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/colorful-rose-bouquet-with-red-ribbon.webp',
    ARRAY['/images/products/dec13/colorful-rose-bouquet-with-red-ribbon.webp'],
    15, 1, true, false, 2114, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'colorful-rose-bouquet-with-red-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Coral Carnation Bouquet with Satin Bow',
    'coral-carnation-bouquet-with-satin-bow',
    'Handcrafted Coral Carnation Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/coral-carnation-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/coral-carnation-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2115, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'coral-carnation-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Coral Roses with Satin Bow',
    'coral-roses-with-satin-bow',
    'Handcrafted Coral Roses with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/coral-roses-with-satin-bow.webp',
    ARRAY['/images/products/dec13/coral-roses-with-satin-bow.webp'],
    15, 1, true, false, 2116, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'coral-roses-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Lily Bouquet in Clear Gift Tote',
    'elegant-lily-bouquet-in-clear-gift-tote',
    'Handcrafted Elegant Lily Bouquet in Clear Gift Tote arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-lily-bouquet-in-clear-gift-tote.webp',
    ARRAY['/images/products/dec13/elegant-lily-bouquet-in-clear-gift-tote.webp'],
    15, 1, true, false, 2117, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-lily-bouquet-in-clear-gift-tote');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Lily and Carnation Bouquet',
    'elegant-lily-and-carnation-bouquet',
    'Handcrafted Elegant Lily and Carnation Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-lily-and-carnation-bouquet.webp',
    ARRAY['/images/products/dec13/elegant-lily-and-carnation-bouquet.webp'],
    15, 1, true, false, 2118, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-lily-and-carnation-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Pink Rose Bouquet with Satin Bow',
    'elegant-pink-rose-bouquet-with-satin-bow',
    'Handcrafted Elegant Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-pink-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/elegant-pink-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2119, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-pink-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant Red Rose Bouquet with Ribbon Bow',
    'elegant-red-rose-bouquet-with-ribbon-bow',
    'Handcrafted Elegant Red Rose Bouquet with Ribbon Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-red-rose-bouquet-with-ribbon-bow.webp',
    ARRAY['/images/products/dec13/elegant-red-rose-bouquet-with-ribbon-bow.webp'],
    15, 1, true, false, 2120, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-red-rose-bouquet-with-ribbon-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant White Lily Bouquet with Green Ribbon',
    'elegant-white-lily-bouquet-with-green-ribbon',
    'Handcrafted Elegant White Lily Bouquet with Green Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-white-lily-bouquet-with-green-ribbon.webp',
    ARRAY['/images/products/dec13/elegant-white-lily-bouquet-with-green-ribbon.webp'],
    15, 1, true, false, 2121, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-white-lily-bouquet-with-green-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Elegant White Lily and Rose Bouquet',
    'elegant-white-lily-and-rose-bouquet',
    'Handcrafted Elegant White Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/elegant-white-lily-and-rose-bouquet.webp',
    ARRAY['/images/products/dec13/elegant-white-lily-and-rose-bouquet.webp'],
    15, 1, true, false, 2122, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'elegant-white-lily-and-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Ferrero Rocher with Variegated Houseplant',
    'ferrero-rocher-with-variegated-houseplant',
    'Thoughtfully curated Ferrero Rocher with Variegated Houseplant bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/ferrero-rocher-with-variegated-houseplant.webp',
    ARRAY['/images/products/dec13/ferrero-rocher-with-variegated-houseplant.webp'],
    15, 1, true, false, 2123, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'ferrero-rocher-with-variegated-houseplant');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Festive Plant and Cadbury Chocolate Display',
    'festive-plant-and-cadbury-chocolate-display',
    'Thoughtfully curated Festive Plant and Cadbury Chocolate Display bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/festive-plant-and-cadbury-chocolate-display.webp',
    ARRAY['/images/products/dec13/festive-plant-and-cadbury-chocolate-display.webp'],
    15, 1, true, false, 2124, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'festive-plant-and-cadbury-chocolate-display');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Frosted Gift Bag with Red Roses',
    'frosted-gift-bag-with-red-roses',
    'Handcrafted Frosted Gift Bag with Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/frosted-gift-bag-with-red-roses.webp',
    ARRAY['/images/products/dec13/frosted-gift-bag-with-red-roses.webp'],
    15, 1, true, false, 2125, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'frosted-gift-bag-with-red-roses');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Golden Yellow Rose Scalloped Bouquet',
    'golden-yellow-rose-scalloped-bouquet',
    'Handcrafted Golden Yellow Rose Scalloped Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/golden-yellow-rose-scalloped-bouquet.webp',
    ARRAY['/images/products/dec13/golden-yellow-rose-scalloped-bouquet.webp'],
    15, 1, true, false, 2126, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'golden-yellow-rose-scalloped-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Heart-Shaped Red Rose Arrangement',
    'heart-shaped-red-rose-arrangement',
    'Handcrafted Heart-Shaped Red Rose Arrangement arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/heart-shaped-red-rose-arrangement.webp',
    ARRAY['/images/products/dec13/heart-shaped-red-rose-arrangement.webp'],
    15, 1, true, false, 2127, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'heart-shaped-red-rose-arrangement');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Hot Pink Roses with Best Mom Card',
    'hot-pink-roses-with-best-mom-card',
    'Handcrafted Hot Pink Roses with Best Mom Card arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Family'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/hot-pink-roses-with-best-mom-card.webp',
    ARRAY['/images/products/dec13/hot-pink-roses-with-best-mom-card.webp'],
    15, 1, true, false, 2128, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'hot-pink-roses-with-best-mom-card');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Ivory Rose Bouquet and Cadbury Gift Box',
    'ivory-rose-bouquet-and-cadbury-gift-box',
    'Thoughtfully curated Ivory Rose Bouquet and Cadbury Gift Box bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/ivory-rose-bouquet-and-cadbury-gift-box.webp',
    ARRAY['/images/products/dec13/ivory-rose-bouquet-and-cadbury-gift-box.webp'],
    15, 1, true, false, 2129, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'ivory-rose-bouquet-and-cadbury-gift-box');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Jeweled Crown Red Rose Bouquet',
    'jeweled-crown-red-rose-bouquet',
    'Handcrafted Jeweled Crown Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/jeweled-crown-red-rose-bouquet.webp',
    ARRAY['/images/products/dec13/jeweled-crown-red-rose-bouquet.webp'],
    15, 1, true, false, 2130, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'jeweled-crown-red-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Lucky Bamboo in a Chocolate Wrapper Pot',
    'lucky-bamboo-in-a-chocolate-wrapper-pot',
    'Handcrafted Lucky Bamboo in a Chocolate Wrapper Pot pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/lucky-bamboo-in-a-chocolate-wrapper-pot.webp',
    ARRAY['/images/products/dec13/lucky-bamboo-in-a-chocolate-wrapper-pot.webp'],
    15, 1, true, false, 2131, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'lucky-bamboo-in-a-chocolate-wrapper-pot');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Luxurious Red Rose and Lily Bouquet',
    'luxurious-red-rose-and-lily-bouquet',
    'Handcrafted Luxurious Red Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/luxurious-red-rose-and-lily-bouquet.webp',
    ARRAY['/images/products/dec13/luxurious-red-rose-and-lily-bouquet.webp'],
    15, 1, true, false, 2132, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'luxurious-red-rose-and-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Massive Spherical Bouquet of Red Roses',
    'massive-spherical-bouquet-of-red-roses',
    'Handcrafted Massive Spherical Bouquet of Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/massive-spherical-bouquet-of-red-roses.webp',
    ARRAY['/images/products/dec13/massive-spherical-bouquet-of-red-roses.webp'],
    15, 1, true, false, 2133, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'massive-spherical-bouquet-of-red-roses');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Floral Envelope Box Arrangement',
    'pastel-floral-envelope-box-arrangement',
    'Handcrafted Pastel Floral Envelope Box Arrangement arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pastel-floral-envelope-box-arrangement.webp',
    ARRAY['/images/products/dec13/pastel-floral-envelope-box-arrangement.webp'],
    15, 1, true, false, 2134, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-floral-envelope-box-arrangement');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pastel Pink and White Carnation Bouquet',
    'pastel-pink-and-white-carnation-bouquet',
    'Handcrafted Pastel Pink and White Carnation Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pastel-pink-and-white-carnation-bouquet.webp',
    ARRAY['/images/products/dec13/pastel-pink-and-white-carnation-bouquet.webp'],
    15, 1, true, false, 2135, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pastel-pink-and-white-carnation-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Bouquet in a Black Box',
    'pink-bouquet-in-a-black-box',
    'Handcrafted Pink Bouquet in a Black Box arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-bouquet-in-a-black-box.webp',
    ARRAY['/images/products/dec13/pink-bouquet-in-a-black-box.webp'],
    15, 1, true, false, 2136, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-bouquet-in-a-black-box');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Carnation Bouquet with Satin Bow',
    'pink-carnation-bouquet-with-satin-bow',
    'Handcrafted Pink Carnation Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-carnation-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/pink-carnation-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2137, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-carnation-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Gerbera Bouquet in Gold-Speckled Wrap',
    'pink-gerbera-bouquet-in-gold-speckled-wrap',
    'Handcrafted Pink Gerbera Bouquet in Gold-Speckled Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-gerbera-bouquet-in-gold-speckled-wrap.webp',
    ARRAY['/images/products/dec13/pink-gerbera-bouquet-in-gold-speckled-wrap.webp'],
    15, 1, true, false, 2138, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-gerbera-bouquet-in-gold-speckled-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Gerbera Bouquet with Satin Bow',
    'pink-gerbera-bouquet-with-satin-bow',
    'Handcrafted Pink Gerbera Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-gerbera-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/pink-gerbera-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2139, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-gerbera-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Lilies in Ivory Wrap',
    'pink-lilies-in-ivory-wrap',
    'Handcrafted Pink Lilies in Ivory Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-lilies-in-ivory-wrap.webp',
    ARRAY['/images/products/dec13/pink-lilies-in-ivory-wrap.webp'],
    15, 1, true, false, 2140, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-lilies-in-ivory-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Rose Bouquet on Pastel Blue Pedestal',
    'pink-rose-bouquet-on-pastel-blue-pedestal',
    'Handcrafted Pink Rose Bouquet on Pastel Blue Pedestal arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-rose-bouquet-on-pastel-blue-pedestal.webp',
    ARRAY['/images/products/dec13/pink-rose-bouquet-on-pastel-blue-pedestal.webp'],
    15, 1, true, false, 2141, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-rose-bouquet-on-pastel-blue-pedestal');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Rose Bouquet with Satin Bow',
    'pink-rose-bouquet-with-satin-bow',
    'Handcrafted Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-rose-bouquet-with-satin-bow.webp',
    ARRAY['/images/products/dec13/pink-rose-bouquet-with-satin-bow.webp'],
    15, 1, true, false, 2142, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-rose-bouquet-with-satin-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink Rose Chocolate Gift Bouquet',
    'pink-rose-chocolate-gift-bouquet',
    'Handcrafted Pink Rose Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-rose-chocolate-gift-bouquet.webp',
    ARRAY['/images/products/dec13/pink-rose-chocolate-gift-bouquet.webp'],
    15, 1, true, false, 2143, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-rose-chocolate-gift-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink and Cream Roses in a Clear Gift Bag',
    'pink-and-cream-roses-in-a-clear-gift-bag',
    'Handcrafted Pink and Cream Roses in a Clear Gift Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-and-cream-roses-in-a-clear-gift-bag.webp',
    ARRAY['/images/products/dec13/pink-and-cream-roses-in-a-clear-gift-bag.webp'],
    15, 1, true, false, 2144, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-and-cream-roses-in-a-clear-gift-bag');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Pink and Green Chinese Evergreen',
    'pink-and-green-chinese-evergreen',
    'Lush, hand-selected Pink and Green Chinese Evergreen styled for effortless gifting and lasting greenery — ideal for homes, desks, and thoughtful celebrations.',
    'Plants',
    'plants',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/pink-and-green-chinese-evergreen.webp',
    ARRAY['/images/products/dec13/pink-and-green-chinese-evergreen.webp'],
    15, 1, true, false, 2145, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'pink-and-green-chinese-evergreen');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Polka-Dot Wrapped Red Rose Bouquet',
    'polka-dot-wrapped-red-rose-bouquet',
    'Handcrafted Polka-Dot Wrapped Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/polka-dot-wrapped-red-rose-bouquet.webp',
    ARRAY['/images/products/dec13/polka-dot-wrapped-red-rose-bouquet.webp'],
    15, 1, true, false, 2146, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'polka-dot-wrapped-red-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Purple Chocolate Rose Cake with Red Ribbon',
    'purple-chocolate-rose-cake-with-red-ribbon',
    'A celebratory Purple Chocolate Rose Cake with Red Ribbon combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/purple-chocolate-rose-cake-with-red-ribbon.webp',
    ARRAY['/images/products/dec13/purple-chocolate-rose-cake-with-red-ribbon.webp'],
    15, 1, true, false, 2147, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'purple-chocolate-rose-cake-with-red-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Bouquet in Scalloped Wrap',
    'red-rose-bouquet-in-scalloped-wrap',
    'Handcrafted Red Rose Bouquet in Scalloped Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-rose-bouquet-in-scalloped-wrap.webp',
    ARRAY['/images/products/dec13/red-rose-bouquet-in-scalloped-wrap.webp'],
    15, 1, true, false, 2148, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-bouquet-in-scalloped-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Bouquet with Purple Chocolates',
    'red-rose-bouquet-with-purple-chocolates',
    'Handcrafted Red Rose Bouquet with Purple Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-rose-bouquet-with-purple-chocolates.webp',
    ARRAY['/images/products/dec13/red-rose-bouquet-with-purple-chocolates.webp'],
    15, 1, true, false, 2149, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-bouquet-with-purple-chocolates');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose Bouquet with Ribbon Bow',
    'red-rose-bouquet-with-ribbon-bow',
    'Handcrafted Red Rose Bouquet with Ribbon Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-rose-bouquet-with-ribbon-bow.webp',
    ARRAY['/images/products/dec13/red-rose-bouquet-with-ribbon-bow.webp'],
    15, 1, true, false, 2150, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-bouquet-with-ribbon-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose, KitKat & Dairy Milk Bouquet',
    'red-rose-kitkat-and-dairy-milk-bouquet',
    'Handcrafted Red Rose, KitKat & Dairy Milk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-rose-kitkat-and-dairy-milk-bouquet.webp',
    ARRAY['/images/products/dec13/red-rose-kitkat-and-dairy-milk-bouquet.webp'],
    15, 1, true, false, 2151, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-kitkat-and-dairy-milk-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose and Golden Chocolate Bouquet',
    'red-rose-and-golden-chocolate-bouquet',
    'Handcrafted Red Rose and Golden Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-rose-and-golden-chocolate-bouquet.webp',
    ARRAY['/images/products/dec13/red-rose-and-golden-chocolate-bouquet.webp'],
    15, 1, true, false, 2152, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-and-golden-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Rose and Golden Chocolate Heart',
    'red-rose-and-golden-chocolate-heart',
    'Handcrafted Red Rose and Golden Chocolate Heart pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/red-rose-and-golden-chocolate-heart.webp',
    ARRAY['/images/products/dec13/red-rose-and-golden-chocolate-heart.webp'],
    15, 1, true, false, 2153, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-rose-and-golden-chocolate-heart');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Cadbury Silk Bouquet',
    'red-roses-and-cadbury-silk-bouquet',
    'Handcrafted Red Roses and Cadbury Silk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-and-cadbury-silk-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-and-cadbury-silk-bouquet.webp'],
    15, 1, true, false, 2154, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-cadbury-silk-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Pink Lilies Bouquet',
    'red-roses-and-pink-lilies-bouquet',
    'Handcrafted Red Roses and Pink Lilies Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-and-pink-lilies-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-and-pink-lilies-bouquet.webp'],
    15, 1, true, false, 2155, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-pink-lilies-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Pink Lily Bouquet',
    'red-roses-and-pink-lily-bouquet',
    'Handcrafted Red Roses and Pink Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-and-pink-lily-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-and-pink-lily-bouquet.webp'],
    15, 1, true, false, 2156, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-pink-lily-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and Purple Chocolate Bouquet',
    'red-roses-and-purple-chocolate-bouquet',
    'Handcrafted Red Roses and Purple Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-and-purple-chocolate-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-and-purple-chocolate-bouquet.webp'],
    15, 1, true, false, 2157, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-purple-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses and White Lilies Bouquet',
    'red-roses-and-white-lilies-bouquet',
    'Handcrafted Red Roses and White Lilies Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-and-white-lilies-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-and-white-lilies-bouquet.webp'],
    15, 1, true, false, 2158, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-and-white-lilies-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Red Roses in a Black Star-Wrapped Bouquet',
    'red-roses-in-a-black-star-wrapped-bouquet',
    'Handcrafted Red Roses in a Black Star-Wrapped Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/red-roses-in-a-black-star-wrapped-bouquet.webp',
    ARRAY['/images/products/dec13/red-roses-in-a-black-star-wrapped-bouquet.webp'],
    15, 1, true, false, 2159, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'red-roses-in-a-black-star-wrapped-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Red Rose Anniversary Bouquet',
    'romantic-red-rose-anniversary-bouquet',
    'Handcrafted Romantic Red Rose Anniversary Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-red-rose-anniversary-bouquet.webp',
    ARRAY['/images/products/dec13/romantic-red-rose-anniversary-bouquet.webp'],
    15, 1, true, false, 2160, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-red-rose-anniversary-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Red Roses and Golden Chocolates',
    'romantic-red-roses-and-golden-chocolates',
    'Handcrafted Romantic Red Roses and Golden Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-red-roses-and-golden-chocolates.webp',
    ARRAY['/images/products/dec13/romantic-red-roses-and-golden-chocolates.webp'],
    15, 1, true, false, 2161, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-red-roses-and-golden-chocolates');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Rose, Cherry Cake Gift Set',
    'romantic-rose-cherry-cake-gift-set',
    'A celebratory Romantic Rose, Cherry Cake Gift Set combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-rose-cherry-cake-gift-set.webp',
    ARRAY['/images/products/dec13/romantic-rose-cherry-cake-gift-set.webp'],
    15, 1, true, false, 2162, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-rose-cherry-cake-gift-set');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Roses and Black Forest Cake',
    'romantic-roses-and-black-forest-cake',
    'A celebratory Romantic Roses and Black Forest Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-roses-and-black-forest-cake.webp',
    ARRAY['/images/products/dec13/romantic-roses-and-black-forest-cake.webp'],
    15, 1, true, false, 2163, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-roses-and-black-forest-cake');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Roses and Chocolate Cake',
    'romantic-roses-and-chocolate-cake',
    'A celebratory Romantic Roses and Chocolate Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-roses-and-chocolate-cake.webp',
    ARRAY['/images/products/dec13/romantic-roses-and-chocolate-cake.webp'],
    15, 1, true, false, 2164, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-roses-and-chocolate-cake');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Roses and Ferrero Rocher Display',
    'romantic-roses-and-ferrero-rocher-display',
    'Handcrafted Romantic Roses and Ferrero Rocher Display pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-roses-and-ferrero-rocher-display.webp',
    ARRAY['/images/products/dec13/romantic-roses-and-ferrero-rocher-display.webp'],
    15, 1, true, false, 2165, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-roses-and-ferrero-rocher-display');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Romantic Roses and Golden Chocolates',
    'romantic-roses-and-golden-chocolates',
    'Handcrafted Romantic Roses and Golden Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Anniversary', 'Birthday', 'Valentine''s Day', 'Wedding'],
    'New Arrival',
    '/images/products/dec13/romantic-roses-and-golden-chocolates.webp',
    ARRAY['/images/products/dec13/romantic-roses-and-golden-chocolates.webp'],
    15, 1, true, false, 2166, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'romantic-roses-and-golden-chocolates');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Roses and Extra Chocolate Gift Bundle',
    'roses-and-extra-chocolate-gift-bundle',
    'Thoughtfully curated Roses and Extra Chocolate Gift Bundle bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.',
    'Hamper',
    'hamper',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/roses-and-extra-chocolate-gift-bundle.webp',
    ARRAY['/images/products/dec13/roses-and-extra-chocolate-gift-bundle.webp'],
    15, 1, true, false, 2167, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'roses-and-extra-chocolate-gift-bundle');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Royal Red Rose Bouquet with Tiara',
    'royal-red-rose-bouquet-with-tiara',
    'Handcrafted Royal Red Rose Bouquet with Tiara arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/royal-red-rose-bouquet-with-tiara.webp',
    ARRAY['/images/products/dec13/royal-red-rose-bouquet-with-tiara.webp'],
    15, 1, true, false, 2168, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'royal-red-rose-bouquet-with-tiara');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Six Yellow Roses in Elegant Wrapping',
    'six-yellow-roses-in-elegant-wrapping',
    'Handcrafted Six Yellow Roses in Elegant Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/six-yellow-roses-in-elegant-wrapping.webp',
    ARRAY['/images/products/dec13/six-yellow-roses-in-elegant-wrapping.webp'],
    15, 1, true, false, 2169, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'six-yellow-roses-in-elegant-wrapping');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunflower Bouquet with Marbled Wrap',
    'sunflower-bouquet-with-marbled-wrap',
    'Handcrafted Sunflower Bouquet with Marbled Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/sunflower-bouquet-with-marbled-wrap.webp',
    ARRAY['/images/products/dec13/sunflower-bouquet-with-marbled-wrap.webp'],
    15, 1, true, false, 2170, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunflower-bouquet-with-marbled-wrap');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunlit Yellow Rose Bouquet',
    'sunlit-yellow-rose-bouquet',
    'Handcrafted Sunlit Yellow Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/sunlit-yellow-rose-bouquet.webp',
    ARRAY['/images/products/dec13/sunlit-yellow-rose-bouquet.webp'],
    15, 1, true, false, 2171, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunlit-yellow-rose-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sunny Sunflower Bouquet with Twine Bow',
    'sunny-sunflower-bouquet-with-twine-bow',
    'Handcrafted Sunny Sunflower Bouquet with Twine Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/sunny-sunflower-bouquet-with-twine-bow.webp',
    ARRAY['/images/products/dec13/sunny-sunflower-bouquet-with-twine-bow.webp'],
    15, 1, true, false, 2172, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sunny-sunflower-bouquet-with-twine-bow');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Sweeter Than Chocolate Bouquet',
    'sweeter-than-chocolate-bouquet',
    'Handcrafted Sweeter Than Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/sweeter-than-chocolate-bouquet.webp',
    ARRAY['/images/products/dec13/sweeter-than-chocolate-bouquet.webp'],
    15, 1, true, false, 2173, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'sweeter-than-chocolate-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Transparent Acrylic Rose Bouquet Bag',
    'transparent-acrylic-rose-bouquet-bag',
    'Handcrafted Transparent Acrylic Rose Bouquet Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/transparent-acrylic-rose-bouquet-bag.webp',
    ARRAY['/images/products/dec13/transparent-acrylic-rose-bouquet-bag.webp'],
    15, 1, true, false, 2174, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'transparent-acrylic-rose-bouquet-bag');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Transparent Tote with Red Roses',
    'transparent-tote-with-red-roses',
    'Handcrafted Transparent Tote with Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/transparent-tote-with-red-roses.webp',
    ARRAY['/images/products/dec13/transparent-tote-with-red-roses.webp'],
    15, 1, true, false, 2175, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'transparent-tote-with-red-roses');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Hundred-Rose Rainbow Bouquet',
    'vibrant-hundred-rose-rainbow-bouquet',
    'Handcrafted Vibrant Hundred-Rose Rainbow Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/vibrant-hundred-rose-rainbow-bouquet.webp',
    ARRAY['/images/products/dec13/vibrant-hundred-rose-rainbow-bouquet.webp'],
    15, 1, true, false, 2176, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-hundred-rose-rainbow-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Pink Orchid Bouquet',
    'vibrant-pink-orchid-bouquet',
    'Handcrafted Vibrant Pink Orchid Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/vibrant-pink-orchid-bouquet.webp',
    ARRAY['/images/products/dec13/vibrant-pink-orchid-bouquet.webp'],
    15, 1, true, false, 2177, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-pink-orchid-bouquet');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vibrant Red Rose Bouquet with Ribbon',
    'vibrant-red-rose-bouquet-with-ribbon',
    'Handcrafted Vibrant Red Rose Bouquet with Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/vibrant-red-rose-bouquet-with-ribbon.webp',
    ARRAY['/images/products/dec13/vibrant-red-rose-bouquet-with-ribbon.webp'],
    15, 1, true, false, 2178, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vibrant-red-rose-bouquet-with-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Vivid Red Rose Bouquet with Ribbon',
    'vivid-red-rose-bouquet-with-ribbon',
    'Handcrafted Vivid Red Rose Bouquet with Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/vivid-red-rose-bouquet-with-ribbon.webp',
    ARRAY['/images/products/dec13/vivid-red-rose-bouquet-with-ribbon.webp'],
    15, 1, true, false, 2179, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vivid-red-rose-bouquet-with-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Rose Bouquet with Ferrero Rocher',
    'yellow-rose-bouquet-with-ferrero-rocher',
    'Handcrafted Yellow Rose Bouquet with Ferrero Rocher pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.',
    'Chocolate Bouquet',
    'chocolate-bouquet',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/yellow-rose-bouquet-with-ferrero-rocher.webp',
    ARRAY['/images/products/dec13/yellow-rose-bouquet-with-ferrero-rocher.webp'],
    15, 1, true, false, 2180, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-rose-bouquet-with-ferrero-rocher');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Rose Bouquet with Satin Ribbon',
    'yellow-rose-bouquet-with-satin-ribbon',
    'Handcrafted Yellow Rose Bouquet with Satin Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/yellow-rose-bouquet-with-satin-ribbon.webp',
    ARRAY['/images/products/dec13/yellow-rose-bouquet-with-satin-ribbon.webp'],
    15, 1, true, false, 2181, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-rose-bouquet-with-satin-ribbon');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Roses and Cherry-Topped Cake',
    'yellow-roses-and-cherry-topped-cake',
    'A celebratory Yellow Roses and Cherry-Topped Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.',
    'Cake',
    'cake',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Festival', 'Congratulations'],
    'New Arrival',
    '/images/products/dec13/yellow-roses-and-cherry-topped-cake.webp',
    ARRAY['/images/products/dec13/yellow-roses-and-cherry-topped-cake.webp'],
    15, 1, true, false, 2182, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-roses-and-cherry-topped-cake');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Roses and Lucky Bamboo Arrangement',
    'yellow-roses-and-lucky-bamboo-arrangement',
    'Lush, hand-selected Yellow Roses and Lucky Bamboo Arrangement styled for effortless gifting and lasting greenery — ideal for homes, desks, and thoughtful celebrations.',
    'Plants',
    'plants',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/yellow-roses-and-lucky-bamboo-arrangement.webp',
    ARRAY['/images/products/dec13/yellow-roses-and-lucky-bamboo-arrangement.webp'],
    15, 1, true, false, 2183, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-roses-and-lucky-bamboo-arrangement');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Yellow Roses in a Clear Gift Bag',
    'yellow-roses-in-a-clear-gift-bag',
    'Handcrafted Yellow Roses in a Clear Gift Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Friends', 'Family', 'Her', 'Him', 'Corporate'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/yellow-roses-in-a-clear-gift-bag.webp',
    ARRAY['/images/products/dec13/yellow-roses-in-a-clear-gift-bag.webp'],
    15, 1, true, false, 2184, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'yellow-roses-in-a-clear-gift-bag');

  INSERT INTO products (
    name, slug, description, collection_name, collection_slug,
    relationships, celebrations, tag, image_url, images,
    stock, item_count, is_visible, is_featured, sort_order, image_scale
  )
  SELECT
    'Young Woman with Red Rose Bouquet',
    'young-woman-with-red-rose-bouquet',
    'Handcrafted Young Woman with Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.',
    'Fresh Flower',
    'fresh-flower',
    ARRAY['Her', 'Him', 'Friends', 'Family', 'Couple'],
    ARRAY['Birthday', 'Anniversary', 'Congratulations', 'Thank You'],
    'New Arrival',
    '/images/products/dec13/young-woman-with-red-rose-bouquet.webp',
    ARRAY['/images/products/dec13/young-woman-with-red-rose-bouquet.webp'],
    15, 1, true, false, 2185, 1.0
  WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'young-woman-with-red-rose-bouquet');

END $$;
