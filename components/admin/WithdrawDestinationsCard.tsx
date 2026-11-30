"use client";

import {
  useGetUserWithdrawDestinationsQuery,
  useUpdateUserWithdrawDestinationMutation,
} from "@/redux/features/admin/adminUsersApi";
import { useState } from "react";
import toast from "react-hot-toast";

const methods = [
  { network: "BINANCE_PAY", label: "Binance Pay ID / UID" },
  { network: "TRC20", label: "TRC20 wallet address" },
] as const;

type Network = (typeof methods)[number]["network"];

export default function WithdrawDestinationsCard({ id }: { id: string }) {
  const { currentData, isError, refetch } = useGetUserWithdrawDestinationsQuery(id);
  const [update, { isLoading }] = useUpdateUserWithdrawDestinationMutation();
  const [drafts, setDrafts] = useState<Partial<Record<Network, string>>>({});

  async function save(network: Network, destination: string) {
    try {
      await update({ id, network, destination }).unwrap();
      toast.success("Withdrawal destination updated");
    } catch (error) {
      const details = (error as { data?: { message?: string; error?: string } }).data;
      toast.error(details?.message || details?.error || "Could not update destination");
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-white/10 bg-white/5 p-4">
      <h2 className="font-semibold">Withdrawal destinations</h2>
      {isError ? (
        <button type="button" onClick={() => refetch()} className="text-sm text-emerald-300">
          Could not load destinations. Retry
        </button>
      ) : !currentData ? (
        <p role="status" className="text-sm">Loading destinations…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {methods.map(({ network, label }) => {
            const saved = currentData.destinations[network];
            const draft = drafts[network] ?? saved ?? "";
            return (
              <form
                key={network}
                className="space-y-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (saved && draft.trim() && draft.trim() !== saved) {
                    void save(network, draft.trim());
                  }
                }}
              >
                <label htmlFor={network} className="block text-sm">{label}</label>
                {saved ? (
                  <>
                    <input
                      id={network}
                      value={draft}
                      onChange={(event) => setDrafts({ ...drafts, [network]: event.target.value })}
                      maxLength={network === "TRC20" ? 34 : 32}
                      autoComplete="off"
                      spellCheck={false}
                      required
                      className="w-full rounded-lg border border-white/10 bg-black/25 p-2 font-mono text-sm"
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !draft.trim() || draft.trim() === saved}
                      className="rounded-lg bg-emerald-500 px-3 py-2 text-sm text-neutral-950 disabled:opacity-50"
                    >
                      Update destination
                    </button>
                  </>
                ) : (
                  <p id={network} className="text-sm text-white/60">Pending user setup</p>
                )}
              </form>
            );
          })}
        </div>
      )}
    </section>
  );
}
