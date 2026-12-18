import LegalLayout, { type LegalSection } from '@/components/legal/legal-layout';

export const metadata = {
    title: 'Shipping & Refunds — New Eco Roses Kolkata',
    description: 'Delivery coverage, timings, cancellations and our refund and replacement policy.',
};

const sections: LegalSection[] = [
    { title: 'Where we deliver', body: [
        'We deliver by hand across Kolkata from our Regent Park and New Alipore stores, within roughly 15 km of Tollygunge. Enter your pincode at checkout to confirm that we deliver to you. Delivery inside this area is free.',
    ] },
    { title: 'Delivery timings', body: [
        { list: [
            'Same-day delivery is available for orders placed before the cutoff time shown at checkout. Later orders are delivered on the next business day.',
            'You choose a delivery date and time slot at checkout. Slots are estimates and may shift during festivals and peak days.',
            'Please give an address, landmark and a phone number for the recipient that will be answered on the day.',
        ] },
    ] },
    { title: 'If the recipient is unavailable', body: [
        'Our delivery partner will call the recipient and you. If no one can be reached, we may leave the order with a neighbour, security guard or reception on your instruction. A second delivery attempt may be chargeable. Perishable items cannot be held for long.',
    ] },
    { title: 'Cancellations', body: [
        'You can cancel until 2 hours before the scheduled dispatch time by calling or messaging us on WhatsApp. After flowers are being prepared, or for personalised items, we are unable to cancel.',
    ] },
    { title: 'Damaged or incorrect orders', body: [
        'If your order arrives damaged, wilted or different from what you ordered, message us on WhatsApp at +91 99369 11611 within 2 hours of delivery, with clear photographs and your order number. After checking, we will arrange a replacement or store credit, or a refund where a replacement is not possible.',
    ] },
    { title: 'What we cannot refund', body: [
        { list: [
            'Natural variation in flowers, such as minor differences in colour, size or stem arrangement.',
            'Orders delayed or missed because of an incorrect address or unreachable recipient.',
            'Issues reported after 2 hours without photographs, because freshness cannot be assessed.',
            'Normal ageing of flowers after delivery, or damage caused by poor care.',
        ] },
    ] },
    { title: 'How refunds are paid', body: [
        'Approved refunds are returned to the original payment method through Razorpay. Banks usually take 5 to 7 working days to show the amount. Failed payments are reversed automatically by your bank or payment provider, typically within the same period.',
    ] },
];

export default function Page() {
    return (
        <LegalLayout
            current="/shipping-refund"
            title="Shipping & Refunds"
            intro="How we deliver, and what happens if something is not right."
            sections={sections}
        />
    );
}
