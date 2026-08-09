import React from 'react';

export default function BrandLogo({ className = '' }) {
  return (
    <div className={`inline-flex items-center group cursor-pointer ${className}`}>
      <img
        src="/tixhub-logo.png"
        alt="TixHub — Live Event Ticket Marketplace"
        className="h-8 sm:h-9 w-auto object-contain transition-opacity duration-300 group-hover:opacity-90"
      />
    </div>
  );
}

