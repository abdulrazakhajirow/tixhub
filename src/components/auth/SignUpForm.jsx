import React, { useState } from 'react';
import { User, Mail, Lock, Ticket, Tag, Loader2, ArrowRight } from 'lucide-react';
import SocialAuthButtons from './SocialAuthButtons';

export default function SignUpForm({ onSubmit, onSocialAuth }) {
  const [role, setRole] = useState('buyer'); // 'buyer' | 'seller'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onSubmit({ role, fullName, email, password });
    }, 600);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 animate-in fade-in duration-300">
      {/* Role Selection Toggle */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#bccbb9]">
          Profile Type
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            id="role-buyer"
            onClick={() => setRole('buyer')}
            className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              role === 'buyer'
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.25)] border-2'
                : 'border-[#3d4a3d]/60 text-[#869585] hover:border-[#10B981]/40 hover:text-[#dae2fd]'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>[ I want to Buy Tickets ]</span>
          </button>

          <button
            type="button"
            id="role-seller"
            onClick={() => setRole('seller')}
            className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              role === 'seller'
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.25)] border-2'
                : 'border-[#3d4a3d]/60 text-[#869585] hover:border-[#10B981]/40 hover:text-[#dae2fd]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>[ I want to Sell Tickets ]</span>
          </button>
        </div>
      </div>

      {/* Full Name Input */}
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-[#bccbb9]">
          Full Name
        </label>
        <div className="relative group">
          <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#869585] group-focus-within:text-[#10B981] transition-colors duration-200" />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="John Doe"
            className="w-full pl-10 pr-4 py-2.5 bg-[#060e20] border border-[#3d4a3d]/50 focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] rounded-xl text-xs text-[#dae2fd] placeholder:text-[#869585]/60 input-inner-shadow outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Email Input */}
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-[#bccbb9]">
          Email Address
        </label>
        <div className="relative group">
          <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#869585] group-focus-within:text-[#10B981] transition-colors duration-200" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full pl-10 pr-4 py-2.5 bg-[#060e20] border border-[#3d4a3d]/50 focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] rounded-xl text-xs text-[#dae2fd] placeholder:text-[#869585]/60 input-inner-shadow outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-[#bccbb9]">
          Password
        </label>
        <div className="relative group">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#869585] group-focus-within:text-[#10B981] transition-colors duration-200" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
            className="w-full pl-10 pr-4 py-2.5 bg-[#060e20] border border-[#3d4a3d]/50 focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] rounded-xl text-xs text-[#dae2fd] placeholder:text-[#869585]/60 input-inner-shadow outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Create Account Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-1 py-3 rounded-xl font-bold text-xs text-[#060e20] bg-gradient-to-r from-[#10B981] to-[#0F8B8D] hover:from-[#10B981] hover:to-[#10B981] shadow-lg shadow-[#10B981]/25 hover:shadow-[#10B981]/40 flex items-center justify-center gap-2 btn-active-state transition-all duration-200 disabled:opacity-75 cursor-pointer"
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#060e20]" />
        ) : (
          <>
            <span>Create Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>

      {/* Social Authentication Buttons with Profile Type Role */}
      <SocialAuthButtons onSocialClick={(provider) => onSocialAuth(provider, role)} />
    </form>
  );
}
