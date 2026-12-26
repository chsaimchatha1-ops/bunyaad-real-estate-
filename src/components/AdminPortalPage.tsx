import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface AdminPortalPageProps {
  brandName: string;
  adminUsername: string;
  onLogin: (username: string, password: string) => Promise<boolean>;
}

export function AdminPortalPage({
  brandName,
  adminUsername,
  onLogin,
}: AdminPortalPageProps) {
  const [username, setUsername] = useState(adminUsername);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const ok = await onLogin(username.trim(), password.trim());
      if (!ok) {
        setError('Invalid admin username or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#091310] px-4 py-12 text-[#f7f6f2]">
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #d8a962 1px, transparent 1px), linear-gradient(to bottom, #d8a962 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-[#1f6d52]/20 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/12 bg-[#f7f6f2] text-[#0f1f1a] shadow-[0_32px_90px_rgba(0,0,0,0.6)]"
      >
        <div className="bg-[#0f1f1a] px-7 py-6 text-[#f7f6f2]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d8a962] text-[#091310]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d8a962]">
                {brandName} · Private Portal
              </p>
              <h1 className="font-editorial text-[30px] leading-none">Admin Sign In</h1>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-7">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#1f6d52]/25 bg-[#1f6d52]/[0.07] p-3.5 text-[12px] text-[#35443e]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6d52]" />
            <span>
              Separate, password-protected control panel. Clients on the public website cannot see or access this page.
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5c6662]">
              Admin Email / Username
            </label>
            <input
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#d8d2c7] bg-white px-3.5 text-[13px] font-medium text-[#0f1f1a] outline-none transition-colors focus:border-[#b88a44]"
              placeholder="admin@bunyaad.pk"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.06em] text-[#5c6662]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#d8d2c7] bg-white pl-3.5 pr-10 text-[13px] font-medium text-[#0f1f1a] outline-none transition-colors focus:border-[#b88a44]"
                placeholder="Enter admin password"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#6c7571] hover:text-[#0f1f1a]"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-[#c8643c]/12 px-3 py-2 text-[12px] font-semibold text-[#b04d26]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-[#0f1f1a] py-3 text-[13px] font-bold text-[#f7f6f2] transition-all hover:bg-[#1a332b] active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Open Admin Panel'}
          </button>

          <p className="pt-1 text-center font-mono text-[10px] text-[#6c7571]">
            Authorized personnel only · All updates sync directly to the client site
          </p>
        </form>
      </motion.div>
    </div>
  );
}
