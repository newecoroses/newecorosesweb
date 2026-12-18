import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/lib/otp-store';
import { upsertCustomer, getRegistryPicture } from '@/lib/customer-registry';
import { signCustomerToken } from '@/lib/customer-token';

export async function POST(request: NextRequest) {
  try {
    const { email, otp, name, phone } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({ success: false, error: 'Email and OTP are required' }, { status: 400 });
    }

    const record = otpStore.get(email);

    if (!record) {
      return NextResponse.json({ success: false, error: 'No OTP found. Please request a new one.' }, { status: 400 });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(email);
      return NextResponse.json({ success: false, error: 'OTP has expired. Please request a new one.' }, { status: 400 });
    }

    if (record.otp !== otp.toString().trim()) {
      return NextResponse.json({ success: false, error: 'Invalid OTP. Please check and try again.' }, { status: 400 });
    }

    // Clear OTP after successful verification
    otpStore.delete(email);

    // the email address is now verified: save this customer in the customer database
    await upsertCustomer({
      email: String(email),
      name: typeof name === 'string' ? name : undefined,
      phone: typeof phone === 'string' ? phone : undefined,
      provider: 'email',
      source: 'account',
      login: true,
    });

    const token = signCustomerToken(String(email));
    const picture = await getRegistryPicture(String(email));
    return NextResponse.json({ success: true, message: 'Email verified successfully', token, picture: picture || undefined });
  } catch (err: any) {
    console.error('Verify OTP error:', err);
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 });
  }
}
