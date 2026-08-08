import React from 'react';

export default function AuthTabs({ activeTab, setActiveTab }) {
  return (
    <div className="relative flex border-b border-[#3d4a3d]/40 mb-6">
      <button
        type="button"
        id="loginTab"
        onClick={() => setActiveTab('login')}
        className={`flex-1 py-3 text-lg font-semibold relative transition-all duration-300 ${
          activeTab === 'login'
            ? 'text-[#10B981]'
            : 'text-[#bccbb9] hover:text-[#dae2fd]'
        }`}
      >
        Login
        {activeTab === 'login' && (
          <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#10B981] vibrant-mint-underline rounded-full transition-all duration-300" />
        )}
      </button>

      <button
        type="button"
        id="signupTab"
        onClick={() => setActiveTab('signup')}
        className={`flex-1 py-3 text-lg font-semibold relative transition-all duration-300 ${
          activeTab === 'signup'
            ? 'text-[#10B981]'
            : 'text-[#bccbb9] hover:text-[#dae2fd]'
        }`}
      >
        Sign Up
        {activeTab === 'signup' && (
          <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#10B981] vibrant-mint-underline rounded-full transition-all duration-300" />
        )}
      </button>
    </div>
  );
}
