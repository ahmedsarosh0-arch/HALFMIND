import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatDollar } from '../data/officialPricing';
import type {
  AiApp,
  CartItem,
  PayoneerBankDetails,
  PaymentOrder,
} from '../types';
import {
  DEFAULT_PAYONEER_LINK,
  PAYONEER_QR_IMAGE_SRC,
  generateOrderId,
  isPayoneerConfigured,
  isValidEmail,
  sanitizeHttpUrl,
} from '../utils/payment';
import { AppMonogram } from './AppMonogram';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  apps: AiApp[];
  bankDetails: PayoneerBankDetails;
  onClose: () => void;
  onUpdateQty: (appId: string, qty: number, planId?: string) => void;
  onRemoveItem: (appId: string, planId?: string) => void;
  onPlaceOrder: (order: PaymentOrder) => void;
  onOpenBankSettings: () => void;
  onViewOrders: () => void;
}

type CheckoutStep = 'cart' | 'checkout' | 'done';

export function CartCheckoutDrawer({
  isOpen,
  cart,
  apps,
  bankDetails,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onOpenBankSettings,
  onViewOrders,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [pendingOrderId, setPendingOrderId] = useState(() => generateOrderId());
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [senderPayoneerEmail, setSenderPayoneerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'Payoneer Bank Transfer' | 'Payoneer Payment Request'
  >('Payoneer Payment Request');
  const [transferReference, setTransferReference] = useState('');
  const [transferDate, setTransferDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState('');
  const [confirmedTransfer, setConfirmedTransfer] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<PaymentOrder | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'done' && cart.length > 0) {
      setStep('cart');
      setSubmittedOrder(null);
      setPendingOrderId(generateOrderId());
    }
  }, [isOpen, step, cart.length]);

  const cartLines = useMemo(() => {
    const appMap = new Map(apps.map((a) => [a.id, a]));
    return cart
      .map((item) => {
        const app = appMap.get(item.appId);
        if (!app) return null;
        const plan = item.planId
          ? app.plans?.find((p) => p.id === item.planId)
          : undefined;
        const unitPrice = plan
          ? typeof plan.halfMonthlyUsd === 'number' && plan.halfMonthlyUsd > 0
            ? plan.halfMonthlyUsd
            : 0
          : typeof app.halfPriceUsd === 'number' && app.halfPriceUsd > 0
            ? app.halfPriceUsd
            : 0;
        if (unitPrice <= 0) return null;
        const resolvedPlanName =
          plan?.name ?? item.planName ?? app.officialPlanName ?? 'Standard';
        return {
          key: `${app.id}::${item.planId ?? 'default'}`,
          item,
          app,
          planName: resolvedPlanName,
          unitPrice,
          lineTotal: Math.round(unitPrice * item.quantity * 100) / 100,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, apps]);

  const subtotalUsd = useMemo(
    () =>
      Math.round(
        cartLines.reduce((sum, line) => sum + line.lineTotal, 0) * 100
      ) / 100,
    [cartLines]
  );

  const bankConfigured = isPayoneerConfigured(bankDetails);
  const safePaymentUrl =
    sanitizeHttpUrl(bankDetails.paymentRequestUrl) ?? DEFAULT_PAYONEER_LINK;
  const isDefaultLink = safePaymentUrl === DEFAULT_PAYONEER_LINK;

  const handleCopy = async (label: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  const handleProceedToCheckout = () => {
    setError('');
    setPendingOrderId(generateOrderId());
    setStep('checkout');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (cartLines.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!bankConfigured) {
      setError(
        'Please configure the Payoneer payment link before submitting payment.'
      );
      return;
    }
    const cleanName = buyerName.trim();
    const cleanEmail = buyerEmail.trim();
    const cleanSender = senderPayoneerEmail.trim();
    const cleanRef = transferReference.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid contact email address.');
      return;
    }
    if (cleanSender && !isValidEmail(cleanSender)) {
      setError('Sender Payoneer email does not look valid.');
      return;
    }
    if (cleanRef.length < 4) {
      setError(
        'Please enter the Payoneer Transaction ID or payment reference (at least 4 characters).'
      );
      return;
    }
    if (!confirmedTransfer) {
      setError(
        'Please confirm that you have completed the payment via the Payoneer link.'
      );
      return;
    }

    const order: PaymentOrder = {
      id: pendingOrderId,
      createdAt: new Date().toISOString(),
      buyerName: cleanName.slice(0, 120),
      buyerEmail: cleanEmail.slice(0, 160),
      senderPayoneerEmail: cleanSender.slice(0, 160),
      transferReference: cleanRef.slice(0, 80),
      transferDate: transferDate || new Date().toISOString().slice(0, 10),
      notes: notes.trim().slice(0, 400),
      items: cartLines.map((line) => ({
        appId: line.app.id,
        name: line.app.name,
        planName: line.planName,
        unitPriceUsd: line.unitPrice,
        quantity: line.item.quantity,
      })),
      totalUsd: subtotalUsd,
      status: 'Pending verification',
      paymentMethod,
    };

    onPlaceOrder(order);
    setSubmittedOrder(order);
    setBuyerName('');
    setBuyerEmail('');
    setSenderPayoneerEmail('');
    setTransferReference('');
    setNotes('');
    setConfirmedTransfer(false);
    setStep('done');
  };

  const handleDownloadReceipt = (order: PaymentOrder) => {
    const lines = [
      'HALFMIND — PAYONEER ORDER RECEIPT',
      `Order ID: ${order.id}`,
      `Status: ${order.status}`,
      `Date: ${order.createdAt}`,
      `Buyer: ${order.buyerName} (${order.buyerEmail})`,
      `Payment Method: ${order.paymentMethod}`,
      `Transfer Reference: ${order.transferReference}`,
      `Transfer Date: ${order.transferDate}`,
      '',
      'ITEMS:',
      ...order.items.map(
        (item) =>
          `- ${item.name} (${item.planName}) x${item.quantity} @ ${formatDollar(item.unitPriceUsd)} = ${formatDollar(item.unitPriceUsd * item.quantity)}`
      ),
      '',
      `TOTAL DUE / SENT: ${formatDollar(order.totalUsd)} USD`,
    ];
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${order.id}-receipt.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const bankRows: { label: string; value: string }[] = [
    { label: 'Account holder', value: bankDetails.accountHolder },
    { label: 'Payoneer email', value: bankDetails.payoneerEmail },
    { label: 'Bank name', value: bankDetails.bankName },
    { label: 'Routing / ABA', value: bankDetails.routingNumber },
    { label: 'Account number / IBAN', value: bankDetails.accountNumber },
    { label: 'SWIFT / BIC', value: bankDetails.swiftBic },
    {
      label: 'Account type & currency',
      value: `${bankDetails.accountType} · ${bankDetails.currency}`,
    },
    { label: 'Bank address', value: bankDetails.bankAddress },
  ].filter((r) => r.value.trim().length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5F6168] hover:bg-[#F3F3F0] hover:text-[#0E0E10] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-semibold text-[#0E0E10]"
            >
              {step === 'cart'
                ? `Cart (${cartLines.reduce((s, l) => s + l.item.quantity, 0)})`
                : step === 'checkout'
                  ? 'Payoneer Checkout'
                  : 'Order Submitted'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#5F6168] hover:bg-[#F3F3F0] hover:text-[#0E0E10] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'cart' && (
            <>
              {cartLines.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-16 text-center">
                  <Building2
                    className="h-7 w-7 text-[#8A8D94]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-display text-lg font-semibold text-[#0E0E10]">
                    Your cart is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#5F6168]">
                    Add any paid AI app or plan at 50% off official pricing to
                    check out via your Payoneer payment link.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-md bg-[#0E0E10] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Browse apps
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#EFEFEC] border-y border-[#E5E5E2]">
                  {cartLines.map(({ key, app, item, planName, unitPrice, lineTotal }) => (
                    <div
                      key={key}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <AppMonogram
                          initials={app.initials}
                          tone={app.accentTone}
                          size="sm"
                          website={app.website}
                          name={app.name}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#0E0E10]">
                            {app.name}
                          </p>
                          <p className="text-xs text-[#6B6E76]">
                            {planName} ·{' '}
                            <span className="font-mono tabular-nums">
                              {formatDollar(unitPrice)}/mo
                            </span>
                          </p>
                          <div className="mt-2.5 inline-flex items-center rounded-md border border-[#E0E0DC]">
                            <button
                              type="button"
                              aria-label={`Decrease ${app.name} ${planName} quantity`}
                              onClick={() =>
                                onUpdateQty(
                                  app.id,
                                  Math.max(1, item.quantity - 1),
                                  item.planId
                                )
                              }
                              className="inline-flex h-7 w-7 items-center justify-center text-[#4B4D54] hover:bg-[#F3F3F0] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-medium text-[#0E0E10] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${app.name} ${planName} quantity`}
                              onClick={() =>
                                onUpdateQty(
                                  app.id,
                                  Math.min(99, item.quantity + 1),
                                  item.planId
                                )
                              }
                              className="inline-flex h-7 w-7 items-center justify-center text-[#4B4D54] hover:bg-[#F3F3F0] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3 shrink-0">
                        <span className="font-mono text-sm font-medium text-[#0E0E10] tabular-nums">
                          {formatDollar(lineTotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(app.id, item.planId)}
                          aria-label={`Remove ${app.name} ${planName}`}
                          className="inline-flex items-center gap-1 text-xs text-[#787B82] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="payoneer-checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-6"
            >
              {/* Order Summary Reference */}
              <div className="rounded-lg border border-[#E5E5E2] bg-[#FAF9F7] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#5F6168]">
                      Order reference (include in Payoneer note)
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#0E0E10] tabular-nums">
                      {pendingOrderId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('orderId', pendingOrderId)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
                  >
                    {copiedField === 'orderId' ? (
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedField === 'orderId' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#E5E5E2] pt-3 text-sm">
                  <span className="text-[#5F6168]">Amount to send</span>
                  <span className="font-mono text-base font-semibold text-[#1D4ED8] tabular-nums">
                    {formatDollar(subtotalUsd)} {bankDetails.currency}
                  </span>
                </div>
              </div>

              {/* Payoneer Payment Link & QR Code */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#0E0E10]">
                    1. Pay via Payoneer link or QR code
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBankSettings();
                    }}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Edit link
                  </button>
                </div>

                {!bankConfigured ? (
                  <div className="mt-3 rounded-lg border border-[#F2D9B3] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#78350F]">
                    <p className="font-semibold">
                      Payoneer payment link has not been configured yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBankSettings();
                      }}
                      className="mt-3 inline-flex h-8 items-center rounded-md bg-[#0E0E10] px-3 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      Configure Payoneer link
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-[#E5E5E2] bg-white p-5">
                    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                      {isDefaultLink && (
                        <div className="shrink-0 overflow-hidden rounded-lg border border-[#E5E5E2] bg-white p-2">
                          <img
                            src={PAYONEER_QR_IMAGE_SRC}
                            alt="Payoneer payment QR code"
                            referrerPolicy="no-referrer"
                            className="h-32 w-32 object-contain"
                          />
                        </div>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                        {bankDetails.accountHolder && (
                          <p className="text-xs text-[#5F6168]">
                            Pay to{' '}
                            <span className="font-medium text-[#0E0E10]">
                              {bankDetails.accountHolder}
                            </span>
                            {' · '}
                            {bankDetails.currency}
                          </p>
                        )}

                        <a
                          href={safePaymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] sm:w-auto"
                        >
                          Open Payoneer payment link
                          <ExternalLink className="h-4 w-4 shrink-0" />
                        </a>

                        <div className="mt-2.5 flex w-full items-center gap-2">
                          <code className="min-w-0 flex-1 truncate rounded border border-[#E5E5E2] bg-[#FAF9F7] px-2.5 py-1.5 font-mono text-[11px] text-[#4B4D54]">
                            {safePaymentUrl}
                          </code>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy('payoneerLink', safePaymentUrl)
                            }
                            aria-label="Copy Payoneer payment link"
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
                          >
                            {copiedField === 'payoneerLink' ? (
                              <Check className="h-3.5 w-3.5 text-[#15803D]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedField === 'payoneerLink' ? 'Copied' : 'Copy'}
                          </button>
                        </div>

                        {bankDetails.instructions.trim() && (
                          <p className="mt-3 text-xs leading-relaxed text-[#5F6168]">
                            {bankDetails.instructions}
                          </p>
                        )}
                      </div>
                    </div>

                    {bankRows.length > 0 && bankDetails.bankName && (
                      <dl className="mt-4 divide-y divide-[#F0F0EC] border-t border-[#E5E5E2] pt-2 text-xs">
                        {bankRows.map((row) => (
                          <div
                            key={row.label}
                            className="flex items-center justify-between gap-3 py-2"
                          >
                            <div className="min-w-0">
                              <dt className="text-[#6B6E76]">{row.label}</dt>
                              <dd className="mt-0.5 break-all font-mono text-xs font-medium text-[#0E0E10]">
                                {row.value}
                              </dd>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(row.label, row.value)}
                              aria-label={`Copy ${row.label}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#6B6E76] hover:bg-[#F3F3F0] hover:text-[#0E0E10] cursor-pointer"
                            >
                              {copiedField === row.label ? (
                                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                )}
              </div>

              {/* Buyer Confirmation Form */}
              <div className="space-y-4 border-t border-[#E5E5E2] pt-5">
                <h3 className="text-sm font-semibold text-[#0E0E10]">
                  2. Submit your payment details
                </h3>

                {error && (
                  <p
                    role="alert"
                    className="rounded-md border border-[#F1D0D0] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
                  >
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      Full name *
                    </span>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      Contact email *
                    </span>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      Payment method
                    </span>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as
                            | 'Payoneer Bank Transfer'
                            | 'Payoneer Payment Request'
                        )
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] bg-white px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="Payoneer Bank Transfer">
                        Payoneer Bank Transfer
                      </option>
                      <option value="Payoneer Payment Request">
                        Payoneer Payment Request
                      </option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      Transfer date
                    </span>
                    <input
                      type="date"
                      value={transferDate}
                      onChange={(e) => setTransferDate(e.target.value)}
                      className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-[#0E0E10]">
                    Payoneer Transaction ID / Bank Reference *
                  </span>
                  <input
                    type="text"
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder="e.g. TXN-98412035 or wire reference"
                    className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] px-3 font-mono text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#0E0E10]">
                    Sender Payoneer email (optional)
                  </span>
                  <input
                    type="email"
                    value={senderPayoneerEmail}
                    onChange={(e) => setSenderPayoneerEmail(e.target.value)}
                    placeholder="Matches your Payoneer sender account"
                    className="mt-1 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#0E0E10]">
                    Notes (optional)
                  </span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery email or activation note"
                    className="mt-1 w-full rounded-md border border-[#D8D8D4] px-3 py-2 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </label>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#3D3F45] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmedTransfer}
                    onChange={(e) => setConfirmedTransfer(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D8D8D4] accent-[#1D4ED8]"
                  />
                  <span>
                    I have completed the payment of{' '}
                    <strong className="font-mono text-[#0E0E10]">
                      {formatDollar(subtotalUsd)}
                    </strong>{' '}
                    via the Payoneer link and understand this order stays marked{' '}
                    <strong>Pending verification</strong> until payment clears.
                  </span>
                </label>
              </div>
            </form>
          )}

          {step === 'done' && submittedOrder && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#D7E4D8] bg-[#F5F9F5] p-5">
                <p className="text-xs font-medium text-[#166534]">
                  Order recorded · Pending verification
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-[#0E0E10]">
                  {submittedOrder.id}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#3D3F45]">
                  Thank you, {submittedOrder.buyerName}. We saved your Payoneer
                  payment reference{' '}
                  <span className="font-mono font-medium text-[#0E0E10]">
                    {submittedOrder.transferReference}
                  </span>{' '}
                  for{' '}
                  <span className="font-mono font-medium text-[#0E0E10]">
                    {formatDollar(submittedOrder.totalUsd)}
                  </span>
                  . Once verified in your Payoneer account, the order can be
                  marked Verified inside Orders.
                </p>
              </div>

              <div className="divide-y divide-[#EFEFEC] rounded-lg border border-[#E5E5E2] px-4 text-sm">
                {submittedOrder.items.map((item) => (
                  <div
                    key={`${item.appId}::${item.planName}`}
                    className="flex items-center justify-between py-3"
                  >
                    <span className="text-[#0E0E10]">
                      {item.name} ({item.planName}) × {item.quantity}
                    </span>
                    <span className="font-mono text-xs text-[#0E0E10] tabular-nums">
                      {formatDollar(item.unitPriceUsd * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3 font-semibold">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatDollar(submittedOrder.totalUsd)} USD
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownloadReceipt(submittedOrder)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-4 text-sm font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="inline-flex h-10 items-center rounded-md bg-[#0E0E10] px-4 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  View orders
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {step === 'cart' && cartLines.length > 0 && (
          <div className="border-t border-[#E5E5E2] bg-[#FAF9F7] px-6 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5F6168]">Total (50% catalog rates)</span>
              <span className="font-mono text-lg font-semibold text-[#0E0E10] tabular-nums">
                {formatDollar(subtotalUsd)} USD
              </span>
            </div>
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="mt-4 flex h-11 w-full items-center justify-center rounded-md bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer"
            >
              Checkout with Payoneer
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="border-t border-[#E5E5E2] bg-[#FAF9F7] px-6 py-4">
            <button
              type="submit"
              form="payoneer-checkout-form"
              className="flex h-11 w-full items-center justify-center rounded-md bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer"
            >
              Submit payment reference ({formatDollar(subtotalUsd)})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
