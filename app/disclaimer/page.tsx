import LegalLayout, { type LegalSection } from '@/components/legal/legal-layout';

export const metadata = {
    title: 'Disclaimer — New Eco Roses Kolkata',
    description: 'Important notes about our products, images, information and third-party services.',
};

const sections: LegalSection[] = [
    { title: 'Natural products', body: [
        'Flowers are living, seasonal and handcrafted. Colour, size, stem count and shape can differ slightly from photographs and from one arrangement to the next. We work hard to match what you see, and a florist may substitute an item with one of equal or higher value when needed.',
    ] },
    { title: 'Images and descriptions', body: [
        'Photographs are for illustration. Screens display colours differently, and packaging, props and accessories shown for styling may not be included. Please read each product description carefully.',
    ] },
    { title: 'Care and allergies', body: [
        'Fresh flowers last longer with proper care. Please follow the care card included with your order. Flowers, plants, chocolates and other gifts may cause allergic reactions or contain allergens. It is your responsibility to check suitability for the recipient, and to keep flowers and small decorative items away from children and pets.',
    ] },
    { title: 'Delivery times', body: [
        'Delivery slots are estimates. Traffic, weather, festivals, road closures and an unreachable recipient can cause delays outside our control. We do our best to deliver on time and will keep you informed.',
    ] },
    { title: 'Information on the website', body: [
        'We try to keep prices, availability, offers and other information accurate, but errors can occur. We may correct mistakes and may cancel an order affected by an obvious pricing or listing error, with a full refund.',
    ] },
    { title: 'Rewards and offers', body: [
        'Offers and rewards are promotional benefits subject to the conditions stated in our Terms of Service. They can be changed or withdrawn, and have no cash value.',
    ] },
    { title: 'Third-party services and links', body: [
        'We use services from other companies, such as Google sign-in and Razorpay payments, and may link to other websites. We do not control them and are not responsible for their content, availability or practices.',
    ] },
    { title: 'Customer reviews', body: [
        'Reviews, photos and videos are the views of the customers who submitted them. We may moderate or remove content that is inappropriate or misleading.',
    ] },
    { title: 'No professional advice', body: [
        'Content on this website, including gifting suggestions and flower meanings, is for general information only.',
    ] },
];

export default function Page() {
    return (
        <LegalLayout
            current="/disclaimer"
            title="Disclaimer"
            intro="Notes on natural products, images and third-party services."
            sections={sections}
        />
    );
}
