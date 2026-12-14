// Payment Gateway Adapter for Plusma Academy
// Supports: 'mock' (built-in sandbox until merchant ID is configured), 'zarinpal', 'zibal'

export function getPaymentConfig() {
  const provider = (process.env.PAYMENT_PROVIDER || 'mock').toLowerCase();
  const zarinpalMerchant = process.env.ZARINPAL_MERCHANT_ID || '';
  const zibalMerchant = process.env.ZIBAL_MERCHANT || '';
  const publicBaseUrl = process.env.PUBLIC_BASE_URL || 'https://academy.plusmaco.ir';

  return {
    provider,
    configured:
      provider === 'zarinpal'
        ? Boolean(zarinpalMerchant)
        : provider === 'zibal'
        ? Boolean(zibalMerchant)
        : false,
    zarinpalMerchant,
    zibalMerchant,
    publicBaseUrl,
  };
}

export async function createPaymentRequest({ orderId, amountToman, description, mobile, returnPath }) {
  const cfg = getPaymentConfig();
  // returnPath lets a caller (e.g. the mentor-marketplace booking flow) tag
  // the gateway's return URL so the dashboard knows which verify logic to
  // run on the way back, without changing the default course-checkout path.
  const callbackUrl = `${cfg.publicBaseUrl}${returnPath || `/dashboard?orderId=${orderId}`}`;

  if (cfg.provider === 'zarinpal' && cfg.zarinpalMerchant) {
    const amountRial = amountToman * 10;
    const res = await fetch('https://payment.zarinpal.com/pg/v4/payment/request.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant_id: cfg.zarinpalMerchant,
        amount: amountRial,
        callback_url: callbackUrl,
        description,
        metadata: mobile ? { mobile } : undefined,
      }),
    });
    const data = await res.json();
    if (data?.data?.code === 100 && data?.data?.authority) {
      return {
        provider: 'zarinpal',
        authority: data.data.authority,
        paymentUrl: `https://payment.zarinpal.com/pg/StartPay/${data.data.authority}`,
        isSandbox: false,
      };
    }
    throw new Error(data?.errors?.message || 'خطا در اتصال به درگاه زرین پال');
  }

  if (cfg.provider === 'zibal' && cfg.zibalMerchant) {
    const amountRial = amountToman * 10;
    const res = await fetch('https://gateway.zibal.ir/v1/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant: cfg.zibalMerchant,
        amount: amountRial,
        callbackUrl,
        description,
        mobile,
      }),
    });
    const data = await res.json();
    if (data?.result === 100 && data?.trackId) {
      return {
        provider: 'zibal',
        authority: String(data.trackId),
        paymentUrl: `https://gateway.zibal.ir/start/${data.trackId}`,
        isSandbox: false,
      };
    }
    throw new Error(data?.message || 'خطا در اتصال به درگاه زیبال');
  }

  // Default: Built-in Sandbox / Placeholder Payment Flow
  return {
    provider: 'mock',
    authority: `MOCK-${orderId}`,
    paymentUrl: null,
    isSandbox: true,
  };
}

export async function verifyPaymentRequest({ order, authority }) {
  const cfg = getPaymentConfig();

  if (cfg.provider === 'zarinpal' && cfg.zarinpalMerchant && !order.isSandbox) {
    const res = await fetch('https://payment.zarinpal.com/pg/v4/payment/verify.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant_id: cfg.zarinpalMerchant,
        amount: order.totalAmount * 10,
        authority: authority || order.authority,
      }),
    });
    const data = await res.json();
    if (data?.data?.code === 100 || data?.data?.code === 101) {
      return { verified: true, refId: String(data.data.ref_id) };
    }
    return { verified: false, error: data?.errors?.message || 'تراکنش تایید نشد' };
  }

  if (cfg.provider === 'zibal' && cfg.zibalMerchant && !order.isSandbox) {
    const res = await fetch('https://gateway.zibal.ir/v1/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant: cfg.zibalMerchant,
        trackId: Number(authority || order.authority),
      }),
    });
    const data = await res.json();
    if (data?.result === 100 || data?.result === 201) {
      return { verified: true, refId: String(data.refNumber || order.authority) };
    }
    return { verified: false, error: data?.message || 'تراکنش تایید نشد' };
  }

  // Sandbox verification
  return { verified: true, refId: `SANDBOX-${Date.now().toString().slice(-6)}` };
}
