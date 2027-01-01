import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

function UserIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

function AlertCircleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function getPasswordStrength(pwd) {
  if (pwd.length === 0) return -1;
  if (pwd.length < 4) return 0; // red
  if (pwd.length < 6) return 1; // orange
  if (pwd.length < 8) return 2; // yellow
  return 3; // green
}

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const strengthColors = ['bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
const strengthLabels = ['Too short', 'Weak', 'Fair', 'Strong'];

export default function SignUp() {
  const { sendSignupOtp, verifySignupOtp, resendSignupOtp } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [role, setRole] = useState('buyer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [otp, setOtp] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [expiresIn, setExpiresIn] = useState(0);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const strength = getPasswordStrength(password);
  const passwordMismatch = confirmPassword.length > 0 && confirmPassword !== password;

  // Countdown timers for resend cooldown (60s) and OTP expiry (5m)
  useEffect(() => {
    if (step !== 'otp') return undefined;
    if (resendCooldown <= 0 && expiresIn <= 0) return undefined;

    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, resendCooldown, expiresIn]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!agreedTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy');
      return;
    }

    setLoading(true);
    try {
      const data = await sendSignupOtp(fullName, email, password, role);
      setPendingEmail(data.email || email.trim().toLowerCase());
      setExpiresIn(Number(data.expiresInSeconds) || 300);
      setResendCooldown(Number(data.resendCooldownSeconds) || 60);
      setOtp('');
      setInfo(data.message || 'Verification code sent to your email.');
      setStep('otp');
    } catch (err) {
      if (err.response?.status === 502 || err.code === 'ERR_NETWORK') {
        setError('Cannot connect to backend server. Make sure your server is running on port 5000.');
      } else if (err.response?.status === 429 && err.response?.data?.retryAfter) {
        setPendingEmail(email.trim().toLowerCase());
        setResendCooldown(Number(err.response.data.retryAfter) || 60);
        setError(err.response.data.message);
        setStep('otp');
      } else {
        setError(err.response?.data?.message || 'Failed to send verification code');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      await verifySignupOtp(pendingEmail, cleanOtp);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 502 || err.code === 'ERR_NETWORK') {
        setError('Cannot connect to backend server. Make sure your server is running on port 5000.');
      } else {
        setError(err.response?.data?.message || 'Invalid verification code');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);

    try {
      const data = await resendSignupOtp(pendingEmail);
      setExpiresIn(Number(data.expiresInSeconds) || 300);
      setResendCooldown(Number(data.resendCooldownSeconds) || 60);
      setOtp('');
      setInfo(data.message || 'A new verification code has been sent to your email.');
    } catch (err) {
      if (err.response?.status === 429 && err.response?.data?.retryAfter) {
        setResendCooldown(Number(err.response.data.retryAfter) || 60);
      }
      setError(err.response?.data?.message || 'Failed to resend verification code');
    } finally {
      setResending(false);
    }
  };

  const handleBackToForm = () => {
    setStep('form');
    setOtp('');
    setError('');
    setInfo('');
  };

  if (step === 'otp') {
    return (
      <AuthLayout>
        <div className="max-w-sm w-full mx-auto">
          {/* Heading */}
          <div className="mb-6">
            <div className="w-12 h-12 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center mb-4">
              <ShieldCheckIcon />
            </div>
            <h3 className="text-headline-md font-bold text-on-surface mb-1">Verify your email</h3>
            <p className="text-body-sm text-on-surface-variant">
              We sent a 6-digit verification code to{' '}
              <span className="font-semibold text-on-surface break-all">{pendingEmail}</span>
            </p>
          </div>

          {/* Info alert */}
          {info && (
            <div className="mb-4 bg-primary-fixed/60 text-on-primary-fixed rounded-xl p-3 flex items-center gap-2 text-body-sm">
              <CheckCircleIcon />
              <span>{info}</span>
            </div>
          )}

          {/* Error alert */}
          {error && (
            <div className="mb-4 bg-error-container text-on-error-container rounded-xl p-3 flex items-center gap-2 text-body-sm">
              <AlertCircleIcon />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="otp-input" className="block text-label-sm font-semibold text-on-surface">
                  Verification Code
                </label>
                {expiresIn > 0 ? (
                  <span className="text-xs text-on-surface-variant">
                    Expires in <strong className="text-on-surface">{formatTimer(expiresIn)}</strong>
                  </span>
                ) : (
                  <span className="text-xs text-error font-semibold">Code expired</span>
                )}
              </div>
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                autoFocus
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-center text-2xl font-bold tracking-[0.5em] text-on-surface placeholder:text-outline/50 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <p className="mt-1.5 text-xs text-on-surface-variant">
                Maximum 5 incorrect attempts allowed per code.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-primary hover:bg-secondary-container disabled:opacity-50 text-on-primary font-label-md text-label-md rounded-xl py-3 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Verify &amp; Create Account</span>
              )}
            </button>
          </form>

          {/* Resend & Back actions */}
          <div className="mt-5 flex items-center justify-between text-body-sm">
            <button
              type="button"
              onClick={handleBackToForm}
              className="text-on-surface-variant hover:text-on-surface font-medium hover:underline cursor-pointer"
            >
              &larr; Change email
            </button>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || resending}
              className="text-primary font-semibold hover:underline disabled:text-outline disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
            >
              {resending
                ? 'Sending...'
                : resendCooldown > 0
                  ? `Resend OTP (${resendCooldown}s)`
                  : 'Resend OTP'}
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="max-w-sm w-full mx-auto">
        {/* Heading */}
        <div className="mb-6">
          <h3 className="text-headline-md font-bold text-on-surface mb-1">Create your account</h3>
          <p className="text-body-sm text-on-surface-variant">
            Already have one?{' '}
            <Link to="/sign-in" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-4 bg-error-container text-on-error-container rounded-xl p-3 flex items-center gap-2 text-body-sm">
            <AlertCircleIcon />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Purpose */}
          <div>
            <label className="block text-label-sm font-semibold text-on-surface mb-2">I am here to…</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`flex-1 py-2 px-3 rounded-full text-label-sm font-semibold transition-all border ${
                  role === 'buyer'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-outline'
                }`}
              >
                I'm buying / renting
              </button>
              <button
                type="button"
                onClick={() => setRole('seller')}
                className={`flex-1 py-2 px-3 rounded-full text-label-sm font-semibold transition-all border ${
                  role === 'seller'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-outline'
                }`}
              >
                I'm selling
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-label-sm font-semibold text-on-surface mb-1.5">Full Name</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-on-surface-variant">
                <UserIcon />
              </span>
              <input
                type="text"
                required
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-label-sm font-semibold text-on-surface mb-1.5">Email Address</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-on-surface-variant">
                <MailIcon />
              </span>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-label-sm font-semibold text-on-surface mb-1.5">Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-on-surface-variant">
                <LockIcon />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-3 text-on-surface-variant hover:text-on-surface transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {/* Strength indicator */}
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all ${
                        i <= strength ? strengthColors[strength] : 'bg-surface-container-high'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-on-surface-variant">{strengthLabels[strength]}</p>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-label-sm font-semibold text-on-surface mb-1.5">Confirm Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-on-surface-variant">
                <LockIcon />
              </span>
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full pl-10 pr-11 py-2.5 bg-surface-container-low border rounded-xl text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                  passwordMismatch ? 'border-error focus:ring-error' : 'border-outline-variant focus:ring-primary'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-3 text-on-surface-variant hover:text-on-surface transition-colors"
                tabIndex={-1}
                aria-label={showConfirm ? 'Hide' : 'Show'}
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {passwordMismatch && (
              <p className="mt-1 text-xs text-error">Passwords do not match</p>
            )}
          </div>

          {/* Terms */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="terms"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
            />
            <label htmlFor="terms" className="text-body-sm text-on-surface-variant cursor-pointer leading-relaxed">
              I agree to the{' '}
              <span className="relative inline-flex items-center group">
                <span className="text-on-surface-variant cursor-not-allowed underline decoration-dotted">Terms of Service</span>
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Soon</span>
              </span>
              {' '}and{' '}
              <span className="relative inline-flex items-center group">
                <span className="text-on-surface-variant cursor-not-allowed underline decoration-dotted">Privacy Policy</span>
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Soon</span>
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary-container disabled:opacity-50 text-on-primary font-label-md text-label-md rounded-xl py-3 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-outline-variant" />
          <span className="text-label-sm text-on-surface-variant">or</span>
          <div className="flex-1 h-px bg-outline-variant" />
        </div>

        {/* Google button (disabled) */}
        <div className="relative w-full">
          <button
            type="button"
            disabled
            className="w-full opacity-50 cursor-not-allowed flex items-center justify-center gap-3 border border-outline-variant rounded-xl py-2.5 text-body-md text-on-surface-variant bg-surface-container-low"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>
          <span className="absolute -top-2 right-3 bg-tertiary text-on-tertiary text-xs font-bold px-2 py-0.5 rounded-full">
            Soon
          </span>
        </div>
      </div>
    </AuthLayout>
  );
}
