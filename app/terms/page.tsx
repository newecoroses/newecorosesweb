import LegalLayout, { type LegalSection } from '@/components/legal/legal-layout';

export const metadata = {
    title: 'Terms of Service — New Eco Roses Kolkata',
    description: 'The terms that apply when you shop with New Eco Roses, online or in our Kolkata stores.',
};

const sections: LegalSection[] = [
    { title: 'Agreement', body: [
        'These terms apply whenever you use newecoroses.com or buy from New Eco Roses ("we", "us"), including our stores at Regent Park and New Alipore, Kolkata. By placing an order or creating an account you agree to them. If you do not agree, please do not use the service.',
    ] },
    { title: 'Your account', body: [
        'You can browse and order as a guest or sign in with Google. When you sign in, we receive your name, email address and profile photo from Google, and you may add optional details such as a mobile number, birthday, anniversary, saved address and special dates.',
        { list: [
            'Keep your sign-in secure. You are responsible for activity under your account.',
            'Provide accurate details. A correct mobile number is needed so our delivery team can reach the recipient.',
            'We may suspend accounts that are used to abuse offers, place false orders or harm the service.',
        ] },
    ] },
    { title: 'Products', body: [
        'Our arrangements are handcrafted from fresh flowers and gifts. Stem counts, shades and bloom sizes can vary slightly from photographs because flowers are natural and seasonal.',
        'If a flower, vase or packaging item is unavailable, our florists may substitute it with an item of equal or higher value and a similar look.',
    ] },
    { title: 'Prices and payment', body: [
        'All prices are in Indian Rupees (INR) and include applicable taxes unless stated. Online payments are processed securely by Razorpay; we never see or store your card or UPI details. Prices may change during peak seasons such as Valentine\'s Day, Mother\'s Day and Durga Puja.',
        'An order is confirmed only after payment succeeds or we confirm it with you directly.',
    ] },
    { title: 'Offers and rewards', body: [
        'Promotions are limited-time and may be changed or withdrawn. The standard online offer (10% off, up to ₹120) is applied only when you choose to apply it.',
        { list: [
            'Birthday reward: add your birthday to a signed-in account to earn 5% off one future order.',
            'Anniversary reward: add your anniversary to earn a further 5% off one future order.',
            'Each reward can be used once, on an order with a subtotal above ₹999, and is applied automatically at checkout.',
            'Rewards belong to one account, have no cash value and cannot be transferred. If a reward\'s order is cancelled or its payment fails, the reward is returned.',
            'We may withhold rewards if the details provided appear to be false or are used to misuse the offer.',
        ] },
    ] },
    { title: 'Delivery', body: [
        'We deliver within Kolkata from our stores, typically within a 15 km radius of Tollygunge. Same-day delivery is available for orders placed before the cutoff time shown at checkout. Please see our Shipping & Refunds page for full details.',
    ] },
    { title: 'Cancellations and refunds', body: [
        'Because flowers are perishable and made to order, cancellations are accepted until 2 hours before the scheduled dispatch time. Problems with a delivery should be reported within 2 hours with photographs. Our Shipping & Refunds page explains what we will do.',
    ] },
    { title: 'Acceptable use', body: [
        { list: [
            'Do not misuse the website, attempt to access other people\'s accounts or data, or interfere with its security.',
            'Do not place orders with false details or send abusive or unlawful messages through a card note.',
            'Reviews and photos you submit must be your own, truthful and lawful. You allow us to display them on our website and social channels.',
        ] },
    ] },
    { title: 'Intellectual property', body: [
        'The New Eco Roses name, logo, photographs, designs and website content belong to us or our licensors. You may not copy or reuse them commercially without written permission.',
    ] },
    { title: 'Liability', body: [
        'We take great care with every order, but to the extent permitted by law our liability for any claim is limited to the amount you paid for the order concerned. We are not liable for delays caused by events outside our control, such as weather, traffic, strikes or incorrect addresses supplied to us. Nothing here limits rights you have under Indian consumer law.',
    ] },
    { title: 'Changes to these terms', body: [
        'We may update these terms from time to time. The date at the top shows the latest version. Continued use after an update means you accept it.',
    ] },
    { title: 'Governing law', body: [
        'These terms are governed by the laws of India. Courts in Kolkata, West Bengal have exclusive jurisdiction over any dispute.',
    ] },
];

export default function Page() {
    return (
        <LegalLayout
            current="/terms"
            title="Terms of Service"
            intro="The terms that apply when you shop with New Eco Roses, online or in store."
            sections={sections}
        />
    );
}
