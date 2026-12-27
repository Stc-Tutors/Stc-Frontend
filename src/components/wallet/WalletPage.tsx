"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/datetime";
import { formatMoney } from "@/lib/money";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Wallet as WalletIcon, PlusCircle, History, ShieldAlert } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { GetMyWalletOverviewAction, TopUpWalletAction, type WalletOverview } from "@/server/wallet";
import { unwrap, useCachedQuery } from "@/lib/client-cache";
import { VerifyPaymentAction } from "@/server/payment";
import { WALLET_TRANSACTION_REASON_LABELS, WalletTransactionType } from "@/types/wallet";
import { FilePenaltyAppealAction } from "@/server/penalty";
import { GetMyPenaltyChargesAction } from "@/reads/penalty";
import {
  STUDENT_PENALTY_TYPE_LABELS,
  StudentPenaltyAppealStatus,
  StudentPenaltyChargeStatus,
  type StudentPenaltyCharge,
} from "@/types/penalty";
import { LocalPriceNote } from "@/components/local-price-note";
import { createCheckout } from "@/lib/checkout";
import { GetExchangeRatesAction, type ExchangeRatesData } from "@/reads/exchange-rates";
import { resolvePayCurrency } from "@/lib/pay-currency";
import { getRememberedResidence } from "@/lib/display-currency";

// How long to keep asking Paystack whether a payment that hasn't settled yet
// (bank transfer / USSD confirm after the popup closes) has gone through.
const CONFIRM_ATTEMPTS = 8;
const CONFIRM_INTERVAL_MS = 3000;

export default function WalletPage() {
  // Cached: reopening the page shows the last known balance instantly and
  // refreshes behind it, and it refetches by itself the moment the server
  // reports a wallet change (the `wallet` invalidation from RealtimeSync -
  // sent when Paystack's webhook lands) instead of waiting for a manual reload.
  const { data, error, isLoading, refresh } = useCachedQuery<WalletOverview>(
    "wallet",
    async () => (await unwrap(GetMyWalletOverviewAction())) ?? { balances: [], transactions: [] },
    { ttl: 20_000, tags: ["wallet"] }
  );
  const balances = data?.balances ?? [];
  const transactions = data?.transactions ?? [];
  const [topUpAmount, setTopUpAmount] = useState("");
  const [isToppingUp, setIsToppingUp] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (error) ToastError(`Couldn't load your wallet: ${error.message}`);
  }, [error]);

  const primaryBalance = balances[0];

  // A wallet balance is held per currency and never converts into another - so a top-up is made in the currency the
  // family pays in (by default the one their country is charged in), chosen from what the payment gateways collect.
  const [exchange, setExchange] = useState<ExchangeRatesData | null>(null);
  useEffect(() => {
    GetExchangeRatesAction().then(([res]) => {
      if (res?.data) setExchange(res.data);
    });
  }, []);
  const [topUpCurrency, setTopUpCurrency] = useState("");
  const collectibleCurrencies = exchange?.collectibleCurrencies?.length ? exchange.collectibleCurrencies : ["NGN"];
  const payCurrency =
    topUpCurrency || (exchange ? resolvePayCurrency(exchange, getRememberedResidence()) : primaryBalance?.currency ?? "NGN");

  // Paystack's own popup reporting success isn't the same as the wallet having
  // been credited: the server confirms with Paystack and only then credits. That
  // answer is what decides what the person is told (previously "topped up
  // successfully" was announced unconditionally and whatever verify returned was
  // ignored, so a payment still settling looked like a top-up that never arrived).
  const confirmTopUp = async (reference: string) => {
    setConfirming(true);
    try {
      for (let attempt = 0; attempt < CONFIRM_ATTEMPTS && mounted.current; attempt++) {
        const [res] = await VerifyPaymentAction(reference);
        if (res?.data?.status === "COMPLETED") {
          await refresh();
          ToastSuccess("Wallet topped up successfully");
          return;
        }
        if (res?.data?.status === "FAILED") {
          ToastError("That payment didn't go through, so nothing was added to your wallet.");
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, CONFIRM_INTERVAL_MS));
      }
      // Still unconfirmed - it may yet settle. The server pushes an update to
      // this page when it does, so say that instead of implying a failure.
      ToastSuccess("Payment received - your balance will update here as soon as it's confirmed.");
    } finally {
      if (mounted.current) setConfirming(false);
    }
  };

  const handleTopUp = async () => {
    const amount = Number(topUpAmount);
    if (!amount || amount <= 0) {
      ToastError("Enter a valid top-up amount");
      return;
    }
    setIsToppingUp(true);
    try {
      const [res, error] = await TopUpWalletAction(amount, payCurrency);
      if (error || !res?.data) {
        ToastError(error || "Couldn't start the top-up");
        return;
      }
      const popup = await createCheckout(res.data);
      popup.resumeTransaction(res.data.access_code, {
        onSuccess: () => {
          setTopUpAmount("");
          void confirmTopUp(res.data!.reference);
        },
        onCancel: () => {
          ToastError("Top-up was not completed.");
        },
        onError: (error) => {
          ToastError(error?.message || "Top-up failed. Please try again.");
        },
      });
    } finally {
      setIsToppingUp(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Wallet</h1>
        <p className="text-sm text-gray-500">
          Credit from missed-class refunds and top-ups, spendable toward any future payment.
        </p>
        {confirming && (
          <p role="status" className="mt-2 text-sm text-blue-600">
            Confirming your payment...
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <Card className="flex-row items-center p-4 gap-4">
            <p className="text-sm text-gray-500">Loading...</p>
          </Card>
        ) : error && !data ? (
          <Card className="flex-row flex-wrap items-center justify-between p-4 gap-4">
            <p className="text-sm text-red-600">We couldn&apos;t load your balance. This is not a zero balance.</p>
            <Button variant="outline" size="sm" onClick={() => refresh()}>Retry</Button>
          </Card>
        ) : balances.length === 0 ? (
          <StatCard title="Wallet Balance" value={formatMoney(0, "NGN")} />
        ) : (
          balances.map((b) => (
            <StatCard key={b.currency} title={`${b.currency} Balance`} value={formatMoney(b.balance, b.currency)} note={<LocalPriceNote variant="short" amount={b.balance} currency={b.currency} className="block text-xs text-gray-500" />} />
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5" /> Top up your wallet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2 max-w-md">
            {collectibleCurrencies.length > 1 && (
              <select
                value={payCurrency}
                onChange={(e) => setTopUpCurrency(e.target.value)}
                aria-label="Currency to top up in"
                className="border border-input rounded-md px-3 py-2 text-sm bg-background"
              >
                {collectibleCurrencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
            <Input
              type="number"
              min={1}
              placeholder="Amount"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
            />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={!topUpAmount || isToppingUp}>{isToppingUp ? "Starting..." : "Top up"}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm wallet top-up</AlertDialogTitle>
                  <AlertDialogDescription>
                    You&apos;ll be taken to our secure checkout to add{" "}
                    {formatMoney(Number(topUpAmount) || 0, payCurrency)} to your {payCurrency} wallet balance.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleTopUp}>Continue to payment</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Each currency has its own balance. A balance can only pay a price in the same currency - it is never converted
            - so top up in the currency you pay in.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" /> Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-gray-500 py-4">Loading...</p>
          ) : transactions.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No wallet activity yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-sm text-gray-500">
                    <th className="py-2 px-4">Date</th>
                    <th className="py-2 px-4">Description</th>
                    <th className="py-2 px-4">Amount</th>
                    <th className="py-2 px-4">Balance After</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id} className="border-b text-sm">
                      <td className="py-2 px-4">{formatDate(t.createdAt)}</td>
                      <td className="py-2 px-4">{t.description || WALLET_TRANSACTION_REASON_LABELS[t.reason]}</td>
                      <td
                        className={`py-2 px-4 font-medium ${
                          t.type === WalletTransactionType.CREDIT ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {t.type === WalletTransactionType.CREDIT ? "+" : "-"}
                        {formatMoney(t.amount, t.currency)}
                        <LocalPriceNote variant="short" amount={t.amount} currency={t.currency} className="block text-xs text-gray-500" />
                      </td>
                      <td className="py-2 px-4">{formatMoney(t.balanceAfter, t.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <PenaltyChargesSection />
    </div>
  );
}

const APPEAL_STATUS_LABELS: Record<StudentPenaltyAppealStatus, string> = {
  [StudentPenaltyAppealStatus.PENDING]: "Appeal pending review",
  [StudentPenaltyAppealStatus.UPHELD]: "Appeal reviewed - charge upheld",
  [StudentPenaltyAppealStatus.GRANTED]: "Appeal granted - refunded",
};

// A no-show/late-cancel/late-reschedule charge against this family - shown
// here (not a separate page) since it's a wallet-affecting event, same
// section a top-up or refund shows in. Only a still-APPLIED, never-appealed
// charge gets the "Dispute this charge" button - see stcbe's
// PenaltyService.fileAppeal for the same one-appeal-per-charge rule.
function PenaltyChargesSection() {
  const [charges, setCharges] = useState<StudentPenaltyCharge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [appealing, setAppealing] = useState<StudentPenaltyCharge | null>(null);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = async () => {
    setIsLoading(true);
    const [res] = await GetMyPenaltyChargesAction();
    setCharges(res?.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    queueMicrotask(() => {
      load();
    });
  }, []);

  const handleFileAppeal = async () => {
    if (!appealing || !reason.trim()) return;
    setIsSubmitting(true);
    const [, error] = await FilePenaltyAppealAction(appealing.id, reason.trim());
    setIsSubmitting(false);
    if (error) {
      ToastError(error);
      return;
    }
    ToastSuccess("Appeal filed - our team will review it and let you know the outcome.");
    setAppealing(null);
    setReason("");
    load();
  };

  if (!isLoading && charges.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" /> No-show &amp; Late-Change Charges
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-gray-500 py-4">Loading...</p>
        ) : (
          <div className="space-y-3">
            {charges.map((c) => (
              <div key={c.id} className="border rounded-md p-3 text-sm flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {STUDENT_PENALTY_TYPE_LABELS[c.type]} - {formatMoney(c.forfeitedAmount, c.currency)} forfeited
                  </p>
                  <p className="text-xs text-gray-500">{formatDate(c.createdAt)}</p>
                  {c.appealStatus && (
                    <p className="text-xs text-blue-600 mt-1">
                      {APPEAL_STATUS_LABELS[c.appealStatus]}
                      {c.appealResolutionNote ? ` - ${c.appealResolutionNote}` : ""}
                    </p>
                  )}
                </div>
                {c.status === StudentPenaltyChargeStatus.APPLIED && !c.appealStatus && (
                  <Button variant="outline" size="sm" onClick={() => setAppealing(c)}>
                    Dispute this charge
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!appealing} onOpenChange={(open) => !open && setAppealing(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dispute this charge</AlertDialogTitle>
            <AlertDialogDescription>
              Tell us why you think this{" "}
              {appealing ? STUDENT_PENALTY_TYPE_LABELS[appealing.type].toLowerCase() : ""} charge shouldn&apos;t
              apply. Our team will review it and, if you&apos;re right, refund the forfeited amount to your wallet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="What happened?"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm min-h-[6rem]"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setReason("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleFileAppeal} disabled={!reason.trim() || isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit appeal"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

function StatCard({ title, value, note }: { title: string; value: string; note?: React.ReactNode }) {
  return (
    <Card className="flex-row items-center p-4 gap-4">
      <div className="p-3 rounded-lg bg-emerald-100 text-emerald-600">
        <WalletIcon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xl font-semibold">{value}</p>
        {note}
        <p className="text-sm text-gray-500">{title}</p>
      </div>
    </Card>
  );
}
