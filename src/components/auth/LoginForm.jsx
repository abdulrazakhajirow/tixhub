import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import SocialAuthButtons from './SocialAuthButtons';

export default function LoginForm({ onSubmit, onForgotPassword, onSocialAuth }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onSubmit({ email, password });
    }, 600);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-in fade-in duration-300">
      {/* Email Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#bccbb9]">
          Email Address
        </label>
        <div className="relative group">
          <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#869585] group-focus-within:text-[#10B981] transition-colors duration-200" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full pl-11 pr-4 py-3 bg-[#060e20] border border-[#3d4a3d]/50 focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] rounded-xl text-[#dae2fd] placeholder:text-[#869585]/60 input-inner-shadow outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#bccbb9]">
            Password
          </label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs font-semibold text-[#10B981] hover:text-[#4edea3] transition-colors duration-200 hover:underline"
          >
            Forgot Password?
          </button>
        </div>
        <div className="relative group">
          <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#869585] group-focus-within:text-[#10B981] transition-colors duration-200" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full pl-11 pr-4 py-3 bg-[#060e20] border border-[#3d4a3d]/50 focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] rounded-xl text-[#dae2fd] placeholder:text-[#869585]/60 input-inner-shadow outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Continue Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-1 py-3.5 rounded-xl font-bold text-[#060e20] bg-gradient-to-r from-[#10B981] to-[#0F8B8D] hover:from-[#10B981] hover:to-[#10B981] shadow-lg shadow-[#10B981]/25 hover:shadow-[#10B981]/40 flex items-center justify-center gap-2 btn-active-state transition-all duration-200 disabled:opacity-75 cursor-pointer"
      >
        {isSubmitting ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#060e20]" />
        ) : (
          <>
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {/* Social Authentication Buttons */}
      <SocialAuthButtons onSocialClick={(provider) => onSocialAuth(provider)} />
    </form>
  );
}
