import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, MailCheck, ShieldAlert, Smartphone, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { SEOHead } from '@/src/components/common/SEOHead';

type AuthMode = 'login' | 'register' | 'otp' | 'forgot' | 'reset' | 'verify_email';

export const CustomerAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const loginDemoCustomer = useAuthStore((s) => s.loginDemoCustomer);

  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('aarav.mehta@demo.voltorapower.in');
  const [name, setName] = useState('Aarav Mehta');
  const [mobile, setMobile] = useState('9811000000');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [password, setPassword] = useState('Demo@1234');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      loginDemoCustomer(identifier);
      toast.success('Signed in to demonstration customer account');
      navigate('/account');
    } else if (mode === 'register') {
      loginDemoCustomer(identifier, name);
      toast.success('Demo account registered! Showing email verification step.');
      setMode('verify_email');
    } else if (mode === 'otp') {
      if (!otpSent) {
        setOtpSent(true);
        toast.info('Demo OTP is 123456 (no real SMS sent)');
      } else {
        if (otpInput.trim() !== '123456') {
          toast.error('Use demonstration OTP 123456');
          return;
        }
        loginDemoCustomer(mobile);
        toast.success('Mobile OTP verified (Demo)');
        navigate('/account');
      }
    } else if (mode === 'forgot') {
      toast.success('Demo password reset flow initiated');
      setMode('reset');
    } else if (mode === 'reset') {
      toast.success('Demo password updated! You can now sign in.');
      setMode('login');
    } else if (mode === 'verify_email') {
      toast.success('Demo email verified!');
      navigate('/account');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <SEOHead title="Customer Sign In (Demo)" noindex />

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-blue-900">
          <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span>
            Frontend demonstration authentication only. No real SMS OTPs, emails, or server sessions are created.
          </span>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3 text-xs font-semibold">
          {[
            ['login', 'Password Login'],
            ['otp', 'Mobile OTP'],
            ['register', 'Register'],
            ['forgot', 'Forgot Password'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key as AuthMode);
                setOtpSent(false);
              }}
              className={`px-3 py-1.5 rounded-lg ${
                mode === key ? 'bg-[#0B1220] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'login' && (
            <>
              <h1 className="text-xl font-bold text-slate-900">Customer Sign In</h1>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email or Mobile</label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Demo Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1220] text-white text-sm font-bold">
                Sign In to Demo Account
              </button>
            </>
          )}

          {mode === 'register' && (
            <>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" /> Create Demo Account
              </h1>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Demo Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1220] text-white text-sm font-bold">
                Register Account (Demo)
              </button>
            </>
          )}

          {mode === 'otp' && (
            <>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-600" /> Mobile OTP Login (Demo)
              </h1>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">10-Digit Mobile</label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              {otpSent && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Enter Demo OTP (Use <span className="font-mono font-bold">123456</span>)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1220] text-white text-sm font-bold">
                {otpSent ? 'Verify Demo OTP' : 'Generate Demo OTP'}
              </button>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-blue-600" /> Forgot Password (Demo)
              </h1>
              <input
                type="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1220] text-white text-sm font-bold">
                Continue to Reset Screen
              </button>
            </>
          )}

          {mode === 'reset' && (
            <>
              <h1 className="text-xl font-bold text-slate-900">Set New Demo Password</h1>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1220] text-white text-sm font-bold">
                Update Password (Demo)
              </button>
            </>
          )}

          {mode === 'verify_email' && (
            <>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <MailCheck className="w-5 h-5 text-emerald-600" /> Email Verification (Demo)
              </h1>
              <p className="text-sm text-slate-600">
                Simulated verification screen for <strong>{identifier}</strong>. Click below to confirm.
              </p>
              <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold">
                Verify & Open Dashboard
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
