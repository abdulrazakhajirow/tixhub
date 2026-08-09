import React from 'react';

export default function BrandLogo({ className = '', imgClassName = 'h-8 sm:h-9 w-auto object-contain' }) {
  return (
    <div className={`inline-flex shrink-0 items-center group cursor-pointer ${className}`}>
      <img
        src="/tixhub-logo-transparent.png"
        srcSet="/tixhub-logo-transparent.png 1x, /tixhub-logo-transparent@2x.png 2x"
        alt="TixHub home"
        width="704"
        height="177"
        decoding="async"
        className={`${imgClassName} max-w-none transition-opacity duration-300 group-hover:opacity-90`}
      />
    </div>
  );
}
