import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { motion } from "motion/react";
import { useState } from "react";
import type { Response } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetResponses, useIsCallerAdmin } from "../hooks/useQueries";

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleString();
}

export default function AdminPage() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const { actor } = useActor();

  const {
    data: isAdmin,
    isLoading: checkingAdmin,
    refetch: refetchAdmin,
  } = useIsCallerAdmin();
  const { data: responses, isLoading: loadingResponses } = useGetResponses();

  const [secretInput, setSecretInput] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState("");

  async function handleClaimAdmin() {
    if (!actor || !secretInput.trim()) return;
    setClaiming(true);
    setClaimError("");
    try {
      const success = await actor.claimAdmin(secretInput.trim());
      if (success) {
        await refetchAdmin();
      } else {
        setClaimError(
          "Incorrect token. Make sure you copy it exactly from the Caffeine dashboard.",
        );
      }
    } catch {
      setClaimError("Something went wrong. Please try again.");
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(160deg, #FFE8EF 0%, #FFD6E7 35%, #FFF5F7 100%)",
      }}
    >
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <a
            href="/"
            data-ocid="nav.link"
            className="font-body text-sm text-pink-400 hover:text-pink-600 transition-colors mb-4 inline-block"
          >
            ← Back to invitation
          </a>
          <h1 className="font-script text-4xl text-pink-500">Admin Panel</h1>
          <p className="font-body text-sm text-muted-foreground mt-1">
            View all game night responses 🎮
          </p>
        </motion.div>

        {/* Auth section */}
        {!isLoggedIn ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-soft border border-pink-100 text-center"
          >
            <p className="font-body text-2xl mb-2">🔐</p>
            <h2 className="font-display font-semibold text-foreground mb-2">
              Admin Login Required
            </h2>
            <p className="font-body text-sm text-muted-foreground mb-6">
              Please log in with Internet Identity to view the responses.
            </p>
            <button
              type="button"
              data-ocid="admin.primary_button"
              onClick={() => login()}
              disabled={isLoggingIn}
              className="px-8 py-3 rounded-full font-body font-semibold text-white text-sm transition-all"
              style={{
                background: "linear-gradient(135deg, #FF6B9D, #E84393)",
                boxShadow: "0 4px 20px rgba(255,107,157,0.4)",
              }}
            >
              {isLoggingIn
                ? "Logging in..."
                : "Login with Internet Identity 💕"}
            </button>
          </motion.div>
        ) : checkingAdmin ? (
          <div data-ocid="admin.loading_state" className="space-y-3">
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        ) : !isAdmin ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="admin.error_state"
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-soft border border-pink-100 text-center"
          >
            <p className="text-4xl mb-3">🔑</p>
            <h2 className="font-display font-semibold text-foreground mb-2">
              Set Up Admin Access
            </h2>
            <p className="font-body text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              Enter your admin token to claim admin access. You can find this
              token in the Caffeine dashboard under your project settings.
            </p>
            <div className="max-w-sm mx-auto space-y-3">
              <input
                type="password"
                data-ocid="admin.input"
                placeholder="Paste your admin token here"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-pink-200 font-body text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white/90"
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleClaimAdmin();
                }}
              />
              {claimError && (
                <p className="font-body text-xs text-red-400">{claimError}</p>
              )}
              <button
                type="button"
                data-ocid="admin.submit_button"
                onClick={() => void handleClaimAdmin()}
                disabled={claiming || !secretInput.trim()}
                className="w-full px-8 py-3 rounded-full font-body font-semibold text-white text-sm transition-all disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #FF6B9D, #E84393)",
                  boxShadow: "0 4px 20px rgba(255,107,157,0.4)",
                }}
              >
                {claiming ? "Verifying..." : "Claim Admin Access"}
              </button>
              <button
                type="button"
                data-ocid="admin.secondary_button"
                onClick={() => clear()}
                className="w-full px-6 py-2.5 rounded-full font-body text-sm border-2 border-pink-300 text-pink-500 hover:bg-pink-50 transition-colors"
              >
                Logout
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Logout button */}
            <div className="flex justify-end mb-4">
              <button
                type="button"
                data-ocid="admin.secondary_button"
                onClick={() => clear()}
                className="px-5 py-2 rounded-full font-body text-sm border border-pink-300 text-pink-500 hover:bg-pink-50 transition-colors"
              >
                Logout
              </button>
            </div>

            {/* Responses */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft border border-pink-100 overflow-hidden">
              <div className="p-6 border-b border-pink-100">
                <h2 className="font-display font-semibold text-foreground">
                  Game Night Responses
                </h2>
                <p className="font-body text-sm text-muted-foreground mt-1">
                  {responses?.length ?? 0} response
                  {responses?.length !== 1 ? "s" : ""} received
                </p>
              </div>

              {loadingResponses ? (
                <div data-ocid="admin.loading_state" className="p-6 space-y-3">
                  {([1, 2, 3] as const).map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-xl" />
                  ))}
                </div>
              ) : !responses || responses.length === 0 ? (
                <div data-ocid="admin.empty_state" className="p-12 text-center">
                  <p className="text-4xl mb-3">🥹</p>
                  <p className="font-body text-muted-foreground">
                    No responses yet
                  </p>
                </div>
              ) : (
                <div data-ocid="admin.table" className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-pink-100 hover:bg-transparent">
                        <TableHead className="font-body text-xs text-muted-foreground">
                          #
                        </TableHead>
                        <TableHead className="font-body text-xs text-muted-foreground">
                          Name
                        </TableHead>
                        <TableHead className="font-body text-xs text-muted-foreground">
                          Game
                        </TableHead>
                        <TableHead className="font-body text-xs text-muted-foreground">
                          Voice Chat
                        </TableHead>
                        <TableHead className="font-body text-xs text-muted-foreground">
                          Time
                        </TableHead>
                        <TableHead className="font-body text-xs text-muted-foreground">
                          Submitted
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {responses.map((r: Response, i: number) => (
                        <TableRow
                          key={`${r.name}-${String(r.timestamp)}`}
                          data-ocid={`admin.item.${i + 1}`}
                          className="border-pink-50 hover:bg-pink-50/40"
                        >
                          <TableCell className="font-body text-sm text-muted-foreground">
                            {i + 1}
                          </TableCell>
                          <TableCell className="font-body text-sm font-medium text-foreground">
                            {r.name}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {r.game}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {r.voiceChat}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {r.time}
                          </TableCell>
                          <TableCell className="font-body text-xs text-muted-foreground">
                            {formatTimestamp(r.timestamp)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="text-center pb-8 mt-8">
        <p className="font-body text-xs text-pink-200">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-pink-400 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
