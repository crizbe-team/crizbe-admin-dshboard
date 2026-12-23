'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Footer from '@/app/_components/Footer';
import { useRouter } from 'next/navigation';
import CartSummaryCard from '../../_components/checkout/CartSummaryCard';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useFetchAddresses } from '@/queries/use-account';
import { useRazorpay } from '@/hooks/useRazorpay';
import { useCreatePaymentOrder, useVerifyPayment } from '@/queries/use-payment';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Cookies from 'js-cookie';
import { useFetchCartSummary } from '@/queries/use-cart';
import RedirectingModal from '@/components/Modals/RedirectingModal';
import { toast } from '@/components/ui/Toast';
import { useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/utils/api-endpoints';

type PayMethod = 'upi' | 'card' | 'netbanking';

export default function PaymentPage() {
    const { GET_MINIMAL_DETAILS } = API_ENDPOINTS;
    const queryClient = useQueryClient();
    const router = useRouter();
    const { currency } = useCurrency();
    const [isProcessing, setIsProcessing] = useState(false);
    const [selected, setSelected] = useState<PayMethod>('upi'); // Default to UPI

    // Fetch cart and addresses
    const { data: addressesData, isLoading: isAddressesLoading } = useFetchAddresses();
    const { data: summaryResponse, isLoading: isSummaryLoading } = useFetchCartSummary();

    // Payment hooks
    const { isLoaded: isRazorpayLoaded, openCheckout } = useRazorpay();
    const createPaymentOrderMutation = useCreatePaymentOrder();
    const verifyPaymentMutation = useVerifyPayment();

    // Find the correct address ID (cookie first, then default address from cart summary)
    const targetAddressId = useMemo(() => {
        const cookieId = Cookies.get('selected_address_id');
        if (cookieId) return cookieId;

        const defaultId = summaryResponse?.data?.default_address;
        if (defaultId) return defaultId;

        return null;
    }, [summaryResponse]);

    // Find the selected address from addressesData
    const selectedAddress = useMemo(() => {
        if (!targetAddressId || !addressesData?.data) return null;
        return addressesData.data.find((addr: any) => addr.id === targetAddressId);
    }, [addressesData, targetAddressId]);

    const methods = useMemo(
        () => [
            {
                id: 'upi' as const,
                label: 'UPI (GPay, PhonePe, Paytm)',
                image: '/images/payment/upi.svg',
                subLogos: [
                    { src: '/images/payment/gpay.svg', alt: 'Google Pay' },
                    { src: '/images/payment/phonepe.svg', alt: 'PhonePe' },
                    { src: '/images/payment/paytm.svg', alt: 'Paytm' },
                ],
            },
            {
                id: 'card' as const,
                label: 'Card (Credit/Debit)',
                image: '/images/payment/card.svg',
                subLogos: [
                    { src: '/images/payment/visa.svg', alt: 'Visa' },
                    { src: '/images/payment/mastercard.svg', alt: 'Mastercard' },
                    { src: '/images/payment/rupay.svg', alt: 'RuPay' },
                ],
            },
            {
                id: 'netbanking' as const,
                label: 'Netbanking',
                image: '/images/payment/netbanking.svg',
                subLogos: [
                    { src: '/images/payment/hdfc.svg', alt: 'HDFC' },
                    { src: '/images/payment/sbi.svg', alt: 'SBI' },
                    { src: '/images/payment/icici.svg', alt: 'ICICI' },
                ],
            },
        ],
        []
    );

    const handleRazorpayPayment = async (method: 'card' | 'upi' | 'netbanking') => {
        console.log('handleRazorpayPayment called with method:', method);
        if (!selectedAddress) {
            console.log('Error: No selected address');
            toast.error('Please add an address first');
            return;
        }

        const buyNowCookie = Cookies.get('buy_now_item');
        let buyNowItem: { variant_id?: string; quantity?: number } | undefined = undefined;
        if (buyNowCookie) {
            try {
                buyNowItem = JSON.parse(buyNowCookie);
            } catch (e) {}
        }

        console.log('Setting isProcessing to true');
        setIsProcessing(true);
        try {
            // Step 1: Create payment order directly for Cart or Direct Buy Now
            console.log('Step 1: Creating payment order');
            const paymentOrderResponse = await createPaymentOrderMutation.mutateAsync({
                currency: currency || 'INR',
                variantId: buyNowItem?.variant_id,
                quantity: buyNowItem?.quantity,
            });
            console.log('Step 1 response:', paymentOrderResponse);

            if (paymentOrderResponse.status_code !== 6000) {
                throw new Error(paymentOrderResponse.message || 'Failed to create payment order');
            }

            const paymentData = paymentOrderResponse.data;
            console.log('Step 1 success. Payment Data:', paymentData);

            // Step 2: Open Razorpay checkout
            const options = {
                key: paymentData.key_id,
                amount: paymentData.razorpay_amount || Math.round(paymentData.amount * 100),
                currency: paymentData.currency,
                name: 'Crizbe',
                description: 'Order Payment',
                order_id: paymentData.razorpay_order_id,
                prefill: {
                    name: selectedAddress.first_name + ' ' + selectedAddress.last_name,
                    email: '', // Get from user profile if available
                    contact: selectedAddress.phone_number,
                    method: method,
                },
                theme: { color: '#C4994A' },
                handler: async (razorpayResponse: any) => {
                    // Step 3: Verify payment and create order ONLY upon verification
                    try {
                        const verifyResponse = await verifyPaymentMutation.mutateAsync({
                            razorpayOrderId: razorpayResponse.razorpay_order_id,
                            razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                            razorpaySignature: razorpayResponse.razorpay_signature,
                            addressId: selectedAddress.id,
                            variantId: buyNowItem?.variant_id,
                            quantity: buyNowItem?.quantity,
                            currency,
                        });

                        if (verifyResponse.status_code === 6000) {
                            Cookies.remove('selected_address_id');
                            Cookies.remove('buy_now_item');
                            queryClient.invalidateQueries({ queryKey: [GET_MINIMAL_DETAILS] });
                            // Step 4: Redirect to success page
                            router.push(
                                `/profile/my-orders?orderId=${verifyResponse.data.order_id}`
                            );
                        } else {
                            throw new Error(
                                verifyResponse.message || 'Payment verification failed'
                            );
                        }
                    } catch (error) {
                        console.error('Payment verification failed:', error);
                        toast.error('Payment verification failed. Please contact support.');
                    }
                },
                modal: {
                    ondismiss: () => {
                        console.log('Payment cancelled by user');
                        toast.info('Payment cancelled');
                        setIsProcessing(false);
                    },
                },
                onPaymentFailed: (error: any) => {
                    console.error('Payment failed:', error);
                    toast.error(error.description || 'Payment failed. Please try again.');
                    setIsProcessing(false);
                },
            };

            openCheckout(options);
        } catch (error: any) {
            console.error(
                'Razorpay payment failed:',
                error?.message || error?.response?.data?.message || error
            );
            const msg =
                error?.message ||
                error?.response?.data?.message ||
                (typeof error === 'string' ? error : 'Payment failed. Please try again.');
            toast.error(msg);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCheckout = async () => {
        if (selected === 'upi' || selected === 'card' || selected === 'netbanking') {
            if (!isRazorpayLoaded) {
                console.log('Razorpay not loaded yet');
                toast.error('Razorpay is still loading. Please wait...');
                return;
            }
            await handleRazorpayPayment(selected);
        } else {
            toast.error('Please select a payment method');
        }
    };

    const showRedirect =
        !isAddressesLoading && !isSummaryLoading && (!targetAddressId || !selectedAddress);

    return (
        <main className="min-h-screen bg-linear-to-b from-[#FFFAEF] to-[#E3D1A5]">
            {showRedirect && <RedirectingModal open={true} />}
            <div className="wrapper mx-auto pt-[110px] pb-16">
                <Breadcrumb items={breadcrumbItems} />
                <h1 className="text-2xl font-semibold text-[#4E3325] py-[32px]">
                    Choose payment method
                </h1>

                <div className="mt-3 flex items-start justify-between gap-10 flex-col lg:flex-row">
                    <section className="w-full flex-1">
                        <div className="rounded-2xl border border-[#E7E1D6] bg-white/70 backdrop-blur-sm overflow-hidden">
                            {methods.map((m, idx) => {
                                const active = selected === m.id;
                                return (
                                    <label
                                        key={m.id}
                                        className={[
                                            'flex items-center justify-between gap-4 px-5 py-4 cursor-pointer transition-colors',
                                            idx !== methods.length - 1
                                                ? 'border-b border-[#EFE7DA]'
                                                : '',
                                            active ? 'bg-white/70' : 'hover:bg-white/40',
                                        ].join(' ')}
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <div className="w-12 h-8 rounded-lg bg-white border border-[#E7E1D6] p-1 flex items-center justify-center shrink-0 shadow-2xs">
                                                <Image
                                                    src={m.image}
                                                    alt={m.label}
                                                    width={44}
                                                    height={26}
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                                                <span className="text-sm font-medium text-[#4E3325] truncate">
                                                    {m.label}
                                                </span>
                                                <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                                                    {m.subLogos.map((logo) => (
                                                        <span
                                                            key={logo.alt}
                                                            className="inline-flex items-center justify-center h-4.5 px-1.5 bg-[#FAF7F2] rounded border border-[#EBE4D8]"
                                                        >
                                                            <Image
                                                                src={logo.src}
                                                                alt={logo.alt}
                                                                width={24}
                                                                height={12}
                                                                className="max-h-3 max-w-6 object-contain"
                                                            />
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <input
                                            type="radio"
                                            name="pay"
                                            checked={active}
                                            onChange={() => setSelected(m.id)}
                                            className="accent-[#4E3325] w-4 h-4 cursor-pointer shrink-0"
                                        />
                                    </label>
                                );
                            })}
                        </div>
                    </section>

                    <div className="w-full lg:w-auto">
                        <CartSummaryCard onContinue={handleCheckout} isProcessing={isProcessing} />
                    </div>
                </div>
            </div>

            <Footer />
        </main>
    );
}

const breadcrumbItems = [
    {
        label: (
            <span className="font-[var(--font-inter-tight)] font-normal text-[#747474] text-[16px] leading-[140%] tracking-[0.01em] lining-nums proportional-nums">
                Home
            </span>
        ),
        href: '/',
    },
    {
        label: (
            <span className="font-[var(--font-inter-tight)] font-normal text-[#747474] text-[16px] leading-[140%] tracking-[0.01em] lining-nums proportional-nums">
                Checkout
            </span>
        ),
        href: '/checkout/cart',
    },
    {
        label: (
            <span className="font-[var(--font-inter-tight)] font-medium text-[#191919] text-[16px] leading-[140%] tracking-[0.01em] lining-nums proportional-nums">
                Payment
            </span>
        ),
    },
];
