export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    collection: string;
    collectionSlug: string;
    relationships: string[];
    celebrations: string[];
    tag: 'Best Seller' | 'New Arrival' | 'Seasonal' | 'Standard';
    image_url: string;
    images: string[];
    imageScale?: number;
    stock: number;
    itemCount?: number;
}

export const PRODUCTS: Product[] = [
    {
        "id": "oct16-1",
        "name": "Baby’s Breath Floral Crown",
        "slug": "babys-breath-floral-crown",
        "description": "A delicate halo of white Gypsophila blossoms, crafted for timeless romantic moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Friends",
            "Family",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Wedding",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Baby’s Breath Floral Crown 1.webp",
        "images": [
            "/images/products/Baby’s Breath Floral Crown 1.webp",
            "/images/products/Baby’s Breath Floral Crown 2.webp",
            "/images/products/Baby’s Breath Floral Crown 3.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-1",
        "name": "Blush Rose Bouquet with Baby's Breath",
        "slug": "blush-rose-bouquet-with-baby-s-breath",
        "description": "Exquisite Blush Rose Bouquet with Baby's Breath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Blush Rose Bouquet with Baby’s Breath.webp",
        "images": [
            "/images/products/Blush Rose Bouquet with Baby’s Breath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-2",
        "name": "Carlsberg Floral Gift Bouquet",
        "slug": "carlsberg-floral-gift-bouquet",
        "description": "Exquisite Carlsberg Floral Gift Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Carlsberg Floral Gift Bouquet.webp",
        "images": [
            "/images/products/Carlsberg Floral Gift Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-3",
        "name": "Crimson Rose Garland with Pearl Loop",
        "slug": "crimson-rose-garland-with-pearl-loop",
        "description": "Exquisite Crimson Rose Garland with Pearl Loop handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Crimson Rose Garland with Pearl Loop.webp",
        "images": [
            "/images/products/Crimson Rose Garland with Pearl Loop.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-4",
        "name": "Crimson Roses in Premium Black Wrap",
        "slug": "crimson-roses-in-premium-black-wrap",
        "description": "Exquisite Crimson Roses in Premium Black Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Crimson Roses with Black Wrap.webp",
        "images": [
            "/images/products/Crimson Roses with Black Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-5",
        "name": "Elegant Pink Lily Luxury Bouquet",
        "slug": "elegant-pink-lily-luxury-bouquet",
        "description": "Exquisite Elegant Pink Lily Luxury Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Pink Lily Bouquet on Marble Table.webp",
        "images": [
            "/images/products/Elegant Pink Lily Bouquet on Marble Table.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-6",
        "name": "Elegant Pink Lily Bouquet with Satin Ribbon",
        "slug": "elegant-pink-lily-bouquet-with-satin-ribbon",
        "description": "Exquisite Elegant Pink Lily Bouquet with Satin Ribbon handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Pink Lily Bouquet with Satin Ribbon.webp",
        "images": [
            "/images/products/Elegant Pink Lily Bouquet with Satin Ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-7",
        "name": "Elegant Pink Rose Garland Pair",
        "slug": "elegant-pink-rose-garland-pair",
        "description": "Exquisite Elegant Pink Rose Garland Pair handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Pink Rose Garland Pair.webp",
        "images": [
            "/images/products/Elegant Pink Rose Garland Pair.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-8",
        "name": "Elegant Red Rose Garland Set",
        "slug": "elegant-red-rose-garland-set",
        "description": "Exquisite Elegant Red Rose Garland Set handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Red Rose Garland Display.webp",
        "images": [
            "/images/products/Elegant Red Rose Garland Display.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-9",
        "name": "Elegant Red Rose Garland Pair",
        "slug": "elegant-red-rose-garland-pair",
        "description": "Exquisite Elegant Red Rose Garland Pair handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Red Rose Garlands on Gold Stand.webp",
        "images": [
            "/images/products/Elegant Red Rose Garlands on Gold Stand.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-10",
        "name": "Elegant Red & Pink Rose Bouquet",
        "slug": "elegant-red-pink-rose-bouquet",
        "description": "Exquisite Elegant Red & Pink Rose Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Red and Pink Rose Bouquet.webp",
        "images": [
            "/images/products/Elegant Red and Pink Rose Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-11",
        "name": "Elegant Red & White Wedding Garlands",
        "slug": "elegant-red-white-wedding-garlands",
        "description": "Exquisite Elegant Red & White Wedding Garlands handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Red and White Wedding Garlands.webp",
        "images": [
            "/images/products/Elegant Red and White Wedding Garlands.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-12",
        "name": "Elegant Sunflower & Rose Bouquet",
        "slug": "elegant-sunflower-rose-bouquet",
        "description": "Exquisite Elegant Sunflower & Rose Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Sunflower and Rose Bouquet.webp",
        "images": [
            "/images/products/Elegant Sunflower and Rose Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-13",
        "name": "Elegant White Flower Bouquet",
        "slug": "elegant-white-flower-bouquet",
        "description": "Exquisite Elegant White Flower Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant White Flower Bouquet on Pedestal.webp",
        "images": [
            "/images/products/Elegant White Flower Bouquet on Pedestal.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-14",
        "name": "Golden Sunflower Newspaper Wrap Bouquet",
        "slug": "golden-sunflower-newspaper-wrap-bouquet",
        "description": "Exquisite Golden Sunflower Newspaper Wrap Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Golden Sunflower Newspaper Bouquet.webp",
        "images": [
            "/images/products/Golden Sunflower Newspaper Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-15",
        "name": "Ivory Rose & Baby's Breath Bouquet",
        "slug": "ivory-rose-baby-s-breath-bouquet",
        "description": "Exquisite Ivory Rose & Baby's Breath Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Ivory Rose and Baby’s Breath Bouquet.webp",
        "images": [
            "/images/products/Ivory Rose and Baby’s Breath Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-16",
        "name": "Luxurious Mixed Rose Bouquet",
        "slug": "luxurious-mixed-rose-bouquet",
        "description": "Exquisite Luxurious Mixed Rose Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxurious Mixed Rose Bouquet.webp",
        "images": [
            "/images/products/Luxurious Mixed Rose Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-17",
        "name": "Luxurious Red Rose Bouquet with Baby's Breath",
        "slug": "luxurious-red-rose-bouquet-with-baby-s-breath",
        "description": "Exquisite Luxurious Red Rose Bouquet with Baby's Breath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxurious Red Rose Bouquet with Baby’s Breath.webp",
        "images": [
            "/images/products/Luxurious Red Rose Bouquet with Baby’s Breath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-18",
        "name": "Pastel Lily & Rose Bouquet with Bow",
        "slug": "pastel-lily-rose-bouquet-with-bow",
        "description": "Exquisite Pastel Lily & Rose Bouquet with Bow handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Pastel Lily and Rose Bouquet with Bow.webp",
        "images": [
            "/images/products/Pastel Lily and Rose Bouquet with Bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-19",
        "name": "Pastel Rose Bouquet with Baby's Breath",
        "slug": "pastel-rose-bouquet-with-baby-s-breath",
        "description": "Exquisite Pastel Rose Bouquet with Baby's Breath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Pastel Rose Bouquet with Baby’s Breath.webp",
        "images": [
            "/images/products/Pastel Rose Bouquet with Baby’s Breath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-20",
        "name": "Peach Roses in Premium Black Wrap",
        "slug": "peach-roses-in-premium-black-wrap",
        "description": "Exquisite Peach Roses in Premium Black Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Peach Roses in Black Wrap.webp",
        "images": [
            "/images/products/Peach Roses in Black Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-21",
        "name": "Pink Lily Deluxe Bouquet",
        "slug": "pink-lily-deluxe-bouquet",
        "description": "Exquisite Pink Lily Deluxe Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Pink Lily Bouquet in Soft Sunlight.webp",
        "images": [
            "/images/products/Pink Lily Bouquet in Soft Sunlight.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-22",
        "name": "Pink Lily Bouquet with Newspaper Wrap",
        "slug": "pink-lily-bouquet-with-newspaper-wrap",
        "description": "Exquisite Pink Lily Bouquet with Newspaper Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Pink Lily Bouquet with Newspaper Wrap.webp",
        "images": [
            "/images/products/Pink Lily Bouquet with Newspaper Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-23",
        "name": "Pink Peony Bouquet with Lavender Ribbon",
        "slug": "pink-peony-bouquet-with-lavender-ribbon",
        "description": "Exquisite Pink Peony Bouquet with Lavender Ribbon handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Pink Peony Bouquet with Lavender Ribbon.webp",
        "images": [
            "/images/products/Pink Peony Bouquet with Lavender Ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-24",
        "name": "Pink & Yellow Rose Bouquet",
        "slug": "pink-yellow-rose-bouquet",
        "description": "Exquisite Pink & Yellow Rose Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Pink and Yellow Rose Bouquet.webp",
        "images": [
            "/images/products/Pink and Yellow Rose Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-25",
        "name": "Plush Teddy Bear Bouquet in Pink Tulle",
        "slug": "plush-teddy-bear-bouquet-in-pink-tulle",
        "description": "Exquisite Plush Teddy Bear Bouquet in Pink Tulle handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Teddy and Bouquet",
        "collectionSlug": "teddy-and-bouquet",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Plush Teddy Bear Bouquet in Pink Tulle.webp",
        "images": [
            "/images/products/Plush Teddy Bear Bouquet in Pink Tulle.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-26",
        "name": "Romantic Mint-Wrapped Rose Bouquet",
        "slug": "romantic-mint-wrapped-rose-bouquet",
        "description": "Exquisite Romantic Mint-Wrapped Rose Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Romantic Mint-Wrapped Rose Bouquet.webp",
        "images": [
            "/images/products/Romantic Mint-Wrapped Rose Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-27",
        "name": "Romantic Stargazer Lily Bouquet",
        "slug": "romantic-stargazer-lily-bouquet",
        "description": "Exquisite Romantic Stargazer Lily Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Romantic Stargazer Lily Bouquet.webp",
        "images": [
            "/images/products/Romantic Stargazer Lily Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-28",
        "name": "Sunflower Love Butterfly Bouquet",
        "slug": "sunflower-love-butterfly-bouquet",
        "description": "Exquisite Sunflower Love Butterfly Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Sunflower Love Butterfly Bouquet.webp",
        "images": [
            "/images/products/Sunflower Love Butterfly Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-29",
        "name": "Sunflower & Baby's Breath Bouquet",
        "slug": "sunflower-baby-s-breath-bouquet",
        "description": "Exquisite Sunflower & Baby's Breath Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Sunflower and Baby’s Breath Bouquet.webp",
        "images": [
            "/images/products/Sunflower and Baby’s Breath Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-30",
        "name": "Vibrant Rose Bouquet with Baby's Breath",
        "slug": "vibrant-rose-bouquet-with-baby-s-breath",
        "description": "Exquisite Vibrant Rose Bouquet with Baby's Breath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Vibrant Rose Bouquet with Baby’s Breath.webp",
        "images": [
            "/images/products/Vibrant Rose Bouquet with Baby’s Breath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "oct1-31",
        "name": "Vivid Red Rose Bouquet in Blue Wrap",
        "slug": "vivid-red-rose-bouquet-in-blue-wrap",
        "description": "Exquisite Vivid Red Rose Bouquet in Blue Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Wedding",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Vivid Red Rose Bouquet in Blue Wrap.webp",
        "images": [
            "/images/products/Vivid Red Rose Bouquet in Blue Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-1",
        "name": "Blue & White Floral Vase Arrangement",
        "slug": "blue-white-floral-vase-arrangement",
        "description": "Exquisite Blue & White Floral Vase Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Blue & White Floral Vase Arrangement.webp",
        "images": [
            "/images/products/Blue & White Floral Vase Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-2",
        "name": "Blue Butterfly & Yellow Rose Floral Wreath",
        "slug": "blue-butterfly-yellow-rose-floral-wreath",
        "description": "Exquisite Blue Butterfly & Yellow Rose Floral Wreath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Blue Butterfly & Yellow Rose Floral Wreath.webp",
        "images": [
            "/images/products/Blue Butterfly & Yellow Rose Floral Wreath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-3",
        "name": "Classic Red Rose Bouquet in Black Premium Wrap",
        "slug": "classic-red-rose-bouquet-in-black-premium-wrap",
        "description": "Exquisite Classic Red Rose Bouquet in Black Premium Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Classic Red Rose Bouquet in Black Premium Wrap.webp",
        "images": [
            "/images/products/Classic Red Rose Bouquet in Black Premium Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-4",
        "name": "Colorful Gerbera Daisy Bouquet in Blue Premium Wrap",
        "slug": "colorful-gerbera-daisy-bouquet-in-blue-premium-wrap",
        "description": "Exquisite Colorful Gerbera Daisy Bouquet in Blue Premium Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Colorful Gerbera Daisy Bouquet in Blue Premium Wrap.webp",
        "images": [
            "/images/products/Colorful Gerbera Daisy Bouquet in Blue Premium Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-5",
        "name": "Colorful Mixed Flower Basket Hamper",
        "slug": "colorful-mixed-flower-basket-hamper",
        "description": "Exquisite Colorful Mixed Flower Basket Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Colorful Mixed Flower Basket Hamper.webp",
        "images": [
            "/images/products/Colorful Mixed Flower Basket Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-6",
        "name": "Elegant Birthday Floral Hamper with Balloon",
        "slug": "elegant-birthday-floral-hamper-with-balloon",
        "description": "Exquisite Elegant Birthday Floral Hamper with Balloon handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Birthday Floral Hamper with Balloon.webp",
        "images": [
            "/images/products/Elegant Birthday Floral Hamper with Balloon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-7",
        "name": "Elegant Black Gift Bouquet with Message Balloon",
        "slug": "elegant-black-gift-bouquet-with-message-balloon",
        "description": "Exquisite Elegant Black Gift Bouquet with Message Balloon handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Black Gift Bouquet with Message Balloon.webp",
        "images": [
            "/images/products/Elegant Black Gift Bouquet with Message Balloon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-8",
        "name": "Elegant Lily & Rose Floral Box Hamper",
        "slug": "elegant-lily-rose-floral-box-hamper",
        "description": "Exquisite Elegant Lily & Rose Floral Box Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Lily & Rose Floral Box Hamper.webp",
        "images": [
            "/images/products/Elegant Lily & Rose Floral Box Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-9",
        "name": "Elegant Pink & White Lily Floral Hamper",
        "slug": "elegant-pink-white-lily-floral-hamper",
        "description": "Exquisite Elegant Pink & White Lily Floral Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Pink & White Lily Floral Hamper.webp",
        "images": [
            "/images/products/Elegant Pink & White Lily Floral Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-10",
        "name": "Elegant Pink Lily & Orchid Floral Basket Hamper",
        "slug": "elegant-pink-lily-orchid-floral-basket-hamper",
        "description": "Exquisite Elegant Pink Lily & Orchid Floral Basket Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant Pink Lily & Orchid Floral Basket Hamper.webp",
        "images": [
            "/images/products/Elegant Pink Lily & Orchid Floral Basket Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-11",
        "name": "Elegant Pink Orchid Bouquet",
        "slug": "elegant-pink-orchid-bouquet",
        "description": "Exquisite Elegant Pink Orchid Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant Pink Orchid Bouquet.webp",
        "images": [
            "/images/products/Elegant Pink Orchid Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-12",
        "name": "Elegant White Lily & Floral Arrangement with Gold Fan",
        "slug": "elegant-white-lily-floral-arrangement-with-gold-fan",
        "description": "Exquisite Elegant White Lily & Floral Arrangement with Gold Fan handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant White Lily & Floral Arrangement with Gold Fan.webp",
        "images": [
            "/images/products/Elegant White Lily & Floral Arrangement with Gold Fan.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-13",
        "name": "Elegant White Lily & Pink Rose Floral Box Hamper",
        "slug": "elegant-white-lily-pink-rose-floral-box-hamper",
        "description": "Exquisite Elegant White Lily & Pink Rose Floral Box Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant White Lily & Pink Rose Floral Box Hamper.webp",
        "images": [
            "/images/products/Elegant White Lily & Pink Rose Floral Box Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-14",
        "name": "Elegant White Lily Bouquet in Black Wrap",
        "slug": "elegant-white-lily-bouquet-in-black-wrap",
        "description": "Exquisite Elegant White Lily Bouquet in Black Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Elegant White Lily Bouquet in Black Wrap.webp",
        "images": [
            "/images/products/Elegant White Lily Bouquet in Black Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-15",
        "name": "Elegant White Lily Bouquet in Kraft Wrap",
        "slug": "elegant-white-lily-bouquet-in-kraft-wrap",
        "description": "Exquisite Elegant White Lily Bouquet in Kraft Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Elegant White Lily Bouquet in Kraft Wrap.webp",
        "images": [
            "/images/products/Elegant White Lily Bouquet in Kraft Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-16",
        "name": "Golden 40th Birthday Floral Arrangement",
        "slug": "golden-40th-birthday-floral-arrangement",
        "description": "Exquisite Golden 40th Birthday Floral Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Golden 40th Birthday Floral Arrangement.webp",
        "images": [
            "/images/products/Golden 40th Birthday Floral Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-17",
        "name": "Golden 50th Birthday Floral Hamper",
        "slug": "golden-50th-birthday-floral-hamper",
        "description": "Exquisite Golden 50th Birthday Floral Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Golden 50th Birthday Floral Hamper.webp",
        "images": [
            "/images/products/Golden 50th Birthday Floral Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-18",
        "name": "Grand Pink & White Floral Entrance Arch",
        "slug": "grand-pink-white-floral-entrance-arch",
        "description": "Exquisite Grand Pink & White Floral Entrance Arch handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Grand Pink & White Floral Entrance Arch.webp",
        "images": [
            "/images/products/Grand Pink & White Floral Entrance Arch.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-19",
        "name": "Grand Red & Yellow Floral Tower Hamper",
        "slug": "grand-red-yellow-floral-tower-hamper",
        "description": "Exquisite Grand Red & Yellow Floral Tower Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Grand Red & Yellow Floral Tower Hamper.webp",
        "images": [
            "/images/products/Grand Red & Yellow Floral Tower Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-20",
        "name": "Luxury Blue & Yellow Floral Wreath",
        "slug": "luxury-blue-yellow-floral-wreath",
        "description": "Exquisite Luxury Blue & Yellow Floral Wreath handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Luxury Blue & Yellow Floral Wreath.webp",
        "images": [
            "/images/products/Luxury Blue & Yellow Floral Wreath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-21",
        "name": "Luxury Chocolate Gift Bouquet in Red Wrap",
        "slug": "luxury-chocolate-gift-bouquet-in-red-wrap",
        "description": "Exquisite Luxury Chocolate Gift Bouquet in Red Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Chocolate Gift Bouquet in Red Wrap.webp",
        "images": [
            "/images/products/Luxury Chocolate Gift Bouquet in Red Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-22",
        "name": "Luxury Floral 15th Birthday Arrangement",
        "slug": "luxury-floral-15th-birthday-arrangement",
        "description": "Exquisite Luxury Floral 15th Birthday Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Floral 15th Birthday Arrangement.webp",
        "images": [
            "/images/products/Luxury Floral 15th Birthday Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-23",
        "name": "Luxury Mixed Flower Basket Hamper",
        "slug": "luxury-mixed-flower-basket-hamper",
        "description": "Exquisite Luxury Mixed Flower Basket Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Mixed Flower Basket Hamper.webp",
        "images": [
            "/images/products/Luxury Mixed Flower Basket Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-24",
        "name": "Luxury Mixed Flower Bouquet in Lavender Vase Hamper",
        "slug": "luxury-mixed-flower-bouquet-in-lavender-vase-hamper",
        "description": "Exquisite Luxury Mixed Flower Bouquet in Lavender Vase Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Luxury Mixed Flower Bouquet in Lavender Vase Hamper.webp",
        "images": [
            "/images/products/Luxury Mixed Flower Bouquet in Lavender Vase Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-25",
        "name": "Luxury Pastel Rose Hatbox Hamper",
        "slug": "luxury-pastel-rose-hatbox-hamper",
        "description": "Exquisite Luxury Pastel Rose Hatbox Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pastel Rose Hatbox Hamper.webp",
        "images": [
            "/images/products/Luxury Pastel Rose Hatbox Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-26",
        "name": "Luxury Pink & White Rose Basket Bouquet",
        "slug": "luxury-pink-white-rose-basket-bouquet",
        "description": "Exquisite Luxury Pink & White Rose Basket Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink & White Rose Basket Bouquet.webp",
        "images": [
            "/images/products/Luxury Pink & White Rose Basket Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-27",
        "name": "Luxury Pink Lily & Rose Box Hamper",
        "slug": "luxury-pink-lily-rose-box-hamper",
        "description": "Exquisite Luxury Pink Lily & Rose Box Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Luxury Pink Lily & Rose Box Hamper.webp",
        "images": [
            "/images/products/Luxury Pink Lily & Rose Box Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-28",
        "name": "Luxury Pink Lily & Rose Vase Hamper",
        "slug": "luxury-pink-lily-rose-vase-hamper",
        "description": "Exquisite Luxury Pink Lily & Rose Vase Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink Lily & Rose Vase Hamper.webp",
        "images": [
            "/images/products/Luxury Pink Lily & Rose Vase Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-29",
        "name": "Luxury Pink Lily Bouquet in Premium Kraft Wrap",
        "slug": "luxury-pink-lily-bouquet-in-premium-kraft-wrap",
        "description": "Exquisite Luxury Pink Lily Bouquet in Premium Kraft Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink Lily Bouquet in Premium Kraft Wrap.webp",
        "images": [
            "/images/products/Luxury Pink Lily Bouquet in Premium Kraft Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-30",
        "name": "Luxury Pink Lily Bouquet in Premium Wrap",
        "slug": "luxury-pink-lily-bouquet-in-premium-wrap",
        "description": "Exquisite Luxury Pink Lily Bouquet in Premium Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Luxury Pink Lily Bouquet in Premium Wrap.webp",
        "images": [
            "/images/products/Luxury Pink Lily Bouquet in Premium Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-31",
        "name": "Luxury Pink Lily Bouquet with Lavender Wrap",
        "slug": "luxury-pink-lily-bouquet-with-lavender-wrap",
        "description": "Exquisite Luxury Pink Lily Bouquet with Lavender Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Luxury Pink Lily Bouquet with Lavender Wrap.webp",
        "images": [
            "/images/products/Luxury Pink Lily Bouquet with Lavender Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-32",
        "name": "Luxury Pink Lily Floral Arch Arrangement",
        "slug": "luxury-pink-lily-floral-arch-arrangement",
        "description": "Exquisite Luxury Pink Lily Floral Arch Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink Lily Floral Arch Arrangement.webp",
        "images": [
            "/images/products/Luxury Pink Lily Floral Arch Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-33",
        "name": "Luxury Pink Orchid Bouquet in Premium Wrap",
        "slug": "luxury-pink-orchid-bouquet-in-premium-wrap",
        "description": "Exquisite Luxury Pink Orchid Bouquet in Premium Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink Orchid Bouquet in Premium Wrap.webp",
        "images": [
            "/images/products/Luxury Pink Orchid Bouquet in Premium Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-34",
        "name": "Luxury Pink Rose Bouquet in Kraft Wrap",
        "slug": "luxury-pink-rose-bouquet-in-kraft-wrap",
        "description": "Exquisite Luxury Pink Rose Bouquet in Kraft Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Pink Rose Bouquet in Kraft Wrap.webp",
        "images": [
            "/images/products/Luxury Pink Rose Bouquet in Kraft Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-35",
        "name": "Luxury Sunflower Bouquet in Black Wrap",
        "slug": "luxury-sunflower-bouquet-in-black-wrap",
        "description": "Exquisite Luxury Sunflower Bouquet in Black Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Luxury Sunflower Bouquet in Black Wrap.webp",
        "images": [
            "/images/products/Luxury Sunflower Bouquet in Black Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-36",
        "name": "Pink & White Lily Bouquet in Premium Wrap",
        "slug": "pink-white-lily-bouquet-in-premium-wrap",
        "description": "Exquisite Pink & White Lily Bouquet in Premium Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Pink & White Lily Bouquet in Premium Wrap.webp",
        "images": [
            "/images/products/Pink & White Lily Bouquet in Premium Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-37",
        "name": "Premium Chocolate & Rose Gift Bouquet",
        "slug": "premium-chocolate-rose-gift-bouquet",
        "description": "Exquisite Premium Chocolate & Rose Gift Bouquet handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Premium Chocolate & Rose Gift Bouquet.webp",
        "images": [
            "/images/products/Premium Chocolate & Rose Gift Bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-38",
        "name": "Premium White Gerbera Bouquet in Black Wrap",
        "slug": "premium-white-gerbera-bouquet-in-black-wrap",
        "description": "Exquisite Premium White Gerbera Bouquet in Black Wrap handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Premium White Gerbera Bouquet in Black Wrap.webp",
        "images": [
            "/images/products/Premium White Gerbera Bouquet in Black Wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-39",
        "name": "Red Rose & White Lily Table Centerpiece",
        "slug": "red-rose-white-lily-table-centerpiece",
        "description": "Exquisite Red Rose & White Lily Table Centerpiece handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Red Rose & White Lily Table Centerpiece.webp",
        "images": [
            "/images/products/Red Rose & White Lily Table Centerpiece.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-40",
        "name": "Traditional Floral Puja Altar Decoration",
        "slug": "traditional-floral-puja-altar-decoration",
        "description": "Exquisite Traditional Floral Puja Altar Decoration handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Traditional Floral Puja Altar Decoration.webp",
        "images": [
            "/images/products/Traditional Floral Puja Altar Decoration.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-41",
        "name": "Tropical Bird of Paradise & Lily Floral Hamper",
        "slug": "tropical-bird-of-paradise-lily-floral-hamper",
        "description": "Exquisite Tropical Bird of Paradise & Lily Floral Hamper handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/Tropical Bird of Paradise & Lily Floral Hamper.webp",
        "images": [
            "/images/products/Tropical Bird of Paradise & Lily Floral Hamper.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-42",
        "name": "Tropical Bird of Paradise Floral Arrangement",
        "slug": "tropical-bird-of-paradise-floral-arrangement",
        "description": "Exquisite Tropical Bird of Paradise Floral Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/Tropical Bird of Paradise Floral Arrangement.webp",
        "images": [
            "/images/products/Tropical Bird of Paradise Floral Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "sep28-43",
        "name": "White Lily & Pink Rose Glass Vase Arrangement",
        "slug": "white-lily-pink-rose-glass-vase-arrangement",
        "description": "Exquisite White Lily & Pink Rose Glass Vase Arrangement handcrafted with fresh premium flowers and luxury presentation for special occasions.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family",
            "Corporate",
            "Friends",
            "Her",
            "Him"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/White Lily & Pink Rose Glass Vase Arrangement.webp",
        "images": [
            "/images/products/White Lily & Pink Rose Glass Vase Arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-1",
        "name": "Elegant Ganesh Puja Mandap Decoration",
        "slug": "elegant-ganesh-puja-mandap-decoration",
        "description": "Stunning handcrafted Elegant Ganesh Puja Mandap Decoration specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/Elegant Ganesh Puja Mandap Decoration.webp",
        "images": [
            "/images/decoration/Elegant Ganesh Puja Mandap Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-2",
        "name": "Grand Ganesh Floral Backdrop Decoration",
        "slug": "grand-ganesh-floral-backdrop-decoration",
        "description": "Stunning handcrafted Grand Ganesh Floral Backdrop Decoration specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/Grand Ganesh Floral Backdrop Decoration.webp",
        "images": [
            "/images/decoration/Grand Ganesh Floral Backdrop Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-3",
        "name": "Luxury Blue & White Ganesh Floral Decoration",
        "slug": "luxury-blue-white-ganesh-floral-decoration",
        "description": "Stunning handcrafted Luxury Blue & White Ganesh Floral Decoration specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/Luxury Blue & White Ganesh Floral Decoration.webp",
        "images": [
            "/images/decoration/Luxury Blue & White Ganesh Floral Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-4",
        "name": "Luxury Ganesh Floral Backdrop Decoration",
        "slug": "luxury-ganesh-floral-backdrop-decoration",
        "description": "Stunning handcrafted Luxury Ganesh Floral Backdrop Decoration specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/Luxury Ganesh Floral Backdrop Decoration.webp",
        "images": [
            "/images/decoration/Luxury Ganesh Floral Backdrop Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-5",
        "name": "Pink, White & Blue Ganesh Floral Decoration",
        "slug": "pink-white-blue-ganesh-floral-decoration",
        "description": "Stunning handcrafted Pink, White & Blue Ganesh Floral Decoration specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/pink white and blue ganesh decoration.webp",
        "images": [
            "/images/decoration/pink white and blue ganesh decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-ganesh-6",
        "name": "Traditional Ganesh Puja Floral Backdrop",
        "slug": "traditional-ganesh-puja-floral-backdrop",
        "description": "Stunning handcrafted Traditional Ganesh Puja Floral Backdrop specially curated for Ganesh Sthapana, temple puja, and festive celebrations. Made with fresh premium flowers and marigolds.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Corporate",
            "Friends"
        ],
        "celebrations": [
            "Ganesh Chaturthi",
            "Pooja",
            "Festival",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/decoration/Traditional Ganesh Puja Floral Backdrop.webp",
        "images": [
            "/images/decoration/Traditional Ganesh Puja Floral Backdrop.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-1",
        "name": "Colorful Floral Entrance home Decoration",
        "slug": "colorful-floral-entrance-home-decoration",
        "description": "Bespoke Colorful Floral Entrance home Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Colorful Floral Entrance home Decoration.webp",
        "images": [
            "/images/decoration/Colorful Floral Entrance home Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-2",
        "name": "Elegant Floral Banquet Table Decoration",
        "slug": "elegant-floral-banquet-table-decoration",
        "description": "Bespoke Elegant Floral Banquet Table Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Elegant Floral Banquet Table Decoration.webp",
        "images": [
            "/images/decoration/Elegant Floral Banquet Table Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-3",
        "name": "Elegant Floral Console Decoration",
        "slug": "elegant-floral-console-decoration",
        "description": "Bespoke Elegant Floral Console Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Elegant Floral Console Decoration.webp",
        "images": [
            "/images/decoration/Elegant Floral Console Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-4",
        "name": "Elegant Purple & Pink Floral Door Arch",
        "slug": "elegant-purple-pink-floral-door-arch",
        "description": "Bespoke Elegant Purple & Pink Floral Door Arch for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Elegant Purple & Pink Floral Door Arch.webp",
        "images": [
            "/images/decoration/Elegant Purple & Pink Floral Door Arch.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-5",
        "name": "Elegant TV Unit Floral Decoration",
        "slug": "elegant-tv-unit-floral-decoration",
        "description": "Bespoke Elegant TV Unit Floral Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Elegant TV Unit Floral Decoration.webp",
        "images": [
            "/images/decoration/Elegant TV Unit Floral Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-6",
        "name": "Elegant White Floral Wedding Backdrop",
        "slug": "elegant-white-floral-wedding-backdrop",
        "description": "Bespoke Elegant White Floral Wedding Backdrop for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Elegant White Floral Wedding Backdrop.webp",
        "images": [
            "/images/decoration/Elegant White Floral Wedding Backdrop.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-7",
        "name": "Festive Living Room Floral Decoration",
        "slug": "festive-living-room-floral-decoration",
        "description": "Bespoke Festive Living Room Floral Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Festive Living Room Floral Decoration.webp",
        "images": [
            "/images/decoration/Festive Living Room Floral Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-8",
        "name": "Floral & Leafy Entrance Door Decoration",
        "slug": "floral-leafy-entrance-door-decoration",
        "description": "Bespoke Floral & Leafy Entrance Door Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Floral & Leafy Entrance Door Decoration.webp",
        "images": [
            "/images/decoration/Floral & Leafy Entrance Door Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-9",
        "name": "Floral Car Decoration",
        "slug": "floral-car-decoration",
        "description": "Bespoke Floral Car Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Floral Car Decoration.webp",
        "images": [
            "/images/decoration/Floral Car Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-10",
        "name": "Floral Entrance Arch with Marigold Drapes",
        "slug": "floral-entrance-arch-with-marigold-drapes",
        "description": "Bespoke Floral Entrance Arch with Marigold Drapes for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Floral Entrance Arch with Marigold Drapes.webp",
        "images": [
            "/images/decoration/Floral Entrance Arch with Marigold Drapes.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-11",
        "name": "Floral Mandap & Home Temple Decoration",
        "slug": "floral-mandap-home-temple-decoration",
        "description": "Bespoke Floral Mandap & Home Temple Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Floral Mandap & Home Temple Decoration.webp",
        "images": [
            "/images/decoration/Floral Mandap & Home Temple Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-12",
        "name": "Floral Temple Entrance Arch Decoration",
        "slug": "floral-temple-entrance-arch-decoration",
        "description": "Bespoke Floral Temple Entrance Arch Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Floral Temple Entrance Arch Decoration.webp",
        "images": [
            "/images/decoration/Floral Temple Entrance Arch Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-13",
        "name": "Floral WELCOME Floor Decoration",
        "slug": "floral-welcome-floor-decoration",
        "description": "Bespoke Floral WELCOME Floor Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Floral “WELCOME” Floor Decoration.webp",
        "images": [
            "/images/decoration/Floral “WELCOME” Floor Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-14",
        "name": "Grand Marigold Entrance Decoration",
        "slug": "grand-marigold-entrance-decoration",
        "description": "Bespoke Grand Marigold Entrance Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Grand Marigold Entrance Decoration.webp",
        "images": [
            "/images/decoration/Grand Marigold Entrance Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-15",
        "name": "Grand Marigold Floral Welcome Pathway",
        "slug": "grand-marigold-floral-welcome-pathway",
        "description": "Bespoke Grand Marigold Floral Welcome Pathway for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Grand Marigold Floral Welcome Pathway.webp",
        "images": [
            "/images/decoration/Grand Marigold Floral Welcome Pathway.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-16",
        "name": "Grand Marigold Temple Entrance Decoration",
        "slug": "grand-marigold-temple-entrance-decoration",
        "description": "Bespoke Grand Marigold Temple Entrance Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Grand Marigold Temple Entrance Decoration.webp",
        "images": [
            "/images/decoration/Grand Marigold Temple Entrance Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-17",
        "name": "Grand Red & Green Floral Entrance Decoration",
        "slug": "grand-red-green-floral-entrance-decoration",
        "description": "Bespoke Grand Red & Green Floral Entrance Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Grand Red & Green Floral Entrance Decoration.webp",
        "images": [
            "/images/decoration/Grand Red & Green Floral Entrance Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-18",
        "name": "Luxury Floral 40th Birthday Decoration",
        "slug": "luxury-floral-40th-birthday-decoration",
        "description": "Bespoke Luxury Floral 40th Birthday Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Luxury Floral 40th Birthday Decoration.webp",
        "images": [
            "/images/decoration/Luxury Floral 40th Birthday Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-19",
        "name": "Luxury Hanging Floral Entrance Arch",
        "slug": "luxury-hanging-floral-entrance-arch",
        "description": "Bespoke Luxury Hanging Floral Entrance Arch for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Luxury Hanging Floral Entrance Arch.webp",
        "images": [
            "/images/decoration/Luxury Hanging Floral Entrance Arch.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-20",
        "name": "Luxury Pink & White Floral Backdrop",
        "slug": "luxury-pink-white-floral-backdrop",
        "description": "Bespoke Luxury Pink & White Floral Backdrop for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Luxury Pink & White Floral Backdrop.webp",
        "images": [
            "/images/decoration/Luxury Pink & White Floral Backdrop.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-21",
        "name": "Marigold & Floral Floor Border Decoration",
        "slug": "marigold-floral-floor-border-decoration",
        "description": "Bespoke Marigold & Floral Floor Border Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Marigold & Floral Floor Border Decoration.webp",
        "images": [
            "/images/decoration/Marigold & Floral Floor Border Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-22",
        "name": "Marigold Floral Welcome Backdrop",
        "slug": "marigold-floral-welcome-backdrop",
        "description": "Bespoke Marigold Floral Welcome Backdrop for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Marigold Floral Welcome Backdrop.webp",
        "images": [
            "/images/decoration/Marigold Floral Welcome Backdrop.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-23",
        "name": "Pink & White Floral Stage Decoration",
        "slug": "pink-white-floral-stage-decoration",
        "description": "Bespoke Pink & White Floral Stage Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Pink & White Floral Stage Decoration.webp",
        "images": [
            "/images/decoration/Pink & White Floral Stage Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-24",
        "name": "Pink & White Floral Window Decoration",
        "slug": "pink-white-floral-window-decoration",
        "description": "Bespoke Pink & White Floral Window Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Pink & White Floral Window Decoration.webp",
        "images": [
            "/images/decoration/Pink & White Floral Window Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-25",
        "name": "Purple & White Floral Door Decoration",
        "slug": "purple-white-floral-door-decoration",
        "description": "Bespoke Purple & White Floral Door Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Purple & White Floral Door Decoration.webp",
        "images": [
            "/images/decoration/Purple & White Floral Door Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-26",
        "name": "Traditional Marigold Door Entrance Decoration",
        "slug": "traditional-marigold-door-entrance-decoration",
        "description": "Bespoke Traditional Marigold Door Entrance Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Traditional Marigold Door Entrance Decoration.webp",
        "images": [
            "/images/decoration/Traditional Marigold Door Entrance Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-27",
        "name": "Traditional Marigold Door Hanging Decoration",
        "slug": "traditional-marigold-door-hanging-decoration",
        "description": "Bespoke Traditional Marigold Door Hanging Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Traditional Marigold Door Hanging Decoration.webp",
        "images": [
            "/images/decoration/Traditional Marigold Door Hanging Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-28",
        "name": "Traditional Marigold Welcome Door Decoration",
        "slug": "traditional-marigold-welcome-door-decoration",
        "description": "Bespoke Traditional Marigold Welcome Door Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/Traditional Marigold Welcome Door Decoration.webp",
        "images": [
            "/images/decoration/Traditional Marigold Welcome Door Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-29",
        "name": "Traditional Marigold Window Decoration",
        "slug": "traditional-marigold-window-decoration",
        "description": "Bespoke Traditional Marigold Window Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Traditional Marigold Window Decoration.webp",
        "images": [
            "/images/decoration/Traditional Marigold Window Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-30",
        "name": "Traditional Yellow Floral Puja Decoration",
        "slug": "traditional-yellow-floral-puja-decoration",
        "description": "Bespoke Traditional Yellow Floral Puja Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/decoration/Traditional Yellow Floral Puja Decoration.webp",
        "images": [
            "/images/decoration/Traditional Yellow Floral Puja Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec-item-31",
        "name": "White Floral Doorway Decoration",
        "slug": "white-floral-doorway-decoration",
        "description": "Bespoke White Floral Doorway Decoration for homes, venues, and grand celebrations. Professionally designed with fresh flowers and premium drapes.",
        "collection": "Decorations",
        "collectionSlug": "decorations",
        "relationships": [
            "Family",
            "Friends",
            "Corporate"
        ],
        "celebrations": [
            "Wedding",
            "Anniversary",
            "Birthday",
            "Pooja",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/decoration/White Floral Doorway Decoration.webp",
        "images": [
            "/images/decoration/White Floral Doorway Decoration.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "hamp-pink-bday-1",
        "name": "Luxury Birthday Pink Hamper",
        "slug": "luxury-birthday-pink-hamper",
        "description": "Exquisite luxury pink birthday gift hamper filled with gourmet chocolates, personalized gifts, and beautiful floral accents.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Girlfriend",
            "Wife",
            "Friend"
        ],
        "celebrations": [
            "Birthday"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/luxury-birthday-pink-hamper.webp",
        "images": [
            "/images/products/luxury-birthday-pink-hamper.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "1",
        "name": "Crimson Elegance Bouquet",
        "slug": "crimson-elegance-bouquet",
        "description": "Deep red premium roses wrapped in elegant eco-style packaging. A timeless expression of love and passion, handpicked at dawn for peak freshness and arranged by our master florists.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Girlfriend",
            "Wife"
        ],
        "celebrations": [
            "Anniversary",
            "Women's Day"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/crimson-elegance-bouquet.webp",
        "images": [
            "/images/products/crimson-elegance-bouquet.webp"
        ],
        "stock": 10,
        "itemCount": 24
    },
    {
        "id": "2",
        "name": "Blush Harmony Roses",
        "slug": "blush-harmony-roses",
        "description": "Soft blush pink roses arranged in a graceful hand-tied style. Delicate and romantic, these roses are perfect for celebrating the special women in your life.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Wife"
        ],
        "celebrations": [
            "Women's Day"
        ],
        "tag": "Standard",
        "image_url": "/images/products/blush-harmony-roses.webp",
        "images": [
            "/images/products/blush-harmony-roses.webp"
        ],
        "stock": 10,
        "itemCount": 15
    },
    {
        "id": "3",
        "name": "Ivory Serenity Bloom",
        "slug": "ivory-serenity-bloom",
        "description": "Elegant white roses symbolizing purity and peace. A refined choice for friends and corporate gifting, beautifully wrapped in premium eco-packaging.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Corporate"
        ],
        "celebrations": [
            "Eid",
            "Eid Ul Fitr",
            "Navratri"
        ],
        "tag": "Standard",
        "image_url": "/images/products/ivory-serenity-bloom.webp",
        "images": [
            "/images/products/ivory-serenity-bloom.webp"
        ],
        "stock": 10,
        "itemCount": 20
    },
    {
        "id": "4",
        "name": "Heart Shape Rose Box",
        "slug": "heart-shape-rose-box",
        "description": "Romantic heart-shaped box filled with fresh red roses. A stunning declaration of love, crafted to make anniversaries and special moments truly unforgettable.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Girlfriend",
            "Wife"
        ],
        "celebrations": [
            "Anniversary",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/heart-shape-rose-box.webp",
        "images": [
            "/images/products/heart-shape-rose-box.webp"
        ],
        "stock": 10,
        "itemCount": 30
    },
    {
        "id": "5",
        "name": "Royal Crimson Symphony",
        "slug": "royal-crimson-symphony",
        "description": "A grand bouquet of red and blush roses with luxury fillers. This opulent arrangement is crafted for those who believe love deserves the grandest expression.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Wife",
            "Girlfriend"
        ],
        "celebrations": [
            "Anniversary"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/royal-crimson-symphony.webp",
        "images": [
            "/images/products/royal-crimson-symphony.webp"
        ],
        "stock": 10,
        "itemCount": 50
    },
    {
        "id": "6",
        "name": "Champagne Bloom Delight",
        "slug": "champagne-bloom-delight",
        "description": "Soft champagne roses in premium wrapping. A sophisticated and modern arrangement that celebrates femininity with understated luxury.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her"
        ],
        "celebrations": [
            "Women's Day"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/champagne-bloom-delight.webp",
        "images": [
            "/images/products/champagne-bloom-delight.webp"
        ],
        "imageScale": 1.25,
        "stock": 10,
        "itemCount": 18
    },
    {
        "id": "7",
        "name": "Emerald Luxe Arrangement",
        "slug": "emerald-luxe-arrangement",
        "description": "A refined green-toned luxury floral composition. Sophisticated and bold, this arrangement is designed for the modern gentleman who appreciates the finer things.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Him",
            "Husband"
        ],
        "celebrations": [
            "Corporate Events"
        ],
        "tag": "Standard",
        "image_url": "/images/products/emerald-luxe-arrangement.webp",
        "images": [
            "/images/products/emerald-luxe-arrangement.webp"
        ],
        "stock": 10,
        "itemCount": 12
    },
    {
        "id": "8",
        "name": "Prestige Floral Ensemble",
        "slug": "prestige-floral-ensemble",
        "description": "Sophisticated floral mix crafted for celebrations. A vibrant and joyful arrangement that brings the spirit of festivity to every occasion.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend"
        ],
        "celebrations": [
            "Holi",
            "Navratri",
            "Eid",
            "Eid Ul Fitr"
        ],
        "tag": "Standard",
        "image_url": "/images/products/prestige-floral-ensemble.webp",
        "images": [
            "/images/products/prestige-floral-ensemble.webp"
        ],
        "stock": 10,
        "itemCount": 20
    },
    {
        "id": "9",
        "name": "Custom Name Rose Box",
        "slug": "custom-name-rose-box",
        "description": "Personalized rose box engraved with a custom name. A deeply personal and romantic gift that transforms a beautiful bouquet into a lasting keepsake.",
        "collection": "Personalized",
        "collectionSlug": "personalized",
        "relationships": [
            "Girlfriend",
            "Wife"
        ],
        "celebrations": [
            "Anniversary"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/custom-name-rose-box.webp",
        "images": [
            "/images/products/custom-name-rose-box.webp"
        ],
        "stock": 10
    },
    {
        "id": "10",
        "name": "Photo Memory Gift Set",
        "slug": "photo-memory-gift-set",
        "description": "Floral gift combo paired with a custom photo frame. Celebrate your most cherished memories with a gift that combines the beauty of fresh flowers with a personalized keepsake.",
        "collection": "Personalized",
        "collectionSlug": "personalized",
        "relationships": [
            "Husband",
            "Wife"
        ],
        "celebrations": [
            "Anniversary"
        ],
        "tag": "Standard",
        "image_url": "/images/products/photo-memory-gift-set.webp",
        "images": [
            "/images/products/photo-memory-gift-set.webp"
        ],
        "stock": 10
    },
    {
        "id": "11",
        "name": "Personalized Mug & Roses",
        "slug": "personalized-mug-and-roses",
        "description": "Custom printed mug paired with fresh roses. A charming and thoughtful gift that combines everyday warmth with the beauty of fresh blooms.",
        "collection": "Personalized",
        "collectionSlug": "personalized",
        "relationships": [
            "Boyfriend",
            "Girlfriend"
        ],
        "celebrations": [
            "Birthday"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/personalized-mug-and-roses.webp",
        "images": [
            "/images/products/personalized-mug-and-roses.webp"
        ],
        "stock": 10,
        "itemCount": 8
    },
    {
        "id": "12",
        "name": "Engraved Wooden Keepsake",
        "slug": "engraved-wooden-keepsake",
        "description": "Elegant engraved wooden gift with floral accent. A timeless and sophisticated keepsake that honors the special bond between husband and wife.",
        "collection": "Personalized",
        "collectionSlug": "personalized",
        "relationships": [
            "Husband"
        ],
        "celebrations": [
            "Husband Appreciation Day"
        ],
        "tag": "Standard",
        "image_url": "/images/products/engraved-wooden-keepsake.webp",
        "images": [
            "/images/products/engraved-wooden-keepsake.webp"
        ],
        "stock": 10
    },
    {
        "id": "13",
        "name": "Golden Anniversary Bloom",
        "slug": "golden-anniversary-bloom",
        "description": "Elegant floral bouquet crafted for milestone anniversaries. A golden tribute to enduring love, featuring premium blooms arranged with timeless grace.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Wife"
        ],
        "celebrations": [
            "Anniversary"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/golden-anniversary-bloom.webp",
        "images": [
            "/images/products/golden-anniversary-bloom.webp"
        ],
        "stock": 10,
        "itemCount": 25
    },
    {
        "id": "14",
        "name": "Forever Together Bouquet",
        "slug": "forever-together-bouquet",
        "description": "Romantic floral arrangement celebrating eternal love. A beautifully curated bouquet that speaks the language of forever, perfect for couples celebrating their journey.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Couple"
        ],
        "celebrations": [
            "Anniversary"
        ],
        "tag": "Standard",
        "image_url": "/images/products/forever-together-bouquet.webp",
        "images": [
            "/images/products/forever-together-bouquet.webp"
        ],
        "stock": 10,
        "itemCount": 40
    },
    {
        "id": "15",
        "name": "Ruby Romance Collection",
        "slug": "ruby-romance-collection",
        "description": "Deep red roses designed for romantic occasions. A passionate and bold collection that captures the intensity of love, perfect for anniversaries and romantic gestures.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Girlfriend"
        ],
        "celebrations": [
            "Anniversary",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "Standard",
        "image_url": "/images/products/ruby-romance-collection.webp",
        "images": [
            "/images/products/ruby-romance-collection.webp"
        ],
        "stock": 10,
        "itemCount": 36
    },
    {
        "id": "16",
        "name": "Executive Floral Hamper",
        "slug": "executive-floral-hamper",
        "description": "Premium executive hamper for business gifting. A sophisticated and thoughtfully curated hamper that makes a powerful statement in professional relationships.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Him"
        ],
        "celebrations": [
            "Corporate Events",
            "Eid",
            "Eid Ul Fitr",
            "Navratri"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/executive-floral-hamper.webp",
        "images": [
            "/images/products/executive-floral-hamper.webp"
        ],
        "stock": 10
    },
    {
        "id": "17",
        "name": "Corporate Appreciation Box",
        "slug": "corporate-appreciation-box",
        "description": "Luxury thank-you gift for valued clients. An elegant and premium gift box that expresses gratitude and strengthens professional bonds with style.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Corporate"
        ],
        "celebrations": [
            "Festive Events",
            "Eid",
            "Eid Ul Fitr",
            "Navratri"
        ],
        "tag": "Standard",
        "image_url": "/images/products/corporate-appreciation-box.webp",
        "images": [
            "/images/products/corporate-appreciation-box.webp"
        ],
        "stock": 10
    },
    {
        "id": "18",
        "name": "Signature Business Bloom",
        "slug": "signature-business-bloom",
        "description": "Minimalist professional floral arrangement. Clean, refined, and impactful — a floral statement that speaks volumes in any professional setting.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Him"
        ],
        "celebrations": [
            "Office Celebrations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/signature-business-bloom.webp",
        "images": [
            "/images/products/signature-business-bloom.webp"
        ],
        "stock": 10
    },
    {
        "id": "19",
        "name": "Holi Color Splash Bouquet",
        "slug": "holi-color-splash-bouquet",
        "description": "Vibrant bouquet inspired by Holi colors. A joyful and exuberant arrangement bursting with color, celebrating the festival of love and friendship.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend"
        ],
        "celebrations": [
            "Holi"
        ],
        "tag": "Seasonal",
        "image_url": "/images/products/holi-color-splash-bouquet.webp",
        "images": [
            "/images/products/holi-color-splash-bouquet.webp"
        ],
        "stock": 10,
        "itemCount": 22
    },
    {
        "id": "20",
        "name": "Eid Mubarak Luxe Hamper",
        "slug": "eid-mubarak-luxe-hamper",
        "description": "Elegant festive hamper with premium floral touch. A beautifully curated Eid gift that combines luxury and warmth, perfect for family and corporate gifting.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Family",
            "Corporate"
        ],
        "celebrations": [
            "Eid",
            "Eid Ul Fitr"
        ],
        "tag": "Seasonal",
        "image_url": "/images/products/eid-mubarak-luxe-hamper.webp",
        "images": [
            "/images/products/eid-mubarak-luxe-hamper.webp"
        ],
        "stock": 10
    },
    {
        "id": "21",
        "name": "Divine Navratri Bloom Box",
        "slug": "divine-navratri-bloom-box",
        "description": "Festive floral arrangement inspired by Navratri. A divine and colorful bloom box that captures the spiritual energy and vibrant spirit of the festival.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Family"
        ],
        "celebrations": [
            "Navratri"
        ],
        "tag": "Seasonal",
        "image_url": "/images/products/divine-navratri-bloom-box.webp",
        "images": [
            "/images/products/divine-navratri-bloom-box.webp"
        ],
        "stock": 10,
        "itemCount": 16
    },
    {
        "id": "22",
        "name": "Gentleman's Luxury Gift Set",
        "slug": "gentlemans-luxury-gift-set",
        "description": "Premium curated gift box for modern gentlemen. A sophisticated and thoughtfully assembled gift set that celebrates the special men in your life with unmatched elegance.",
        "collection": "Personalized",
        "collectionSlug": "personalized",
        "relationships": [
            "Husband",
            "Boyfriend"
        ],
        "celebrations": [
            "Husband Appreciation Day"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/gentlemans-luxury-gift-set.webp",
        "images": [
            "/images/products/gentlemans-luxury-gift-set.webp"
        ],
        "stock": 10
    },
    {
        "id": "23",
        "name": "Mix Flowers",
        "slug": "mix-flowers",
        "description": "Beautiful mix flowers arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Eid",
            "Eid Ul Fitr",
            "Navratri",
            "Husband Appreciation Day"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/mix-flowers.webp",
        "images": [
            "/images/products/mix-flowers.webp"
        ],
        "stock": 10,
        "itemCount": 15
    },
    {
        "id": "24",
        "name": "Roses",
        "slug": "roses-new",
        "description": "Beautiful roses arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Eid",
            "Eid Ul Fitr",
            "Navratri",
            "Husband Appreciation Day"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/roses.webp",
        "images": [
            "/images/products/roses.webp"
        ],
        "stock": 10,
        "itemCount": 12
    },
    {
        "id": "25",
        "name": "Carnation",
        "slug": "carnation",
        "description": "Beautiful carnation arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/carnation.webp",
        "images": [
            "/images/products/carnation.webp"
        ],
        "stock": 10,
        "itemCount": 10
    },
    {
        "id": "26",
        "name": "Lily",
        "slug": "lily",
        "description": "Beautiful lily arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/lily.webp",
        "images": [
            "/images/products/lily.webp"
        ],
        "stock": 10,
        "itemCount": 5
    },
    {
        "id": "27",
        "name": "Daisy",
        "slug": "daisy",
        "description": "Beautiful daisy arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/daisy.webp",
        "images": [
            "/images/products/daisy.webp"
        ],
        "stock": 10,
        "itemCount": 20
    },
    {
        "id": "28",
        "name": "Orchids",
        "slug": "orchids",
        "description": "Beautiful orchids arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/orchids.webp",
        "images": [
            "/images/products/orchids.webp"
        ],
        "stock": 10,
        "itemCount": 10
    },
    {
        "id": "29",
        "name": "Gerbera",
        "slug": "gerbera",
        "description": "Beautiful gerbera arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/gerbera.webp",
        "images": [
            "/images/products/gerbera.webp"
        ],
        "stock": 10,
        "itemCount": 12
    },
    {
        "id": "30",
        "name": "Sunflower",
        "slug": "sunflower",
        "description": "Beautiful sunflower arrangement crafted with fresh blooms.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friend",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Eid",
            "Eid Ul Fitr",
            "Navratri",
            "Husband Appreciation Day",
            "Lakshmi Puja",
            "Lakkhi Puja"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/sunflower.webp",
        "images": [
            "/images/products/sunflower.webp"
        ],
        "stock": 10,
        "itemCount": 5
    },
    {
        "id": "31",
        "name": "Lucky Bamboo",
        "slug": "lucky-bamboo",
        "description": "A beautiful indoor Lucky Bamboo plant symbolizing good luck and prosperity. Perfect for gifting and home decor.",
        "collection": "Plants",
        "collectionSlug": "plants",
        "relationships": [
            "Friend",
            "Family",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "Best Seller",
        "image_url": "/images/products/lucky-bamboo-1.webp",
        "images": [
            "/images/products/lucky-bamboo-1.webp",
            "/images/products/lucky-bamboo-2.webp",
            "/images/products/lucky-bamboo-3.webp"
        ],
        "stock": 10,
        "itemCount": 3
    },
    {
        "id": "32",
        "name": "Jade Plant",
        "slug": "jade-plant",
        "description": "A stunning Jade Plant known for attracting wealth and financial success. Easy to care for and highly decorative.",
        "collection": "Plants",
        "collectionSlug": "plants",
        "relationships": [
            "Friend",
            "Family",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/jade-plant-1.webp",
        "images": [
            "/images/products/jade-plant-1.webp",
            "/images/products/jade-plant-2.webp",
            "/images/products/jade-plant-3.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "33",
        "name": "ZZ Plant",
        "slug": "zz-plant",
        "description": "The highly resilient ZZ plant with its glossy, dark green leaves. Perfect for modern spaces and requires very little maintenance.",
        "collection": "Plants",
        "collectionSlug": "plants",
        "relationships": [
            "Friend",
            "Family",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary"
        ],
        "tag": "Standard",
        "image_url": "/images/products/zz-plant-1.webp",
        "images": [
            "/images/products/zz-plant-1.webp",
            "/images/products/zz-plant-2.webp",
            "/images/products/zz-plant-3.webp",
            "/images/products/zz-plant-4.webp"
        ],
        "stock": 10,
        "itemCount": 1
    },
    {
        "id": "dec9-1",
        "name": "Blue and White Rose Bouquet",
        "slug": "blue-and-white-rose-bouquet",
        "description": "Handcrafted Blue and White Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/blue-and-white-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/blue-and-white-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-2",
        "name": "Cadbury Chocolate and Rose Heart Bouquet",
        "slug": "cadbury-chocolate-and-rose-heart-bouquet",
        "description": "Handcrafted Cadbury Chocolate and Rose Heart Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/cadbury-chocolate-and-rose-heart-bouquet.webp",
        "images": [
            "/images/products/dec9/cadbury-chocolate-and-rose-heart-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-3",
        "name": "Cadbury Chocolate Gift Bouquet",
        "slug": "cadbury-chocolate-gift-bouquet",
        "description": "Handcrafted Cadbury Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/cadbury-chocolate-gift-bouquet.webp",
        "images": [
            "/images/products/dec9/cadbury-chocolate-gift-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-4",
        "name": "Coral Gerbera Bouquet with Pink Ribbon",
        "slug": "coral-gerbera-bouquet-with-pink-ribbon",
        "description": "Handcrafted Coral Gerbera Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/coral-gerbera-bouquet-with-pink-ribbon.webp",
        "images": [
            "/images/products/dec9/coral-gerbera-bouquet-with-pink-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-5",
        "name": "Diagonal Ferrero Rocher Chocolate Bouquet",
        "slug": "diagonal-ferrero-rocher-chocolate-bouquet",
        "description": "Handcrafted Diagonal Ferrero Rocher Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/diagonal-ferrero-rocher-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec9/diagonal-ferrero-rocher-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-6",
        "name": "Elegant Pastel Rose and Lily Bouquet",
        "slug": "elegant-pastel-rose-and-lily-bouquet",
        "description": "Handcrafted Elegant Pastel Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-pastel-rose-and-lily-bouquet.webp",
        "images": [
            "/images/products/dec9/elegant-pastel-rose-and-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-7",
        "name": "Elegant Pastel-Wrapped Rose Bouquet",
        "slug": "elegant-pastel-wrapped-rose-bouquet",
        "description": "Handcrafted Elegant Pastel-Wrapped Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-pastel-wrapped-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/elegant-pastel-wrapped-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-8",
        "name": "Elegant Pink Lily and Rose Bouquet",
        "slug": "elegant-pink-lily-and-rose-bouquet",
        "description": "Handcrafted Elegant Pink Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-pink-lily-and-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/elegant-pink-lily-and-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-9",
        "name": "Elegant Pink Orchid and Rose Bouquet",
        "slug": "elegant-pink-orchid-and-rose-bouquet",
        "description": "Handcrafted Elegant Pink Orchid and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-pink-orchid-and-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/elegant-pink-orchid-and-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-10",
        "name": "Elegant Pink Rose Bouquet on Marble",
        "slug": "elegant-pink-rose-bouquet-on-marble",
        "description": "Handcrafted Elegant Pink Rose Bouquet on Marble arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-pink-rose-bouquet-on-marble.webp",
        "images": [
            "/images/products/dec9/elegant-pink-rose-bouquet-on-marble.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-11",
        "name": "Elegant Red Rose Bouquet in Soft Wrap",
        "slug": "elegant-red-rose-bouquet-in-soft-wrap",
        "description": "Handcrafted Elegant Red Rose Bouquet in Soft Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-red-rose-bouquet-in-soft-wrap.webp",
        "images": [
            "/images/products/dec9/elegant-red-rose-bouquet-in-soft-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-12",
        "name": "Elegant Red Rose Bouquet with Ivory Wrapping",
        "slug": "elegant-red-rose-bouquet-with-ivory-wrapping",
        "description": "Handcrafted Elegant Red Rose Bouquet with Ivory Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-red-rose-bouquet-with-ivory-wrapping.webp",
        "images": [
            "/images/products/dec9/elegant-red-rose-bouquet-with-ivory-wrapping.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-13",
        "name": "Elegant Red Rose Bouquet with Pink Ribbon",
        "slug": "elegant-red-rose-bouquet-with-pink-ribbon",
        "description": "Handcrafted Elegant Red Rose Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-red-rose-bouquet-with-pink-ribbon.webp",
        "images": [
            "/images/products/dec9/elegant-red-rose-bouquet-with-pink-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-14",
        "name": "Elegant Red Rose Bouquet with Satin Bow",
        "slug": "elegant-red-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Elegant Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-red-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec9/elegant-red-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-15",
        "name": "Elegant Roses and Chocolate Cake",
        "slug": "elegant-roses-and-chocolate-cake",
        "description": "A celebratory Elegant Roses and Chocolate Cake combining farm-fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/elegant-roses-and-chocolate-cake.webp",
        "images": [
            "/images/products/dec9/elegant-roses-and-chocolate-cake.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-16",
        "name": "Golden Chocolate Bouquet with Baby's Breath",
        "slug": "golden-chocolate-bouquet-with-babys-breath",
        "description": "Handcrafted Golden Chocolate Bouquet with Baby's Breath pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/golden-chocolate-bouquet-with-babys-breath.webp",
        "images": [
            "/images/products/dec9/golden-chocolate-bouquet-with-babys-breath.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-17",
        "name": "Golden Chocolate Bouquet with Pink Ruffles",
        "slug": "golden-chocolate-bouquet-with-pink-ruffles",
        "description": "Handcrafted Golden Chocolate Bouquet with Pink Ruffles pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/golden-chocolate-bouquet-with-pink-ruffles.webp",
        "images": [
            "/images/products/dec9/golden-chocolate-bouquet-with-pink-ruffles.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-18",
        "name": "Golden Chocolate Bouquet with Red Wrapping",
        "slug": "golden-chocolate-bouquet-with-red-wrapping",
        "description": "Handcrafted Golden Chocolate Bouquet with Red Wrapping pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/golden-chocolate-bouquet-with-red-wrapping.webp",
        "images": [
            "/images/products/dec9/golden-chocolate-bouquet-with-red-wrapping.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-19",
        "name": "Golden Chocolate Rose Bouquet",
        "slug": "golden-chocolate-rose-bouquet",
        "description": "Handcrafted Golden Chocolate Rose Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/golden-chocolate-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/golden-chocolate-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-20",
        "name": "Golden Roses in Aqua Wrapping",
        "slug": "golden-roses-in-aqua-wrapping",
        "description": "Handcrafted Golden Roses in Aqua Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/golden-roses-in-aqua-wrapping.webp",
        "images": [
            "/images/products/dec9/golden-roses-in-aqua-wrapping.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-21",
        "name": "Happy Birthday Sweet Bouquet",
        "slug": "happy-birthday-sweet-bouquet",
        "description": "Handcrafted Happy Birthday Sweet Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/happy-birthday-sweet-bouquet.webp",
        "images": [
            "/images/products/dec9/happy-birthday-sweet-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-22",
        "name": "Heart-Shaped Chocolate and Rose Gift Box",
        "slug": "heart-shaped-chocolate-and-rose-gift-box",
        "description": "Handcrafted Heart-Shaped Chocolate and Rose Gift Box pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box.webp",
        "images": [
            "/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box.webp",
            "/images/products/dec9/heart-shaped-chocolate-and-rose-gift-box-2.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-23",
        "name": "KitKat Chocolate Gift Cake with Red Bows",
        "slug": "kitkat-chocolate-gift-cake-with-red-bows",
        "description": "Handcrafted KitKat Chocolate Gift Cake with Red Bows pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/kitkat-chocolate-gift-cake-with-red-bows.webp",
        "images": [
            "/images/products/dec9/kitkat-chocolate-gift-cake-with-red-bows.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-24",
        "name": "Lavender Wrapped Yellow Flower Bouquet",
        "slug": "lavender-wrapped-yellow-flower-bouquet",
        "description": "Handcrafted Lavender Wrapped Yellow Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/lavender-wrapped-yellow-flower-bouquet.webp",
        "images": [
            "/images/products/dec9/lavender-wrapped-yellow-flower-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-25",
        "name": "Lush Pink Rose Bouquet with Satin Bow",
        "slug": "lush-pink-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Lush Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/lush-pink-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec9/lush-pink-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-26",
        "name": "Lush Red Rose Bouquet with Black and Gold Wrap",
        "slug": "lush-red-rose-bouquet-with-black-and-gold-wrap",
        "description": "Handcrafted Lush Red Rose Bouquet with Black and Gold Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/lush-red-rose-bouquet-with-black-and-gold-wrap.webp",
        "images": [
            "/images/products/dec9/lush-red-rose-bouquet-with-black-and-gold-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-27",
        "name": "Luxurious Gold Chocolate Bouquet",
        "slug": "luxurious-gold-chocolate-bouquet",
        "description": "Handcrafted Luxurious Gold Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/luxurious-gold-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec9/luxurious-gold-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-28",
        "name": "Pastel Blue Wrapped Flower Bouquet",
        "slug": "pastel-blue-wrapped-flower-bouquet",
        "description": "Handcrafted Pastel Blue Wrapped Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/pastel-blue-wrapped-flower-bouquet.webp",
        "images": [
            "/images/products/dec9/pastel-blue-wrapped-flower-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-29",
        "name": "Pastel Lavender Flower Bouquet",
        "slug": "pastel-lavender-flower-bouquet",
        "description": "Handcrafted Pastel Lavender Flower Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/pastel-lavender-flower-bouquet.webp",
        "images": [
            "/images/products/dec9/pastel-lavender-flower-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-30",
        "name": "Pastel Pink Rose Bouquet with Satin Bow",
        "slug": "pastel-pink-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Pastel Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/pastel-pink-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec9/pastel-pink-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-31",
        "name": "Pastel Wrapped Floral Bouquet",
        "slug": "pastel-wrapped-floral-bouquet",
        "description": "Handcrafted Pastel Wrapped Floral Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/pastel-wrapped-floral-bouquet.webp",
        "images": [
            "/images/products/dec9/pastel-wrapped-floral-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-32",
        "name": "Polka-Dot Lily Bouquet",
        "slug": "polka-dot-lily-bouquet",
        "description": "Handcrafted Polka-Dot Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/polka-dot-lily-bouquet.webp",
        "images": [
            "/images/products/dec9/polka-dot-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-33",
        "name": "Red and Pink Rose Bouquet on Cadbury Box",
        "slug": "red-and-pink-rose-bouquet-on-cadbury-box",
        "description": "Thoughtfully curated Red and Pink Rose Bouquet on Cadbury Box featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-and-pink-rose-bouquet-on-cadbury-box.webp",
        "images": [
            "/images/products/dec9/red-and-pink-rose-bouquet-on-cadbury-box.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-34",
        "name": "Red Carnation Bouquet with White Bow",
        "slug": "red-carnation-bouquet-with-white-bow",
        "description": "Handcrafted Red Carnation Bouquet with White Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-carnation-bouquet-with-white-bow.webp",
        "images": [
            "/images/products/dec9/red-carnation-bouquet-with-white-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-35",
        "name": "Red Gerbera Bouquet with Pink Ribbon",
        "slug": "red-gerbera-bouquet-with-pink-ribbon",
        "description": "Handcrafted Red Gerbera Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-gerbera-bouquet-with-pink-ribbon.webp",
        "images": [
            "/images/products/dec9/red-gerbera-bouquet-with-pink-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-36",
        "name": "Red Rose and Chocolate Bouquet",
        "slug": "red-rose-and-chocolate-bouquet",
        "description": "Handcrafted Red Rose and Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-and-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec9/red-rose-and-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-37",
        "name": "Red Rose and Dairy Milk Bouquet",
        "slug": "red-rose-and-dairy-milk-bouquet",
        "description": "Handcrafted Red Rose and Dairy Milk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-and-dairy-milk-bouquet.webp",
        "images": [
            "/images/products/dec9/red-rose-and-dairy-milk-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-38",
        "name": "Red Rose and Gold Chocolate Heart",
        "slug": "red-rose-and-gold-chocolate-heart",
        "description": "Handcrafted Red Rose and Gold Chocolate Heart pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-and-gold-chocolate-heart.webp",
        "images": [
            "/images/products/dec9/red-rose-and-gold-chocolate-heart.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-39",
        "name": "Red Rose Bouquet in Black Wrap",
        "slug": "red-rose-bouquet-in-black-wrap",
        "description": "Handcrafted Red Rose Bouquet in Black Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-bouquet-in-black-wrap.webp",
        "images": [
            "/images/products/dec9/red-rose-bouquet-in-black-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-40",
        "name": "Red Rose Bouquet with Cadbury Chocolates",
        "slug": "red-rose-bouquet-with-cadbury-chocolates",
        "description": "Handcrafted Red Rose Bouquet with Cadbury Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-bouquet-with-cadbury-chocolates.webp",
        "images": [
            "/images/products/dec9/red-rose-bouquet-with-cadbury-chocolates.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-41",
        "name": "Red Rose Dome with Black and Gold Wrap",
        "slug": "red-rose-dome-with-black-and-gold-wrap",
        "description": "Handcrafted Red Rose Dome with Black and Gold Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-rose-dome-with-black-and-gold-wrap.webp",
        "images": [
            "/images/products/dec9/red-rose-dome-with-black-and-gold-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-42",
        "name": "Red Roses and Cadbury Celebrations Gift Set",
        "slug": "red-roses-and-cadbury-celebrations-gift-set",
        "description": "Thoughtfully curated Red Roses and Cadbury Celebrations Gift Set featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-roses-and-cadbury-celebrations-gift-set.webp",
        "images": [
            "/images/products/dec9/red-roses-and-cadbury-celebrations-gift-set.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-43",
        "name": "Red Roses and Dark Chocolate Gift Bouquet",
        "slug": "red-roses-and-dark-chocolate-gift-bouquet",
        "description": "Handcrafted Red Roses and Dark Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/red-roses-and-dark-chocolate-gift-bouquet.webp",
        "images": [
            "/images/products/dec9/red-roses-and-dark-chocolate-gift-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-44",
        "name": "Romantic Pink Rose and Lily Bouquet",
        "slug": "romantic-pink-rose-and-lily-bouquet",
        "description": "Handcrafted Romantic Pink Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/romantic-pink-rose-and-lily-bouquet.webp",
        "images": [
            "/images/products/dec9/romantic-pink-rose-and-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-45",
        "name": "Romantic Red Rose Bouquet with Parisian Accents",
        "slug": "romantic-red-rose-bouquet-with-parisian-accents",
        "description": "Handcrafted Romantic Red Rose Bouquet with Parisian Accents arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/romantic-red-rose-bouquet-with-parisian-accents.webp",
        "images": [
            "/images/products/dec9/romantic-red-rose-bouquet-with-parisian-accents.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-46",
        "name": "Rose and Chocolate Bouquet with Gold Bow",
        "slug": "rose-and-chocolate-bouquet-with-gold-bow",
        "description": "Handcrafted Rose and Chocolate Bouquet with Gold Bow pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/rose-and-chocolate-bouquet-with-gold-bow.webp",
        "images": [
            "/images/products/dec9/rose-and-chocolate-bouquet-with-gold-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-47",
        "name": "Roses and Cadbury Celebrations Gift Set",
        "slug": "roses-and-cadbury-celebrations-gift-set",
        "description": "Thoughtfully curated Roses and Cadbury Celebrations Gift Set featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/roses-and-cadbury-celebrations-gift-set.webp",
        "images": [
            "/images/products/dec9/roses-and-cadbury-celebrations-gift-set.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-48",
        "name": "Roses, Chocolates, and Cherry Cake Gift Set",
        "slug": "roses-chocolates-and-cherry-cake-gift-set",
        "description": "A celebratory Roses, Chocolates, and Cherry Cake Gift Set combining farm-fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Kids"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/roses-chocolates-and-cherry-cake-gift-set.webp",
        "images": [
            "/images/products/dec9/roses-chocolates-and-cherry-cake-gift-set.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-49",
        "name": "Sunflower Bouquet in Glossy Black Wrap",
        "slug": "sunflower-bouquet-in-glossy-black-wrap",
        "description": "Handcrafted Sunflower Bouquet in Glossy Black Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/sunflower-bouquet-in-glossy-black-wrap.webp",
        "images": [
            "/images/products/dec9/sunflower-bouquet-in-glossy-black-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-50",
        "name": "Sunflower Bouquet with Beige Ribbon",
        "slug": "sunflower-bouquet-with-beige-ribbon",
        "description": "Handcrafted Sunflower Bouquet with Beige Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/sunflower-bouquet-with-beige-ribbon.webp",
        "images": [
            "/images/products/dec9/sunflower-bouquet-with-beige-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-51",
        "name": "Sunflower Bouquet with Golden Ribbon",
        "slug": "sunflower-bouquet-with-golden-ribbon",
        "description": "Handcrafted Sunflower Bouquet with Golden Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/sunflower-bouquet-with-golden-ribbon.webp",
        "images": [
            "/images/products/dec9/sunflower-bouquet-with-golden-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-52",
        "name": "Sunflower Bouquet with Lace Bow",
        "slug": "sunflower-bouquet-with-lace-bow",
        "description": "Handcrafted Sunflower Bouquet with Lace Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/sunflower-bouquet-with-lace-bow.webp",
        "images": [
            "/images/products/dec9/sunflower-bouquet-with-lace-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-53",
        "name": "Sunflower Bouquet with Olive Ribbon",
        "slug": "sunflower-bouquet-with-olive-ribbon",
        "description": "Handcrafted Sunflower Bouquet with Olive Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/sunflower-bouquet-with-olive-ribbon.webp",
        "images": [
            "/images/products/dec9/sunflower-bouquet-with-olive-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-54",
        "name": "Teal Wrapped Lily and Rose Bouquet",
        "slug": "teal-wrapped-lily-and-rose-bouquet",
        "description": "Handcrafted Teal Wrapped Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/teal-wrapped-lily-and-rose-bouquet.webp",
        "images": [
            "/images/products/dec9/teal-wrapped-lily-and-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-55",
        "name": "Vibrant Mixed Rose Bouquet with Pink Ribbon",
        "slug": "vibrant-mixed-rose-bouquet-with-pink-ribbon",
        "description": "Handcrafted Vibrant Mixed Rose Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vibrant-mixed-rose-bouquet-with-pink-ribbon.webp",
        "images": [
            "/images/products/dec9/vibrant-mixed-rose-bouquet-with-pink-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-56",
        "name": "Vibrant Orchid Bouquet in Blue Wrap",
        "slug": "vibrant-orchid-bouquet-in-blue-wrap",
        "description": "Handcrafted Vibrant Orchid Bouquet in Blue Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vibrant-orchid-bouquet-in-blue-wrap.webp",
        "images": [
            "/images/products/dec9/vibrant-orchid-bouquet-in-blue-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-57",
        "name": "Vibrant Pink Lily Bouquet",
        "slug": "vibrant-pink-lily-bouquet",
        "description": "Handcrafted Vibrant Pink Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vibrant-pink-lily-bouquet.webp",
        "images": [
            "/images/products/dec9/vibrant-pink-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-58",
        "name": "Vibrant Pink Orchid Bouquet with Lace Bow",
        "slug": "vibrant-pink-orchid-bouquet-with-lace-bow",
        "description": "Handcrafted Vibrant Pink Orchid Bouquet with Lace Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vibrant-pink-orchid-bouquet-with-lace-bow.webp",
        "images": [
            "/images/products/dec9/vibrant-pink-orchid-bouquet-with-lace-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-59",
        "name": "Vivid Red Rose Bouquet with Satin Bow",
        "slug": "vivid-red-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Vivid Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vivid-red-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec9/vivid-red-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-60",
        "name": "Vivid Yellow Rose Bouquet in Blue Wrapping",
        "slug": "vivid-yellow-rose-bouquet-in-blue-wrapping",
        "description": "Handcrafted Vivid Yellow Rose Bouquet in Blue Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/vivid-yellow-rose-bouquet-in-blue-wrapping.webp",
        "images": [
            "/images/products/dec9/vivid-yellow-rose-bouquet-in-blue-wrapping.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-61",
        "name": "White Lily Bouquet in Pink Wrap",
        "slug": "white-lily-bouquet-in-pink-wrap",
        "description": "Handcrafted White Lily Bouquet in Pink Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/white-lily-bouquet-in-pink-wrap.webp",
        "images": [
            "/images/products/dec9/white-lily-bouquet-in-pink-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-62",
        "name": "Yellow Rose Bouquet with Bournville Chocolates",
        "slug": "yellow-rose-bouquet-with-bournville-chocolates",
        "description": "Handcrafted Yellow Rose Bouquet with Bournville Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/yellow-rose-bouquet-with-bournville-chocolates.webp",
        "images": [
            "/images/products/dec9/yellow-rose-bouquet-with-bournville-chocolates.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-63",
        "name": "Yellow Rose Bouquet with Chocolate Bars",
        "slug": "yellow-rose-bouquet-with-chocolate-bars",
        "description": "Handcrafted Yellow Rose Bouquet with Chocolate Bars pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/yellow-rose-bouquet-with-chocolate-bars.webp",
        "images": [
            "/images/products/dec9/yellow-rose-bouquet-with-chocolate-bars.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec9-64",
        "name": "Yellow Roses with Red Envelope and Cadbury Gift Box",
        "slug": "yellow-roses-with-red-envelope-and-cadbury-gift-box",
        "description": "Thoughtfully curated Yellow Roses with Red Envelope and Cadbury Gift Box featuring handpicked fresh roses and a classic Cadbury Celebrations assortment in signature New Eco Roses packaging.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec9/yellow-roses-with-red-envelope-and-cadbury-gift-box.webp",
        "images": [
            "/images/products/dec9/yellow-roses-with-red-envelope-and-cadbury-gift-box.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-1",
        "name": "Abundant Red Rose Bouquet with Satin Bow",
        "slug": "abundant-red-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Abundant Red Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/abundant-red-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/abundant-red-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-2",
        "name": "Bamboo, Chocolates, and Roses Display",
        "slug": "bamboo-chocolates-and-roses-display",
        "description": "Thoughtfully curated Bamboo, Chocolates, and Roses Display bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/bamboo-chocolates-and-roses-display.webp",
        "images": [
            "/images/products/dec13/bamboo-chocolates-and-roses-display.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-3",
        "name": "Black Box Bouquet of Roses and Lilies",
        "slug": "black-box-bouquet-of-roses-and-lilies",
        "description": "Handcrafted Black Box Bouquet of Roses and Lilies arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/black-box-bouquet-of-roses-and-lilies.webp",
        "images": [
            "/images/products/dec13/black-box-bouquet-of-roses-and-lilies.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-4",
        "name": "Blue Orchids and Ivory Rose Bouquet",
        "slug": "blue-orchids-and-ivory-rose-bouquet",
        "description": "Handcrafted Blue Orchids and Ivory Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/blue-orchids-and-ivory-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/blue-orchids-and-ivory-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-5",
        "name": "Cadbury Celebrations Cake and Bamboo Display",
        "slug": "cadbury-celebrations-cake-and-bamboo-display",
        "description": "A celebratory Cadbury Celebrations Cake and Bamboo Display combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/cadbury-celebrations-cake-and-bamboo-display.webp",
        "images": [
            "/images/products/dec13/cadbury-celebrations-cake-and-bamboo-display.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-6",
        "name": "Cadbury Dairy Milk Birthday Bouquet",
        "slug": "cadbury-dairy-milk-birthday-bouquet",
        "description": "Handcrafted Cadbury Dairy Milk Birthday Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/cadbury-dairy-milk-birthday-bouquet.webp",
        "images": [
            "/images/products/dec13/cadbury-dairy-milk-birthday-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-7",
        "name": "Cadbury Dairy Milk Chocolate Bouquet",
        "slug": "cadbury-dairy-milk-chocolate-bouquet",
        "description": "Handcrafted Cadbury Dairy Milk Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/cadbury-dairy-milk-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec13/cadbury-dairy-milk-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-8",
        "name": "Cadbury Dairy Milk Chocolate Cake with Ribbon Bows",
        "slug": "cadbury-dairy-milk-chocolate-cake-with-ribbon-bows",
        "description": "A celebratory Cadbury Dairy Milk Chocolate Cake with Ribbon Bows combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/cadbury-dairy-milk-chocolate-cake-with-ribbon-bows.webp",
        "images": [
            "/images/products/dec13/cadbury-dairy-milk-chocolate-cake-with-ribbon-bows.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-9",
        "name": "Candy Rose Chocolate Bouquet",
        "slug": "candy-rose-chocolate-bouquet",
        "description": "Handcrafted Candy Rose Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/candy-rose-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec13/candy-rose-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-10",
        "name": "Celebration Cake and Potted Pothos",
        "slug": "celebration-cake-and-potted-pothos",
        "description": "A celebratory Celebration Cake and Potted Pothos combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/celebration-cake-and-potted-pothos.webp",
        "images": [
            "/images/products/dec13/celebration-cake-and-potted-pothos.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-11",
        "name": "Celebration Chocolates with Jade Plant",
        "slug": "celebration-chocolates-with-jade-plant",
        "description": "Thoughtfully curated Celebration Chocolates with Jade Plant bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/celebration-chocolates-with-jade-plant.webp",
        "images": [
            "/images/products/dec13/celebration-chocolates-with-jade-plant.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-12",
        "name": "Chocolate Cake and Red Rose Bouquet",
        "slug": "chocolate-cake-and-red-rose-bouquet",
        "description": "A celebratory Chocolate Cake and Red Rose Bouquet combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/chocolate-cake-and-red-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/chocolate-cake-and-red-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-13",
        "name": "Colorful Lily Bouquet with Pink Ribbon",
        "slug": "colorful-lily-bouquet-with-pink-ribbon",
        "description": "Handcrafted Colorful Lily Bouquet with Pink Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/colorful-lily-bouquet-with-pink-ribbon.webp",
        "images": [
            "/images/products/dec13/colorful-lily-bouquet-with-pink-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-14",
        "name": "Colorful Rose Bouquet with Red Ribbon",
        "slug": "colorful-rose-bouquet-with-red-ribbon",
        "description": "Handcrafted Colorful Rose Bouquet with Red Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/colorful-rose-bouquet-with-red-ribbon.webp",
        "images": [
            "/images/products/dec13/colorful-rose-bouquet-with-red-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-15",
        "name": "Coral Carnation Bouquet with Satin Bow",
        "slug": "coral-carnation-bouquet-with-satin-bow",
        "description": "Handcrafted Coral Carnation Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/coral-carnation-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/coral-carnation-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-16",
        "name": "Coral Roses with Satin Bow",
        "slug": "coral-roses-with-satin-bow",
        "description": "Handcrafted Coral Roses with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/coral-roses-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/coral-roses-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-17",
        "name": "Elegant Lily Bouquet in Clear Gift Tote",
        "slug": "elegant-lily-bouquet-in-clear-gift-tote",
        "description": "Handcrafted Elegant Lily Bouquet in Clear Gift Tote arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-lily-bouquet-in-clear-gift-tote.webp",
        "images": [
            "/images/products/dec13/elegant-lily-bouquet-in-clear-gift-tote.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-18",
        "name": "Elegant Lily and Carnation Bouquet",
        "slug": "elegant-lily-and-carnation-bouquet",
        "description": "Handcrafted Elegant Lily and Carnation Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-lily-and-carnation-bouquet.webp",
        "images": [
            "/images/products/dec13/elegant-lily-and-carnation-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-19",
        "name": "Elegant Pink Rose Bouquet with Satin Bow",
        "slug": "elegant-pink-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Elegant Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-pink-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/elegant-pink-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-20",
        "name": "Elegant Red Rose Bouquet with Ribbon Bow",
        "slug": "elegant-red-rose-bouquet-with-ribbon-bow",
        "description": "Handcrafted Elegant Red Rose Bouquet with Ribbon Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-red-rose-bouquet-with-ribbon-bow.webp",
        "images": [
            "/images/products/dec13/elegant-red-rose-bouquet-with-ribbon-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-21",
        "name": "Elegant White Lily Bouquet with Green Ribbon",
        "slug": "elegant-white-lily-bouquet-with-green-ribbon",
        "description": "Handcrafted Elegant White Lily Bouquet with Green Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-white-lily-bouquet-with-green-ribbon.webp",
        "images": [
            "/images/products/dec13/elegant-white-lily-bouquet-with-green-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-22",
        "name": "Elegant White Lily and Rose Bouquet",
        "slug": "elegant-white-lily-and-rose-bouquet",
        "description": "Handcrafted Elegant White Lily and Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/elegant-white-lily-and-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/elegant-white-lily-and-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-23",
        "name": "Ferrero Rocher with Variegated Houseplant",
        "slug": "ferrero-rocher-with-variegated-houseplant",
        "description": "Thoughtfully curated Ferrero Rocher with Variegated Houseplant bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/ferrero-rocher-with-variegated-houseplant.webp",
        "images": [
            "/images/products/dec13/ferrero-rocher-with-variegated-houseplant.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-24",
        "name": "Festive Plant and Cadbury Chocolate Display",
        "slug": "festive-plant-and-cadbury-chocolate-display",
        "description": "Thoughtfully curated Festive Plant and Cadbury Chocolate Display bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/festive-plant-and-cadbury-chocolate-display.webp",
        "images": [
            "/images/products/dec13/festive-plant-and-cadbury-chocolate-display.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-25",
        "name": "Frosted Gift Bag with Red Roses",
        "slug": "frosted-gift-bag-with-red-roses",
        "description": "Handcrafted Frosted Gift Bag with Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/frosted-gift-bag-with-red-roses.webp",
        "images": [
            "/images/products/dec13/frosted-gift-bag-with-red-roses.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-26",
        "name": "Golden Yellow Rose Scalloped Bouquet",
        "slug": "golden-yellow-rose-scalloped-bouquet",
        "description": "Handcrafted Golden Yellow Rose Scalloped Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/golden-yellow-rose-scalloped-bouquet.webp",
        "images": [
            "/images/products/dec13/golden-yellow-rose-scalloped-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-27",
        "name": "Heart-Shaped Red Rose Arrangement",
        "slug": "heart-shaped-red-rose-arrangement",
        "description": "Handcrafted Heart-Shaped Red Rose Arrangement arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/heart-shaped-red-rose-arrangement.webp",
        "images": [
            "/images/products/dec13/heart-shaped-red-rose-arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-28",
        "name": "Hot Pink Roses with Best Mom Card",
        "slug": "hot-pink-roses-with-best-mom-card",
        "description": "Handcrafted Hot Pink Roses with Best Mom Card arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Family"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/hot-pink-roses-with-best-mom-card.webp",
        "images": [
            "/images/products/dec13/hot-pink-roses-with-best-mom-card.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-29",
        "name": "Ivory Rose Bouquet and Cadbury Gift Box",
        "slug": "ivory-rose-bouquet-and-cadbury-gift-box",
        "description": "Thoughtfully curated Ivory Rose Bouquet and Cadbury Gift Box bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/ivory-rose-bouquet-and-cadbury-gift-box.webp",
        "images": [
            "/images/products/dec13/ivory-rose-bouquet-and-cadbury-gift-box.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-30",
        "name": "Jeweled Crown Red Rose Bouquet",
        "slug": "jeweled-crown-red-rose-bouquet",
        "description": "Handcrafted Jeweled Crown Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/jeweled-crown-red-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/jeweled-crown-red-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-31",
        "name": "Lucky Bamboo in a Chocolate Wrapper Pot",
        "slug": "lucky-bamboo-in-a-chocolate-wrapper-pot",
        "description": "Handcrafted Lucky Bamboo in a Chocolate Wrapper Pot pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/lucky-bamboo-in-a-chocolate-wrapper-pot.webp",
        "images": [
            "/images/products/dec13/lucky-bamboo-in-a-chocolate-wrapper-pot.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-32",
        "name": "Luxurious Red Rose and Lily Bouquet",
        "slug": "luxurious-red-rose-and-lily-bouquet",
        "description": "Handcrafted Luxurious Red Rose and Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/luxurious-red-rose-and-lily-bouquet.webp",
        "images": [
            "/images/products/dec13/luxurious-red-rose-and-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-33",
        "name": "Massive Spherical Bouquet of Red Roses",
        "slug": "massive-spherical-bouquet-of-red-roses",
        "description": "Handcrafted Massive Spherical Bouquet of Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/massive-spherical-bouquet-of-red-roses.webp",
        "images": [
            "/images/products/dec13/massive-spherical-bouquet-of-red-roses.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-34",
        "name": "Pastel Floral Envelope Box Arrangement",
        "slug": "pastel-floral-envelope-box-arrangement",
        "description": "Handcrafted Pastel Floral Envelope Box Arrangement arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pastel-floral-envelope-box-arrangement.webp",
        "images": [
            "/images/products/dec13/pastel-floral-envelope-box-arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-35",
        "name": "Pastel Pink and White Carnation Bouquet",
        "slug": "pastel-pink-and-white-carnation-bouquet",
        "description": "Handcrafted Pastel Pink and White Carnation Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pastel-pink-and-white-carnation-bouquet.webp",
        "images": [
            "/images/products/dec13/pastel-pink-and-white-carnation-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-36",
        "name": "Pink Bouquet in a Black Box",
        "slug": "pink-bouquet-in-a-black-box",
        "description": "Handcrafted Pink Bouquet in a Black Box arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-bouquet-in-a-black-box.webp",
        "images": [
            "/images/products/dec13/pink-bouquet-in-a-black-box.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-37",
        "name": "Pink Carnation Bouquet with Satin Bow",
        "slug": "pink-carnation-bouquet-with-satin-bow",
        "description": "Handcrafted Pink Carnation Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-carnation-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/pink-carnation-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-38",
        "name": "Pink Gerbera Bouquet in Gold-Speckled Wrap",
        "slug": "pink-gerbera-bouquet-in-gold-speckled-wrap",
        "description": "Handcrafted Pink Gerbera Bouquet in Gold-Speckled Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-gerbera-bouquet-in-gold-speckled-wrap.webp",
        "images": [
            "/images/products/dec13/pink-gerbera-bouquet-in-gold-speckled-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-39",
        "name": "Pink Gerbera Bouquet with Satin Bow",
        "slug": "pink-gerbera-bouquet-with-satin-bow",
        "description": "Handcrafted Pink Gerbera Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-gerbera-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/pink-gerbera-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-40",
        "name": "Pink Lilies in Ivory Wrap",
        "slug": "pink-lilies-in-ivory-wrap",
        "description": "Handcrafted Pink Lilies in Ivory Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-lilies-in-ivory-wrap.webp",
        "images": [
            "/images/products/dec13/pink-lilies-in-ivory-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-41",
        "name": "Pink Rose Bouquet on Pastel Blue Pedestal",
        "slug": "pink-rose-bouquet-on-pastel-blue-pedestal",
        "description": "Handcrafted Pink Rose Bouquet on Pastel Blue Pedestal arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-rose-bouquet-on-pastel-blue-pedestal.webp",
        "images": [
            "/images/products/dec13/pink-rose-bouquet-on-pastel-blue-pedestal.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-42",
        "name": "Pink Rose Bouquet with Satin Bow",
        "slug": "pink-rose-bouquet-with-satin-bow",
        "description": "Handcrafted Pink Rose Bouquet with Satin Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-rose-bouquet-with-satin-bow.webp",
        "images": [
            "/images/products/dec13/pink-rose-bouquet-with-satin-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-43",
        "name": "Pink Rose Chocolate Gift Bouquet",
        "slug": "pink-rose-chocolate-gift-bouquet",
        "description": "Handcrafted Pink Rose Chocolate Gift Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-rose-chocolate-gift-bouquet.webp",
        "images": [
            "/images/products/dec13/pink-rose-chocolate-gift-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-44",
        "name": "Pink and Cream Roses in a Clear Gift Bag",
        "slug": "pink-and-cream-roses-in-a-clear-gift-bag",
        "description": "Handcrafted Pink and Cream Roses in a Clear Gift Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-and-cream-roses-in-a-clear-gift-bag.webp",
        "images": [
            "/images/products/dec13/pink-and-cream-roses-in-a-clear-gift-bag.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-45",
        "name": "Pink and Green Chinese Evergreen",
        "slug": "pink-and-green-chinese-evergreen",
        "description": "Lush, hand-selected Pink and Green Chinese Evergreen styled for effortless gifting and lasting greenery — ideal for homes, desks, and thoughtful celebrations.",
        "collection": "Plants",
        "collectionSlug": "plants",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/pink-and-green-chinese-evergreen.webp",
        "images": [
            "/images/products/dec13/pink-and-green-chinese-evergreen.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-46",
        "name": "Polka-Dot Wrapped Red Rose Bouquet",
        "slug": "polka-dot-wrapped-red-rose-bouquet",
        "description": "Handcrafted Polka-Dot Wrapped Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/polka-dot-wrapped-red-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/polka-dot-wrapped-red-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-47",
        "name": "Purple Chocolate Rose Cake with Red Ribbon",
        "slug": "purple-chocolate-rose-cake-with-red-ribbon",
        "description": "A celebratory Purple Chocolate Rose Cake with Red Ribbon combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/purple-chocolate-rose-cake-with-red-ribbon.webp",
        "images": [
            "/images/products/dec13/purple-chocolate-rose-cake-with-red-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-48",
        "name": "Red Rose Bouquet in Scalloped Wrap",
        "slug": "red-rose-bouquet-in-scalloped-wrap",
        "description": "Handcrafted Red Rose Bouquet in Scalloped Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-bouquet-in-scalloped-wrap.webp",
        "images": [
            "/images/products/dec13/red-rose-bouquet-in-scalloped-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-49",
        "name": "Red Rose Bouquet with Purple Chocolates",
        "slug": "red-rose-bouquet-with-purple-chocolates",
        "description": "Handcrafted Red Rose Bouquet with Purple Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-bouquet-with-purple-chocolates.webp",
        "images": [
            "/images/products/dec13/red-rose-bouquet-with-purple-chocolates.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-50",
        "name": "Red Rose Bouquet with Ribbon Bow",
        "slug": "red-rose-bouquet-with-ribbon-bow",
        "description": "Handcrafted Red Rose Bouquet with Ribbon Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-bouquet-with-ribbon-bow.webp",
        "images": [
            "/images/products/dec13/red-rose-bouquet-with-ribbon-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-51",
        "name": "Red Rose, KitKat & Dairy Milk Bouquet",
        "slug": "red-rose-kitkat-and-dairy-milk-bouquet",
        "description": "Handcrafted Red Rose, KitKat & Dairy Milk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-kitkat-and-dairy-milk-bouquet.webp",
        "images": [
            "/images/products/dec13/red-rose-kitkat-and-dairy-milk-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-52",
        "name": "Red Rose and Golden Chocolate Bouquet",
        "slug": "red-rose-and-golden-chocolate-bouquet",
        "description": "Handcrafted Red Rose and Golden Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-and-golden-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec13/red-rose-and-golden-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-53",
        "name": "Red Rose and Golden Chocolate Heart",
        "slug": "red-rose-and-golden-chocolate-heart",
        "description": "Handcrafted Red Rose and Golden Chocolate Heart pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-rose-and-golden-chocolate-heart.webp",
        "images": [
            "/images/products/dec13/red-rose-and-golden-chocolate-heart.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-54",
        "name": "Red Roses and Cadbury Silk Bouquet",
        "slug": "red-roses-and-cadbury-silk-bouquet",
        "description": "Handcrafted Red Roses and Cadbury Silk Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-and-cadbury-silk-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-and-cadbury-silk-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-55",
        "name": "Red Roses and Pink Lilies Bouquet",
        "slug": "red-roses-and-pink-lilies-bouquet",
        "description": "Handcrafted Red Roses and Pink Lilies Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-and-pink-lilies-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-and-pink-lilies-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-56",
        "name": "Red Roses and Pink Lily Bouquet",
        "slug": "red-roses-and-pink-lily-bouquet",
        "description": "Handcrafted Red Roses and Pink Lily Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-and-pink-lily-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-and-pink-lily-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-57",
        "name": "Red Roses and Purple Chocolate Bouquet",
        "slug": "red-roses-and-purple-chocolate-bouquet",
        "description": "Handcrafted Red Roses and Purple Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-and-purple-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-and-purple-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-58",
        "name": "Red Roses and White Lilies Bouquet",
        "slug": "red-roses-and-white-lilies-bouquet",
        "description": "Handcrafted Red Roses and White Lilies Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-and-white-lilies-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-and-white-lilies-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-59",
        "name": "Red Roses in a Black Star-Wrapped Bouquet",
        "slug": "red-roses-in-a-black-star-wrapped-bouquet",
        "description": "Handcrafted Red Roses in a Black Star-Wrapped Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/red-roses-in-a-black-star-wrapped-bouquet.webp",
        "images": [
            "/images/products/dec13/red-roses-in-a-black-star-wrapped-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-60",
        "name": "Romantic Red Rose Anniversary Bouquet",
        "slug": "romantic-red-rose-anniversary-bouquet",
        "description": "Handcrafted Romantic Red Rose Anniversary Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-red-rose-anniversary-bouquet.webp",
        "images": [
            "/images/products/dec13/romantic-red-rose-anniversary-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-61",
        "name": "Romantic Red Roses and Golden Chocolates",
        "slug": "romantic-red-roses-and-golden-chocolates",
        "description": "Handcrafted Romantic Red Roses and Golden Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-red-roses-and-golden-chocolates.webp",
        "images": [
            "/images/products/dec13/romantic-red-roses-and-golden-chocolates.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-62",
        "name": "Romantic Rose, Cherry Cake Gift Set",
        "slug": "romantic-rose-cherry-cake-gift-set",
        "description": "A celebratory Romantic Rose, Cherry Cake Gift Set combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-rose-cherry-cake-gift-set.webp",
        "images": [
            "/images/products/dec13/romantic-rose-cherry-cake-gift-set.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-63",
        "name": "Romantic Roses and Black Forest Cake",
        "slug": "romantic-roses-and-black-forest-cake",
        "description": "A celebratory Romantic Roses and Black Forest Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-roses-and-black-forest-cake.webp",
        "images": [
            "/images/products/dec13/romantic-roses-and-black-forest-cake.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-64",
        "name": "Romantic Roses and Chocolate Cake",
        "slug": "romantic-roses-and-chocolate-cake",
        "description": "A celebratory Romantic Roses and Chocolate Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-roses-and-chocolate-cake.webp",
        "images": [
            "/images/products/dec13/romantic-roses-and-chocolate-cake.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-65",
        "name": "Romantic Roses and Ferrero Rocher Display",
        "slug": "romantic-roses-and-ferrero-rocher-display",
        "description": "Handcrafted Romantic Roses and Ferrero Rocher Display pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-roses-and-ferrero-rocher-display.webp",
        "images": [
            "/images/products/dec13/romantic-roses-and-ferrero-rocher-display.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-66",
        "name": "Romantic Roses and Golden Chocolates",
        "slug": "romantic-roses-and-golden-chocolates",
        "description": "Handcrafted Romantic Roses and Golden Chocolates pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Anniversary",
            "Birthday",
            "Valentine's Day",
            "Wedding"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/romantic-roses-and-golden-chocolates.webp",
        "images": [
            "/images/products/dec13/romantic-roses-and-golden-chocolates.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-67",
        "name": "Roses and Extra Chocolate Gift Bundle",
        "slug": "roses-and-extra-chocolate-gift-bundle",
        "description": "Thoughtfully curated Roses and Extra Chocolate Gift Bundle bringing together handpicked blooms, gourmet treats, and keepsakes in signature New Eco Roses presentation.",
        "collection": "Hamper",
        "collectionSlug": "hamper",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/roses-and-extra-chocolate-gift-bundle.webp",
        "images": [
            "/images/products/dec13/roses-and-extra-chocolate-gift-bundle.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-68",
        "name": "Royal Red Rose Bouquet with Tiara",
        "slug": "royal-red-rose-bouquet-with-tiara",
        "description": "Handcrafted Royal Red Rose Bouquet with Tiara arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Girlfriend",
            "Boyfriend",
            "Wife",
            "Husband"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/royal-red-rose-bouquet-with-tiara.webp",
        "images": [
            "/images/products/dec13/royal-red-rose-bouquet-with-tiara.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-69",
        "name": "Six Yellow Roses in Elegant Wrapping",
        "slug": "six-yellow-roses-in-elegant-wrapping",
        "description": "Handcrafted Six Yellow Roses in Elegant Wrapping arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/six-yellow-roses-in-elegant-wrapping.webp",
        "images": [
            "/images/products/dec13/six-yellow-roses-in-elegant-wrapping.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-70",
        "name": "Sunflower Bouquet with Marbled Wrap",
        "slug": "sunflower-bouquet-with-marbled-wrap",
        "description": "Handcrafted Sunflower Bouquet with Marbled Wrap arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/sunflower-bouquet-with-marbled-wrap.webp",
        "images": [
            "/images/products/dec13/sunflower-bouquet-with-marbled-wrap.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-71",
        "name": "Sunlit Yellow Rose Bouquet",
        "slug": "sunlit-yellow-rose-bouquet",
        "description": "Handcrafted Sunlit Yellow Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/sunlit-yellow-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/sunlit-yellow-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-72",
        "name": "Sunny Sunflower Bouquet with Twine Bow",
        "slug": "sunny-sunflower-bouquet-with-twine-bow",
        "description": "Handcrafted Sunny Sunflower Bouquet with Twine Bow arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/sunny-sunflower-bouquet-with-twine-bow.webp",
        "images": [
            "/images/products/dec13/sunny-sunflower-bouquet-with-twine-bow.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-73",
        "name": "Sweeter Than Chocolate Bouquet",
        "slug": "sweeter-than-chocolate-bouquet",
        "description": "Handcrafted Sweeter Than Chocolate Bouquet pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/sweeter-than-chocolate-bouquet.webp",
        "images": [
            "/images/products/dec13/sweeter-than-chocolate-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-74",
        "name": "Transparent Acrylic Rose Bouquet Bag",
        "slug": "transparent-acrylic-rose-bouquet-bag",
        "description": "Handcrafted Transparent Acrylic Rose Bouquet Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/transparent-acrylic-rose-bouquet-bag.webp",
        "images": [
            "/images/products/dec13/transparent-acrylic-rose-bouquet-bag.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-75",
        "name": "Transparent Tote with Red Roses",
        "slug": "transparent-tote-with-red-roses",
        "description": "Handcrafted Transparent Tote with Red Roses arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/transparent-tote-with-red-roses.webp",
        "images": [
            "/images/products/dec13/transparent-tote-with-red-roses.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-76",
        "name": "Vibrant Hundred-Rose Rainbow Bouquet",
        "slug": "vibrant-hundred-rose-rainbow-bouquet",
        "description": "Handcrafted Vibrant Hundred-Rose Rainbow Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/vibrant-hundred-rose-rainbow-bouquet.webp",
        "images": [
            "/images/products/dec13/vibrant-hundred-rose-rainbow-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-77",
        "name": "Vibrant Pink Orchid Bouquet",
        "slug": "vibrant-pink-orchid-bouquet",
        "description": "Handcrafted Vibrant Pink Orchid Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/vibrant-pink-orchid-bouquet.webp",
        "images": [
            "/images/products/dec13/vibrant-pink-orchid-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-78",
        "name": "Vibrant Red Rose Bouquet with Ribbon",
        "slug": "vibrant-red-rose-bouquet-with-ribbon",
        "description": "Handcrafted Vibrant Red Rose Bouquet with Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/vibrant-red-rose-bouquet-with-ribbon.webp",
        "images": [
            "/images/products/dec13/vibrant-red-rose-bouquet-with-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-79",
        "name": "Vivid Red Rose Bouquet with Ribbon",
        "slug": "vivid-red-rose-bouquet-with-ribbon",
        "description": "Handcrafted Vivid Red Rose Bouquet with Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/vivid-red-rose-bouquet-with-ribbon.webp",
        "images": [
            "/images/products/dec13/vivid-red-rose-bouquet-with-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-80",
        "name": "Yellow Rose Bouquet with Ferrero Rocher",
        "slug": "yellow-rose-bouquet-with-ferrero-rocher",
        "description": "Handcrafted Yellow Rose Bouquet with Ferrero Rocher pairing indulgent chocolates with signature luxury floral presentation — curated fresh in Kolkata for memorable celebrations.",
        "collection": "Chocolate Bouquet",
        "collectionSlug": "chocolate-bouquet",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/yellow-rose-bouquet-with-ferrero-rocher.webp",
        "images": [
            "/images/products/dec13/yellow-rose-bouquet-with-ferrero-rocher.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-81",
        "name": "Yellow Rose Bouquet with Satin Ribbon",
        "slug": "yellow-rose-bouquet-with-satin-ribbon",
        "description": "Handcrafted Yellow Rose Bouquet with Satin Ribbon arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/yellow-rose-bouquet-with-satin-ribbon.webp",
        "images": [
            "/images/products/dec13/yellow-rose-bouquet-with-satin-ribbon.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-82",
        "name": "Yellow Roses and Cherry-Topped Cake",
        "slug": "yellow-roses-and-cherry-topped-cake",
        "description": "A celebratory Yellow Roses and Cherry-Topped Cake combining fresh blooms with a rich gourmet cake — freshly prepared for birthdays, anniversaries, and special surprises.",
        "collection": "Cake",
        "collectionSlug": "cake",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Festival",
            "Congratulations"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/yellow-roses-and-cherry-topped-cake.webp",
        "images": [
            "/images/products/dec13/yellow-roses-and-cherry-topped-cake.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-83",
        "name": "Yellow Roses and Lucky Bamboo Arrangement",
        "slug": "yellow-roses-and-lucky-bamboo-arrangement",
        "description": "Lush, hand-selected Yellow Roses and Lucky Bamboo Arrangement styled for effortless gifting and lasting greenery — ideal for homes, desks, and thoughtful celebrations.",
        "collection": "Plants",
        "collectionSlug": "plants",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/yellow-roses-and-lucky-bamboo-arrangement.webp",
        "images": [
            "/images/products/dec13/yellow-roses-and-lucky-bamboo-arrangement.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-84",
        "name": "Yellow Roses in a Clear Gift Bag",
        "slug": "yellow-roses-in-a-clear-gift-bag",
        "description": "Handcrafted Yellow Roses in a Clear Gift Bag arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Friends",
            "Family",
            "Her",
            "Him",
            "Corporate"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/yellow-roses-in-a-clear-gift-bag.webp",
        "images": [
            "/images/products/dec13/yellow-roses-in-a-clear-gift-bag.webp"
        ],
        "stock": 15,
        "itemCount": 1
    },
    {
        "id": "dec13-85",
        "name": "Young Woman with Red Rose Bouquet",
        "slug": "young-woman-with-red-rose-bouquet",
        "description": "Handcrafted Young Woman with Red Rose Bouquet arranged with farm-fresh premium blooms and signature luxury wrapping — designed to brighten birthdays, anniversaries, and heartfelt moments.",
        "collection": "Fresh Flower",
        "collectionSlug": "fresh-flower",
        "relationships": [
            "Her",
            "Him",
            "Friends",
            "Family",
            "Couple"
        ],
        "celebrations": [
            "Birthday",
            "Anniversary",
            "Congratulations",
            "Thank You"
        ],
        "tag": "New Arrival",
        "image_url": "/images/products/dec13/young-woman-with-red-rose-bouquet.webp",
        "images": [
            "/images/products/dec13/young-woman-with-red-rose-bouquet.webp"
        ],
        "stock": 15,
        "itemCount": 1
    }
];

export function getProductBySlug(slug: string): Product | undefined {
    return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCollection(collectionSlug: string): Product[] {
    return PRODUCTS.filter((p) => p.collectionSlug === collectionSlug);
}

export function getProductsByTag(tag: Product['tag']): Product[] {
    return PRODUCTS.filter((p) => p.tag === tag);
}

export function getProductsByRelationship(relationship: string): Product[] {
    return PRODUCTS.filter((p) =>
        p.relationships.some((r) => r.toLowerCase() === relationship.toLowerCase())
    );
}

export function getProductsByCelebration(celebration: string): Product[] {
    return PRODUCTS.filter((p) =>
        p.celebrations.some((c) => c.toLowerCase() === celebration.toLowerCase())
    );
}

export const COLLECTIONS = [
    { name: 'Fresh Flower', slug: 'fresh-flower' },
    { name: 'Chocolate Bouquet', slug: 'chocolate-bouquet' },
    { name: 'Teddy and Bouquet', slug: 'teddy-and-bouquet' },
    { name: 'Personalized', slug: 'personalized' },
    { name: 'Hamper', slug: 'hamper' },
    { name: 'Plants', slug: 'plants' },
    { name: 'Cake', slug: 'cake' },
    { name: 'Balloon Bouquet', slug: 'balloon-bouquet' },
    { name: 'Decorations', slug: 'decorations' },
];
