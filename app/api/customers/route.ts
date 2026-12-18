import { NextRequest, NextResponse } from 'next/server';
import { getAllCustomers, addInStoreCustomer, generateGreetingEmailHtml } from '@/lib/customer-store';
import { ordersStore, getAllOrders } from '@/lib/order-cache';
import { mergeWithRegistry, upsertCustomer } from '@/lib/customer-registry';
import { logStaffActivity } from '@/lib/staff-activity';
import { guardAdmin } from '@/lib/admin-session';

export async function GET(req: NextRequest) {
    const denied = guardAdmin(req, { allowStaff: true });
    if (denied) return denied;
    try {
        // make sure database orders are loaded, then add every saved customer from the registry
        try { for (const o of await getAllOrders()) { ordersStore.set(o.id, o); } } catch { /* use what is in memory */ }
        const customers = await mergeWithRegistry(getAllCustomers());
        return NextResponse.json({ success: true, customers });
    } catch (err: any) {
        console.error('Error fetching customers:', err);
        return NextResponse.json({ success: false, message: 'Failed to load customers' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const denied = guardAdmin(req, { allowStaff: true });
    if (denied) return denied;
    try {
        const body = await req.json();
        const { name, phone, email, dob, specialDay, specialDayType, amountSpent, purchasedItems, notes } = body;

        if (!name || !phone) {
            return NextResponse.json(
                { success: false, message: 'Customer name and phone number are required.' },
                { status: 400 }
            );
        }

        // Add to customer store
        const newCustomer = addInStoreCustomer({
            name,
            phone,
            email,
            dob,
            specialDay,
            specialDayType,
            amountSpent,
            purchasedItems: Array.isArray(purchasedItems) ? purchasedItems : [],
            notes,
        });

        // Persist this guest in the customer database
        await upsertCustomer({
            email, phone, name, source: 'reception',
            data: { birthday: dob, anniversary: specialDay },
        });

        // ── Greeting Email Sending Structure ───────────────────────
        let emailResult = {
            sent: false,
            queued: true,
            note: 'Greeting email template prepared. (Configure RESEND_API_KEY or SMTP to dispatch live emails)',
        };

        if (email && email.includes('@')) {
            const emailData = generateGreetingEmailHtml(newCustomer);

            // Check if RESEND_API_KEY or custom email key is configured in process.env
            const resendApiKey = process.env.RESEND_API_KEY;

            if (resendApiKey) {
                try {
                    // Direct REST call to Resend API without requiring external SDK dependency
                    const resendRes = await fetch('https://api.resend.com/emails', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${resendApiKey}`,
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            from: process.env.EMAIL_FROM || 'New Eco Roses <orders@newecoroses.com>',
                            to: [email],
                            subject: emailData.subject,
                            html: emailData.html,
                            text: emailData.text,
                        }),
                    });

                    if (resendRes.ok) {
                        emailResult = {
                            sent: true,
                            queued: false,
                            note: 'Greeting email successfully dispatched via Resend!',
                        };
                        newCustomer.greetingEmailStatus = {
                            sent: true,
                            queued: false,
                            couponCode: '10% OFF (UP TO ₹120)',
                            discountPercent: 10,
                            sentAt: new Date().toISOString(),
                            previewSubject: emailData.subject,
                        };
                    } else {
                        const errBody = await resendRes.text();
                        console.warn('Resend dispatch error response:', errBody);
                    }
                } catch (dispatchErr) {
                    console.error('Error during live email dispatch:', dispatchErr);
                }
            } else {
                // Production-ready logging for when developer pastes their keys
                console.log('── GREETING EMAIL PREPARED (Awaiting API Key) ──');
                console.log(`To: ${email} (${name})`);
                console.log(`Subject: ${emailData.subject}`);
                console.log(`Offer: Automatic 10% OFF up to ₹120`);
            }
        }

        try {
            await logStaffActivity({
                staffId: body.staffId || 'reception',
                staffName: body.staffName || 'Reception Desk',
                action: 'Registered Customer',
                productName: name,
                details: `Registered guest ${name} (${phone})${amountSpent ? ` - Spent ₹${amountSpent}` : ''}`,
            });
        } catch (logErr) {
            console.error('Error logging customer registration:', logErr);
        }

        return NextResponse.json({
            success: true,
            customer: newCustomer,
            emailStatus: emailResult,
            message: 'Customer saved successfully! Greeting email prepared.',
        });
    } catch (err: any) {
        console.error('Error creating customer:', err);
        return NextResponse.json({ success: false, message: 'Failed to create customer' }, { status: 500 });
    }
}
