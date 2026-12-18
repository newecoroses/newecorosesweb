import LegalLayout, { type LegalSection } from '@/components/legal/legal-layout';

export const metadata = {
    title: 'Privacy Policy — New Eco Roses Kolkata',
    description: 'What personal information New Eco Roses collects, why, and the choices you have.',
};

const sections: LegalSection[] = [
    { title: 'Who we are', body: [
        'New Eco Roses is a florist and gifting boutique with stores at Regent Park and New Alipore, Kolkata, and an online store at newecoroses.com. This policy explains what personal information we collect, how we use it and the choices you have.',
    ] },
    { title: 'What we collect', body: [
        { list: [
            'Account details: when you sign in with Google, your name, email address and profile photo. We never receive your Google password.',
            'Details you choose to add: mobile number, birthday, anniversary, gender, saved delivery address, special dates and your offers preference. All of these are optional except what is needed to deliver an order.',
            'Order details: items, recipient name and phone, delivery address, card message, delivery date and slot, and order history.',
            'Payment status: payments are handled by Razorpay. We receive confirmation of payment, never your card, UPI or bank details.',
            'Reviews and media: photos and videos you choose to submit.',
            'Technical data: IP address, approximate location (city), device and browser type, and pages viewed, to keep the site secure and improve it.',
            'Messages you send us by WhatsApp, email or phone.',
        ] },
    ] },
    { title: 'How we use it', body: [
        { list: [
            'To process, deliver and support your orders, and to contact you or the recipient about a delivery.',
            'To remember your details so checkout is faster, and to show your orders and profile.',
            'To grant birthday and anniversary rewards.',
            'To send offers and gift ideas around your special dates, only if you opted in. You can switch this off in your profile at any time.',
            'To prevent fraud and misuse, keep the website secure, and understand how it is used.',
            'To meet legal, tax and accounting obligations in India.',
        ] },
    ] },
    { title: 'Our customer records', body: [
        'When you sign in, place an order, or update your profile, we save the relevant details in our secure customer database. Authorised New Eco Roses administrators and staff can view this information to serve you, for example to prepare an order, look up a delivery or honour a reward. Staff access is limited to what their role needs.',
    ] },
    { title: 'Who we share it with', body: [
        'We do not sell your personal information. We share it only with service providers who help us run the business, and only as needed:',
        { list: [
            'Supabase, for our database and sign-in.',
            'Google, for "Continue with Google" sign-in.',
            'Razorpay, for payment processing.',
            'Cloudinary, for hosting review photos and videos.',
            'Render, for website hosting, and our email provider for order messages.',
            'Meta, through the Meta Pixel, to measure the performance of our advertising.',
            'Our delivery team, who receive the recipient\'s name, phone number and address.',
        ] },
        'We may also disclose information when required by law or to protect our rights and customers.',
    ] },
    { title: 'Cookies and similar technologies', body: [
        'We use cookies and browser storage to keep your cart, remember your sign-in, and measure site usage. You can block cookies in your browser settings, although parts of the store, such as the cart and sign-in, may then not work.',
    ] },
    { title: 'Security and retention', body: [
        'Data is transmitted over encrypted connections, and customer records are held in access-controlled databases. No system is perfectly secure, so please protect your own account. We keep information for as long as needed to serve you and meet legal and accounting requirements, and then delete or anonymise it.',
    ] },
    { title: 'Your choices and rights', body: [
        'You can view and change your details at any time from the Profile page. You may also ask us to access, correct or delete your personal data, or withdraw your consent to offers, by contacting us below. We will respond within a reasonable time. Some records, such as order and tax records, may need to be kept for legal reasons.',
    ] },
    { title: 'Children', body: [
        'Our online store is intended for adults. If you believe a child has given us personal information, please contact us and we will remove it.',
    ] },
    { title: 'Changes to this policy', body: [
        'We may update this policy from time to time. The date at the top shows the latest version.',
    ] },
];

export default function Page() {
    return (
        <LegalLayout
            current="/privacy"
            title="Privacy Policy"
            intro="What we collect, why we collect it, and the choices you have."
            sections={sections}
        />
    );
}
