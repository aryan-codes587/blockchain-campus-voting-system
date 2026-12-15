import React, { useState, useEffect } from "react";
import { Lock, Shield, KeyRound, AlertCircle, X, CheckCircle2 } from "lucide-react";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  const dialogRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNow(Date.now());
    if (lockoutUntil === null || Date.now() >= lockoutUntil) {
      setError("");
    }
    setLoading(false);
    // Ensure modal stays centered in view even in auto-height iframes
    requestAnimationFrame(() => {
      dialogRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, [isOpen, lockoutUntil]);

  useEffect(() => {
    if (!isOpen || lockoutUntil === null) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockoutUntil) {
        setLockoutUntil(null);
        setFailedAttempts(0);
        setError("");
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [isOpen, lockoutUntil]);

  if (!isOpen) return null;

  const isLockedOut = lockoutUntil !== null && now < lockoutUntil;
  const remainingLockoutSec = isLockedOut ? Math.max(1, Math.ceil((lockoutUntil - now) / 1000)) : 0;

  const handleClose = () => {
    setAdminId("");
    setPassword("");
    if (!isLockedOut) {
      setError("");
    }
    setLoading(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const current = Date.now();
    if (lockoutUntil !== null && current < lockoutUntil) {
      const secs = Math.max(1, Math.ceil((lockoutUntil - current) / 1000));
      setError(`Terminal locked due to excessive failed attempts. Try again in ${secs}s.`);
      return;
    }

    setError("");
    setLoading(true);

    setTimeout(() => {
      const cleanId = adminId.trim().toLowerCase();
      const cleanPass = password.trim();

      // Strict Authentication: Requires Valid ID + Master Password
      const isValidAdmin =
        (cleanId === "admin" && (cleanPass === "admin123" || cleanPass === "admin")) ||
        (cleanId === "election_officer" && cleanPass === "officer2026");

      if (isValidAdmin) {
        setLoading(false);
        setFailedAttempts(0);
        setLockoutUntil(null);
        setAdminId("");
        setPassword("");
        setError("");
        onSuccess();
        onClose();
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setLoading(false);

        if (nextAttempts >= 3) {
          const lockTime = Date.now() + 30000; // 30 second penalty lockout
          setLockoutUntil(lockTime);
          setNow(Date.now());
          setError("SECURITY LOCKOUT: 3 consecutive failed attempts. Admin portal locked for 30 seconds.");
        } else {
          setError(`Access Denied: Invalid Admin ID or Password (${3 - nextAttempts} attempt(s) remaining).`);
        }
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div
        ref={dialogRef}
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative space-y-6 my-auto"
      >
        
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shadow-inner">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Admin Authentication</h3>
            <p className="text-xs text-slate-400 mt-0.5">Election Commission & Smart Contract Governance</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Admin ID / Officer Username
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter admin ID"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Master Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="w-1/3 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isLockedOut}
              className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Authenticating...
                </>
              ) : isLockedOut ? (
                <>
                  <Lock className="w-4 h-4 text-rose-400" />
                  Locked ({remainingLockoutSec}s)
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Access Admin Dashboard
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
