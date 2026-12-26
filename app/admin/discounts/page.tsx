'use client';

import React from 'react';
import { Percent, IndianRupee, CheckCircle2, Ban } from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { AUTO_DISCOUNT_PERCENT, AUTO_DISCOUNT_MAX } from '@/lib/coupons';
import CouponManager from '@/components/admin/coupon-manager';

export default function AdminDiscountsPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Discounts & Offers"
                description="Coupon codes customers can type, and the storewide 10% offer"
                tag="E-Commerce"
            />

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Active Rule', value: `${AUTO_DISCOUNT_PERCENT}% Off`, icon: Percent },
                    { label: 'Max Discount Cap', value: `₹${AUTO_DISCOUNT_MAX}`, icon: IndianRupee },
                    { label: 'Promo Codes', value: 'Typed at cart', icon: Ban },
                    { label: 'Application', value: 'Automatic', icon: CheckCircle2 },
                ].map(item => (
                    <Card key={item.label}>
                        <CardContent className="flex items-center gap-4 py-5">
                            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center border border-zinc-700 flex-shrink-0">
                                <item.icon size={18} className="text-zinc-200" />
                            </div>
                            <div>
                                <p className="text-xs text-zinc-400 font-medium">{item.label}</p>
                                <p className="text-xl font-bold text-white tabular-nums">{item.value}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Coupon Codes</CardTitle>
                    <CardDescription>Create codes that customers type into the &ldquo;Have a coupon code?&rdquo; box in the cart and checkout.</CardDescription>
                </CardHeader>
                <CardContent>
                    <CouponManager />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Automatic Storewide Discount</CardTitle>
                    <CardDescription>Customers press Apply for it (it is not applied by itself). Every eligible order receives a flat {AUTO_DISCOUNT_PERCENT}% discount capped at ₹{AUTO_DISCOUNT_MAX}.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="p-5 rounded-2xl bg-[#0f1118] border border-white/[0.08] space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white">10% Instant Discount (Up to ₹120)</span>
                            <Badge variant="success">Active Automatically</Badge>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Customers do not enter any coupon code. Both Cart and Checkout automatically deduct 10% of the subtotal (up to a maximum of ₹120 per order), enforced server-side on order creation.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
