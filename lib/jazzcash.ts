import 'server-only';
import crypto from 'crypto';

/**
 * JazzCash Hosted Checkout (page redirection) helpers.
 * The customer is redirected (via a browser POST form) to JazzCash, pays there, and JazzCash POSTs
 * the result back to our return URL. Every message is signed with HMAC-SHA256 using the integrity salt.
 */

const DEFAULT_ENDPOINT = 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/';

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function getJazzCashConfig() {
  const merchantId = process.env.JAZZCASH_MERCHANT_ID?.trim() ?? '';
  const password = process.env.JAZZCASH_PASSWORD?.trim() ?? '';
  const salt = process.env.JAZZCASH_INTEGRITY_SALT?.trim() ?? '';
  return {
    configured: !!(merchantId && password && salt),
    merchantId,
    password,
    salt,
    endpoint: process.env.JAZZCASH_ENDPOINT?.trim() || DEFAULT_ENDPOINT,
    txnType: process.env.JAZZCASH_TXN_TYPE?.trim() ?? '',
    returnUrl: `${appUrl()}/api/payments/jazzcash/callback`,
  };
}

/** Demo mode only when explicitly switched on and real credentials are absent. */
export function isDemoMode(): boolean {
  return process.env.JAZZCASH_DEMO === 'true' && !getJazzCashConfig().configured;
}

const pad = (n: number, l = 2) => String(n).padStart(l, '0');

/** yyyyMMddHHmmss in Pakistan time (UTC+5), as JazzCash expects. */
export function jcDateTime(d = new Date()): string {
  const p = new Date(d.getTime() + 5 * 3600 * 1000);
  return `${p.getUTCFullYear()}${pad(p.getUTCMonth() + 1)}${pad(p.getUTCDate())}${pad(p.getUTCHours())}${pad(p.getUTCMinutes())}${pad(p.getUTCSeconds())}`;
}

export function newTxnRef(): string {
  return `T${jcDateTime()}${crypto.randomInt(1000, 9999)}`;
}

/** Secure hash: salt + '&' + all non-empty field values sorted by field name, HMAC-SHA256 keyed with the salt. */
export function secureHash(fields: Record<string, string | undefined>, salt: string): string {
  const keys = Object.keys(fields)
    .filter((k) => k !== 'pp_SecureHash' && fields[k] !== undefined && fields[k] !== '')
    .sort();
  const message = [salt, ...keys.map((k) => fields[k] as string)].join('&');
  return crypto.createHmac('sha256', salt).update(message).digest('hex').toUpperCase();
}

export function verifyHash(fields: Record<string, string>, salt: string): boolean {
  const received = (fields.pp_SecureHash ?? '').toUpperCase();
  if (!received) return false;
  const expected = secureHash(fields, salt);
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface PaymentRequestInput {
  txnRef: string;
  amountPkr: number;
  bookingId: string;
  description: string;
}

/** Build the signed form fields the browser must POST to JazzCash. */
export function buildPaymentRequest(input: PaymentRequestInput) {
  const cfg = getJazzCashConfig();
  const now = new Date();
  const fields: Record<string, string> = {
    pp_Version: '1.1',
    pp_TxnType: cfg.txnType,
    pp_Language: 'EN',
    pp_MerchantID: cfg.merchantId,
    pp_SubMerchantID: '',
    pp_Password: cfg.password,
    pp_BankID: 'TBANK',
    pp_ProductID: 'RETL',
    pp_TxnRefNo: input.txnRef,
    pp_Amount: String(Math.round(input.amountPkr * 100)), // paisa
    pp_TxnCurrency: 'PKR',
    pp_TxnDateTime: jcDateTime(now),
    pp_BillReference: input.bookingId.replace(/[^A-Za-z0-9]/g, ''),
    pp_Description: input.description.replace(/[^A-Za-z0-9 ]/g, '').slice(0, 100),
    pp_TxnExpiryDateTime: jcDateTime(new Date(now.getTime() + 24 * 3600 * 1000)),
    pp_ReturnURL: cfg.returnUrl,
    ppmpf_1: '',
    ppmpf_2: '',
    ppmpf_3: '',
    ppmpf_4: '',
    ppmpf_5: '',
  };
  fields.pp_SecureHash = secureHash(fields, cfg.salt);
  return { action: cfg.endpoint, fields };
}
