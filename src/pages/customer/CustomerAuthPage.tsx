import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useOperationsStore } from '@/src/stores/useOperationsStore';
import { checkDemoPassword, saveDemoPassword } from '@/src/utils/demoPassword';
import { KeyRound, MailCheck, ShieldAlert, Smartphone, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { SEOHead } from '@/src/components/common/SEOHead';

type AuthMode = 'login' | 'register' | 'otp' | 'forgot' | 'reset' | 'verify_email';

export const CustomerAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const loginDemoCustomer = useAuthStore((s) => s.loginDemoCustomer);
  const triggerAutomationEvent = useEcosystemStore((s) => s.triggerAutomationEvent);

  const {pathname} = useLocation();
  const [mode, setMode] = useState<AuthMode>(({ '/register':'register', '/forgot-password':'forgot', '/reset-password':'reset', '/verify-email':'verify_email' } as Record<string,AuthMode>)[pathname] || 'login');
  const [identifier, setIdentifier] = useState('aarav.mehta@demo.voltorapower.in');
  const [name, setName] = useState('Aarav Mehta');
  const [mobile, setMobile] = useState('9811000000');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [password, setPassword] = useState('Demo@1234');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const account = useOperationsStore.getState().customers.find(c=>c.email.toLowerCase()===identifier.trim().toLowerCase() || c.phone===identifier.trim());
    if (mode === 'login') {
      if (!account || !(await checkDemoPassword(account.id,password)) || !loginDemoCustomer(identifier)) return toast.error('Check your account and demo password.');
      toast.success('Signed in to demonstration customer account');
      navigate('/account');
    } else if (mode === 'register') {
      if (!name.trim() || !/^[6-9]\d{9}$/.test(mobile) || !password.trim()) return toast.error('Check your name, phone and demo password.');
      if (!loginDemoCustomer(identifier,name,mobile)) return toast.error('Email or phone already registered.');
      const profile = useAuthStore.getState().customerProfile;
      await saveDemoPassword(profile.id,password);
      triggerAutomationEvent('customer_registered', {
        eventSignature: `customer_registered:${identifier}`,
        customerId:profile.id,
        customerName: name,
        phone: mobile,
        vars: { customer_name: name, order_number: 'NEW-ACCOUNT', amount: '₹0' },
      });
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
        if (!loginDemoCustomer(mobile)) return toast.error('Register this mobile number first.');
        toast.success('Mobile OTP verified (Demo)');
        navigate('/account');
      }
    } else if (mode === 'forgot') {
      if (!account) return toast.error('Account not found.');
      toast.success('Demo password reset flow initiated');
      setMode('reset');
    } else if (mode === 'reset') {
      if (!account || otpInput!=='123456') return toast.error('Enter the demo reset code 123456.');
      await saveDemoPassword(account.id,password);
      toast.success('Demo password updated! You can now sign in.');
      setMode('login');
    } else if (mode === 'verify_email') {
      toast.success('Demo email verified!');
      navigate('/account');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 space-y-4">
      <SEOHead title="Customer Sign In (Demo)" noindex />

      <div className="auth-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-brand-900">
          <ShieldAlert className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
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
                mode === key ? 'bg-brand-dark text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'login' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900">Customer Sign In</h1>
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
              <label className="block text-xs font-semibold">WhatsApp number
                <input type="tel" required pattern="[6-9][0-9]{9}" value={mobile} onChange={e=>setMobile(e.target.value)} className="mt-1 w-full p-3 border rounded-lg" />
              </label>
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
              <button type="submit" className="w-full py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
                Sign In to Demo Account
              </button>
            </>
          )}

          {mode === 'register' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-600" /> Create Demo Account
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
              <button type="submit" className="w-full py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
                Register Account (Demo)
              </button>
            </>
          )}

          {mode === 'otp' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-brand-600" /> Mobile OTP Login (Demo)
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
              <button type="submit" className="w-full py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
                {otpSent ? 'Verify Demo OTP' : 'Generate Demo OTP'}
              </button>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-brand-600" /> Forgot Password (Demo)
              </h1>
              <input
                type="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
                Continue to Reset Screen
              </button>
            </>
          )}

          {mode === 'reset' && (
            <>
              <input aria-label="Reset code" placeholder="Demo reset code 123456" value={otpInput} onChange={e=>setOtpInput(e.target.value)} className="w-full p-3 border rounded-lg" />
              <h1 className="text-2xl font-bold text-slate-900">Set New Demo Password</h1>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-brand-lime text-brand-dark text-sm font-bold">
                Update Password (Demo)
              </button>
            </>
          )}

          {mode === 'verify_email' && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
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

      {/* Quick Role Portal & Demo Customer Switcher */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Demo Workspace Switcher
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              Switch Customer Profile or Open Staff Portals
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-500">DEMO MODE</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              loginDemoCustomer('aarav.mehta@demo.voltorapower.in', 'Aarav Mehta');
              toast.success('Switched to Aarav Mehta (VIP Customer)');
              navigate('/account');
            }}
            className="text-left px-3 py-2.5 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/40"
          >
            <div className="font-bold text-slate-900">Aarav Mehta</div>
            <div className="text-[11px] text-slate-500">New Delhi · Custom Order Proofs</div>
          </button>
          <button
            type="button"
            onClick={() => {
              loginDemoCustomer('priya.deshmukh@demo.voltorapower.in', 'Priya Deshmukh');
              toast.success('Switched to Priya Deshmukh');
              navigate('/account');
            }}
            className="text-left px-3 py-2.5 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/40"
          >
            <div className="font-bold text-slate-900">Priya Deshmukh</div>
            <div className="text-[11px] text-slate-500">Pune · Solar & Inverter Account</div>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2.5 text-xs font-semibold">
          <Link
            to="/editor/login"
            className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-center hover:bg-slate-800"
          >
            Open Editor Portal →
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-center hover:bg-slate-50"
          >
            Open Admin Console →
          </Link>
        </div>
      </div>
    </div>
  );
};

