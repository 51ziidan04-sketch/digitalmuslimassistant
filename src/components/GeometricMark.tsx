import React, { useState } from 'react';

export const APP_LOGO_URL = '/src/assets/images/regenerated_image_1797228425712.png';

interface GeometricMarkProps {
  className?: string;
  alt?: string;
}

export const GeometricMark: React.FC<GeometricMarkProps> = ({
  className = 'w-8 h-8',
  alt = 'Digital Muslim Assistant logo',
}) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src={APP_LOGO_URL}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-contain rounded-lg`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="7"
        y="7"
        width="26"
        height="26"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="7"
        y="7"
        width="26"
        height="26"
        rx="2"
        transform="rotate(45 20 20)"
        stroke="#0891B2"
        strokeWidth="1.75"
      />
      <circle cx="20" cy="20" r="5" fill="#22D3EE" fillOpacity="0.28" stroke="#0891B2" strokeWidth="1.5" />
    </svg>
  );
};

