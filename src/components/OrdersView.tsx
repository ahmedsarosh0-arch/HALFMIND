import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Download,
  Trash2,
  XCircle,
} from 'lucide-react';
import { formatDollar } from '../data/officialPricing';
import type {
  OrderStatus,
  PayoneerBankDetails,
  PaymentOrder,
} from '../types';
import {
  DEFAULT_PAYONEER_LINK,
  PAYONEER_QR_IMAGE_SRC,
  isPayoneerConfigured,
  isValidEmail,
  safeCsvCell,
  sanitizeHttpUrl,
} from '../utils/payment';

interface OrdersViewProps {
  orders: PaymentOrder[];
  bankDetails: PayoneerBankDetails;
  initialTab?: 'orders' | 'bank';
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onSaveBankDetails: (details: PayoneerBankDetails) => void;
  onBrowseDirectory: () => void;
}

export function OrdersView({
  orders,
  bankDetails,
  initialTab = 'orders',
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveBankDetails,
  onBrowseDirectory,
}: OrdersViewProps) {
  const [tab, setTab] = useState<'orders' | 'bank'>(initialTab);
  const [draft, setDraft] = useState<PayoneerBankDetails>(bankDetails);
  const [formError, setFormError] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const bankConfigured = isPayoneerConfigured(bankDetails);

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (draft.payoneerEmail.trim() && !isValidEmail(draft.payoneerEmail)) {
      setFormError('Please enter a valid Payoneer email address.');
      return;
    }

    let normalizedPaymentUrl = '';
    if (draft.paymentRequestUrl.trim()) {
      const validUrl = sanitizeHttpUrl(draft.paymentRequestUrl);
      if (!validUrl) {
        setFormError(
          'Payment Request URL must start with https:// or http://.'
        );
        return;
      }
      normalizedPaymentUrl = validUrl;
    }

    const nextDetails: PayoneerBankDetails = {
      ...draft,
      accountHolder: draft.accountHolder.trim(),
      payoneerEmail: draft.payoneerEmail.trim(),
      bankName: draft.bankName.trim(),
      routingNumber: draft.routingNumber.trim(),
      accountNumber: draft.accountNumber.trim(),
      swiftBic: draft.swiftBic.trim(),
      bankAddress: draft.bankAddress.trim(),
      paymentRequestUrl: normalizedPaymentUrl,
      instructions: draft.instructions.trim(),
    };

    if (!isPayoneerConfigured(nextDetails)) {
      setFormError(
        'Enter a valid Payoneer payment link URL (or your Payoneer email).'
      );
      return;
    }

    setDraft(nextDetails);
    onSaveBankDetails(nextDetails);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2200);
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Order ID',
      'Status',
      'Date',
      'Buyer Name',
      'Buyer Email',
      'Sender Payoneer Email',
      'Method',
      'Transfer Reference',
      'Items',
      'Total USD',
    ];
    const rows = orders.map((order) => [
      order.id,
      order.status,
      order.createdAt,
      order.buyerName,
      order.buyerEmail,
      order.senderPayoneerEmail,
      order.paymentMethod,
      order.transferReference,
      order.items.map((i) => `${i.name} x${i.quantity}`).join('; '),
      order.totalUsd.toFixed(2),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(safeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'halfmind-payoneer-orders.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const verifiedTotal = orders
    .filter((o) => o.status === 'Verified')
    .reduce((sum, o) => sum + o.totalUsd, 0);
  const pendingCount = orders.filter(
    (o) => o.status === 'Pending verification'
  ).length;

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#5F6168]">
            Payoneer Collection & Reconciliation
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl">
            Orders & Payoneer payment link
          </h1>
          <p className="mt-2 text-sm text-[#4B4D54]">
            Manage your Payoneer payment link and QR code so buyers can pay
            directly, then verify incoming transaction references here.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Orders and settings"
          className="inline-flex self-start rounded-md bg-[#F3F3F0] p-0.5 sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            onClick={() => setTab('orders')}
            className={`h-9 rounded px-4 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
              tab === 'orders'
                ? 'bg-white text-[#0E0E10] shadow-xs'
                : 'text-[#5F6168] hover:text-[#0E0E10]'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bank'}
            onClick={() => setTab('bank')}
            className={`h-9 rounded px-4 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              tab === 'bank'
                ? 'bg-white text-[#0E0E10] shadow-xs'
                : 'text-[#5F6168] hover:text-[#0E0E10]'
            }`}
          >
            Payoneer Payment Link
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <dl className="mt-8 grid grid-cols-1 gap-6 border-y border-[#E5E5E2] py-5 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-[#5F6168]">Active payment method</dt>
          <dd className="mt-1 text-sm font-semibold text-[#0E0E10]">
            {bankConfigured
              ? `Payoneer Payment Link · ${bankDetails.currency}`
              : 'Not configured yet'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5F6168]">Pending verification</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10] tabular-nums">
            {pendingCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5F6168]">Verified received</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#1D4ED8] tabular-nums">
            {formatDollar(verifiedTotal)}
          </dd>
        </div>
      </dl>

      {tab === 'orders' ? (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-xs text-[#5F6168]">
              Orders stay <strong className="text-[#0E0E10]">Pending verification</strong>{' '}
              until you confirm funds arrived in your Payoneer account.
            </p>
            {orders.length > 0 && (
              <button
                type="button"
                onClick={handleExportOrdersCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-3.5 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-[#0E0E10]">
                No Payoneer orders yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6168]">
                {bankConfigured
                  ? 'Add any paid app to your cart and submit a payment reference to record an order.'
                  : 'First add your Payoneer payment link, then buyers can check out from the directory.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {!bankConfigured && (
                  <button
                    type="button"
                    onClick={() => setTab('bank')}
                    className="rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                  >
                    Set up Payoneer link
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBrowseDirectory}
                  className="rounded-md border border-[#D8D8D4] bg-white px-4 py-2 text-sm font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
                >
                  Browse directory
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E5E5E2]">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E5E2] bg-[#FAF9F7] text-xs font-medium text-[#5F6168]">
                    <th className="py-3 pl-4 pr-3 font-medium">Order / Buyer</th>
                    <th className="px-3 py-3 font-medium">Reference</th>
                    <th className="px-3 py-3 font-medium">Items</th>
                    <th className="px-3 py-3 font-medium text-right">Total</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="py-3 pl-3 pr-4 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEC] bg-white text-sm">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-top hover:bg-[#FAF9F7]">
                      <td className="py-3.5 pl-4 pr-3">
                        <p className="font-mono text-xs font-semibold text-[#0E0E10]">
                          {order.id}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-[#0E0E10]">
                          {order.buyerName}
                        </p>
                        <p className="text-xs text-[#6B6E76]">
                          {order.buyerEmail}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-xs">
                        <p className="font-mono font-medium text-[#0E0E10]">
                          {order.transferReference}
                        </p>
                        <p className="mt-0.5 text-[#6B6E76]">
                          {order.paymentMethod}
                        </p>
                        <p className="text-[#787B82]">{order.transferDate}</p>
                      </td>
                      <td className="max-w-[220px] px-3 py-3.5 text-xs text-[#3D3F45]">
                        {order.items.map((item) => (
                          <div key={item.appId} className="truncate">
                            {item.name} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-sm font-semibold text-[#0E0E10] tabular-nums whitespace-nowrap">
                        {formatDollar(order.totalUsd)}
                      </td>
                      <td className="px-3 py-3.5 text-xs whitespace-nowrap">
                        {order.status === 'Verified' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#166534]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        ) : order.status === 'Cancelled' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#991B1B]">
                            <XCircle className="h-3.5 w-3.5" />
                            Cancelled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#92400E]">
                            <Clock className="h-3.5 w-3.5" />
                            Pending verification
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 pr-4">
                        <div className="flex items-center justify-end gap-2">
                          {order.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateOrderStatus(order.id, 'Verified')
                              }
                              className="h-8 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] hover:border-[#166534] hover:text-[#166534] cursor-pointer whitespace-nowrap"
                            >
                              Verify
                            </button>
                          )}
                          {order.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateOrderStatus(order.id, 'Cancelled')
                              }
                              className="h-8 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#5F6168] hover:border-[#991B1B] hover:text-[#991B1B] cursor-pointer whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`Delete order ${order.id}`}
                            onClick={() => onDeleteOrder(order.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#787B82] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSaveBank}
          className="mt-8 max-w-2xl space-y-5 rounded-xl border border-[#E5E5E2] bg-white p-6 sm:p-8"
        >
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0E0E10]">
              Payoneer Payment Link & QR Code
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5F6168]">
              Buyers scan this QR code or open your Payoneer payment link at
              checkout, then submit their Payoneer transaction reference for
              manual verification.
            </p>
          </div>

          {draft.paymentRequestUrl === DEFAULT_PAYONEER_LINK && (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-[#E5E5E2] bg-[#FAF9F7] p-4 sm:flex-row">
              <div className="shrink-0 rounded-md border border-[#E5E5E2] bg-white p-2">
                <img
                  src={PAYONEER_QR_IMAGE_SRC}
                  alt="Active Payoneer payment QR code"
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 object-contain"
                />
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-sm font-medium text-[#0E0E10]">
                  Active QR code linked to checkout
                </p>
                <p className="mt-1 break-all font-mono text-[11px] text-[#5F6168]">
                  {DEFAULT_PAYONEER_LINK}
                </p>
              </div>
            </div>
          )}

          {formError && (
            <p
              role="alert"
              className="rounded-md border border-[#F1D0D0] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
            >
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-[#0E0E10]">
                Payee name
              </span>
              <input
                type="text"
                value={draft.accountHolder}
                onChange={(e) =>
                  setDraft({ ...draft, accountHolder: e.target.value })
                }
                placeholder="Your name"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#0E0E10]">
                Currency
              </span>
              <select
                value={draft.currency}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    currency: e.target.value as 'USD' | 'EUR' | 'GBP',
                  })
                }
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] bg-white px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#0E0E10]">
              Payoneer Payment Link URL *
            </span>
            <input
              type="url"
              value={draft.paymentRequestUrl}
              onChange={(e) =>
                setDraft({ ...draft, paymentRequestUrl: e.target.value })
              }
              placeholder="https://link.payoneer.com/..."
              className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 font-mono text-xs text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#0E0E10]">
              Buyer checkout instructions
            </span>
            <textarea
              rows={2}
              value={draft.instructions}
              onChange={(e) =>
                setDraft({ ...draft, instructions: e.target.value })
              }
              className="mt-1.5 w-full rounded-md border border-[#D8D8D4] px-3 py-2 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E2] pt-4">
            {savedFlag && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#166534]">
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
            <button
              type="submit"
              className="h-10 rounded-md bg-[#1D4ED8] px-5 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Save Payoneer link
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
