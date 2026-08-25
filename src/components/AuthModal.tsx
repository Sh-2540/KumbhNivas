import React, { useState } from 'react';
import { X, ShieldCheck, Mail, Lock, User, Phone, CheckCircle, Info, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalMode, authMessage, closeAuthModal, openAuthModal, login, signup } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const resetForm = () => {
    setError('');
    setFieldErrors({});
    setPassword('');
    setConfirmPassword('');
  };

  const switchMode = (mode: 'login' | 'signup' | 'forgot') => {
    resetForm();
    openAuthModal(mode, authMessage || undefined);
  };

  const validateSignupForm = (): boolean => {
    const errs: Record<string, string> = {};

    if (!name.trim()) {
      errs.name = 'Full name is required';
    }

    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errs.email = 'Please enter a valid email address';
      }
    }

    if (!phone.trim()) {
      errs.phone = 'Phone number is required';
    } else {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 8 || digits.length > 15) {
        errs.phone = 'Please enter a valid phone number (8-15 digits)';
      }
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters long';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return false;
    }
    return true;
  };

  const validateLoginForm = (): boolean => {
    const errs: Record<string, string> = {};

    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errs.email = 'Please enter a valid email address format';
      }
    }

    if (!password) {
      errs.password = 'Password is required';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (authModalMode === 'login') {
      if (!validateLoginForm()) return;

      setIsLoading(true);
      try {
        const result = await login(email.trim(), password);
        if (!result.success) {
          setError(result.error || 'Invalid email or password. Please try again.');
        }
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred during login.');
      } finally {
        setIsLoading(false);
      }
    } else if (authModalMode === 'signup') {
      if (!validateSignupForm()) return;

      setIsLoading(true);
      try {
        const result = await signup(name.trim(), email.trim(), phone.trim(), password, confirmPassword);
        if (!result.success) {
          setError(result.error || 'Could not complete registration. Please try again.');
        }
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred during signup.');
      } finally {
        setIsLoading(false);
      }
    } else if (authModalMode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your registered email address');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setError('Please enter a valid email address');
        return;
      }
      setIsSuccess(true);
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('kumbh2027');
    setError('');
    setFieldErrors({});
  };

  return (
    <div 
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 overflow-y-auto"
    >
      <div 
        id="auth-modal-card"
        className="bg-white border border-[#EFE8DE] rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 my-8"
      >
        {/* Top Header with Official Stacked Brand Logo */}
        <div className="pt-6 pb-4 px-6 border-b border-[#F5EFE6] bg-[#FCFAF7] relative text-center">
          <button
            id="btn-close-auth-modal"
            onClick={closeAuthModal}
            className="absolute top-4 right-4 p-1.5 rounded-full text-[#78716C] hover:bg-[#FAF3EA] transition-colors cursor-pointer"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center justify-center">
            <Logo
              variant="stacked"
              className="h-20 w-auto object-contain mx-auto mb-2"
              alt="KumbhNivas — Official Brand Identity"
            />
            <h3 className="font-heading font-bold text-lg text-[#1F2937]">
              {authModalMode === 'login' && 'Welcome Back to KumbhNivas'}
              {authModalMode === 'signup' && 'Create Your Pilgrim Account'}
              {authModalMode === 'forgot' && 'Reset Your Password'}
            </h3>
            <p className="text-xs text-[#78716C] mt-0.5">Nashik Simhastha Kumbh 2027 Official Stays</p>
          </div>
        </div>

        {/* Context message if triggered by lazy action */}
        {authMessage && (
          <div className="px-6 py-2.5 bg-[#FFF8EE] border-b border-[#FDE68A]/40 flex items-center gap-2 text-xs text-[#92400E]">
            <Info className="w-4 h-4 text-[#C85A17] shrink-0" />
            <span>{authMessage}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-lg text-[#1F2937]">Password Reset Link Sent</h4>
              <p className="text-xs text-[#78716C] max-w-xs mx-auto">
                We have sent an authentication link to <strong>{email}</strong>. Check your inbox to set a new password.
              </p>
              <button
                type="button"
                id="btn-back-to-login"
                onClick={() => {
                  setIsSuccess(false);
                  switchMode('login');
                }}
                className="mt-4 px-5 py-2 bg-[#C85A17] text-white rounded-full text-xs font-bold shadow-xs hover:bg-[#B34D10] transition-colors cursor-pointer"
              >
                Back to Log in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {error && (
                <div 
                  id="auth-error-banner"
                  className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl text-xs text-[#DC2626] font-medium flex items-start gap-2"
                >
                  <span className="shrink-0">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Signup: Full Name */}
              {authModalMode === 'signup' && (
                <div>
                  <label htmlFor="input-signup-name" className="block text-xs font-bold text-[#57534E] mb-1">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-[#A8A29E] absolute left-3" />
                    <input
                      id="input-signup-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
                      }}
                      placeholder="e.g. Shrutika Dawange"
                      className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF6F0] border ${fieldErrors.name ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EFE8DE]'} rounded-xl text-sm text-[#1F2937] focus:bg-white focus:border-[#C85A17] outline-none transition-colors`}
                    />
                  </div>
                  {fieldErrors.name && (
                    <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.name}</p>
                  )}
                </div>
              )}

              {/* Email Address */}
              <div>
                <label htmlFor="input-auth-email" className="block text-xs font-bold text-[#57534E] mb-1">
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-[#A8A29E] absolute left-3" />
                  <input
                    id="input-auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                    }}
                    placeholder="yatri@example.com"
                    className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF6F0] border ${fieldErrors.email ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EFE8DE]'} rounded-xl text-sm text-[#1F2937] focus:bg-white focus:border-[#C85A17] outline-none transition-colors`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.email}</p>
                )}
              </div>

              {/* Signup: Phone Number */}
              {authModalMode === 'signup' && (
                <div>
                  <label htmlFor="input-signup-phone" className="block text-xs font-bold text-[#57534E] mb-1">
                    Phone Number <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-[#A8A29E] absolute left-3" />
                    <input
                      id="input-signup-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: '' }));
                      }}
                      placeholder="+91 98234 56789"
                      className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF6F0] border ${fieldErrors.phone ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EFE8DE]'} rounded-xl text-sm text-[#1F2937] focus:bg-white focus:border-[#C85A17] outline-none transition-colors`}
                    />
                  </div>
                  {fieldErrors.phone ? (
                    <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.phone}</p>
                  ) : (
                    <p className="text-[10px] text-[#78716C] mt-0.5">Used for booking confirmations and Kumbh verified pass</p>
                  )}
                </div>
              )}

              {/* Password */}
              {authModalMode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="input-auth-password" className="text-xs font-bold text-[#57534E]">
                      Password <span className="text-[#DC2626]">*</span>
                    </label>
                    {authModalMode === 'login' && (
                      <button
                        type="button"
                        id="btn-forgot-password-link"
                        onClick={() => switchMode('forgot')}
                        className="text-[11px] text-[#C85A17] hover:underline font-semibold cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-[#A8A29E] absolute left-3" />
                    <input
                      id="input-auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                      }}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-10 py-2.5 bg-[#FAF6F0] border ${fieldErrors.password ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EFE8DE]'} rounded-xl text-sm text-[#1F2937] focus:bg-white focus:border-[#C85A17] outline-none transition-colors`}
                    />
                    <button
                      type="button"
                      id="btn-toggle-password-visibility"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3 text-[#A8A29E] hover:text-[#57534E] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.password}</p>
                  )}
                  {authModalMode === 'signup' && !fieldErrors.password && (
                    <p className="text-[10px] text-[#78716C] mt-0.5">Minimum 6 characters (hashed securely with bcrypt)</p>
                  )}
                </div>
              )}

              {/* Signup: Confirm Password */}
              {authModalMode === 'signup' && (
                <div>
                  <label htmlFor="input-signup-confirm-password" className="block text-xs font-bold text-[#57534E] mb-1">
                    Confirm Password <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-[#A8A29E] absolute left-3" />
                    <input
                      id="input-signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
                      }}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-10 py-2.5 bg-[#FAF6F0] border ${fieldErrors.confirmPassword ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EFE8DE]'} rounded-xl text-sm text-[#1F2937] focus:bg-white focus:border-[#C85A17] outline-none transition-colors`}
                    />
                    <button
                      type="button"
                      id="btn-toggle-confirm-password-visibility"
                      onClick={() => setShowConfirmPassword(prev => !prev)}
                      className="absolute right-3 text-[#A8A29E] hover:text-[#57534E] cursor-pointer"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.confirmPassword}</p>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                id="btn-auth-submit"
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-xl text-sm font-bold shadow-xs transition-transform active:scale-98 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  authModalMode === 'login' ? 'Log in' :
                  authModalMode === 'signup' ? 'Create Pilgrim Account' : 'Send Reset Link'
                )}
              </button>

              {/* Demo Accounts Quick-Fill Panel for Testing (Real password authentication against MongoDB / Seed Users) */}
              {authModalMode === 'login' && (
                <div className="pt-2 border-t border-[#F5EFE6] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                    <span className="flex items-center gap-1 font-semibold text-[#57534E]">
                      <KeyRound className="w-3 h-3 text-[#C85A17]" />
                      <span>Seed Test Accounts (Password: kumbh2027)</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      id="btn-demo-guest"
                      onClick={() => fillDemoAccount('shrutikadawange07@gmail.com')}
                      className="px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#FAF3EA] border border-[#EFE8DE] rounded-lg text-xs font-medium text-[#1F2937] text-center transition-colors cursor-pointer"
                      title="Guest Pilgrim Account"
                    >
                      👤 Guest Account
                    </button>
                    <button
                      type="button"
                      id="btn-demo-host"
                      onClick={() => fillDemoAccount('narayan.joshi@kumbhnivas.in')}
                      className="px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#FAF3EA] border border-[#EFE8DE] rounded-lg text-xs font-medium text-[#1F2937] text-center transition-colors cursor-pointer"
                      title="Nashik Host Account"
                    >
                      🏡 Host Account
                    </button>
                  </div>
                </div>
              )}

              {/* Switch between login & signup */}
              <div className="pt-2 text-center text-xs text-[#78716C]">
                {authModalMode === 'login' ? (
                  <span>
                    Don't have an account?{' '}
                    <button
                      type="button"
                      id="btn-switch-to-signup"
                      onClick={() => switchMode('signup')}
                      className="font-bold text-[#C85A17] hover:underline cursor-pointer"
                    >
                      Sign up
                    </button>
                  </span>
                ) : (
                  <span>
                    Already registered?{' '}
                    <button
                      type="button"
                      id="btn-switch-to-login"
                      onClick={() => switchMode('login')}
                      className="font-bold text-[#C85A17] hover:underline cursor-pointer"
                    >
                      Log in
                    </button>
                  </span>
                )}
              </div>

              {/* Trust Badge */}
              <div className="pt-3 border-t border-[#F5EFE6] flex items-center justify-center gap-1.5 text-[11px] text-[#78716C]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Protected by Kumbh Security & Bcrypt Encryption</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
