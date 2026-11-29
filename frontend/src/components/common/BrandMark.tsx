import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Biểu tượng nhận diện Đoàn Thanh Niên tối giản (hình khiên & sao năm cánh cách điệu).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-9 w-9' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="8" fill="#0047AB" />
      <path
        d="M20 7L30 11.2V20.5C30 26.8 25.7 31.8 20 33.5C14.3 31.8 10 26.8 10 20.5V11.2L20 7Z"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M20 13L21.9 17.6L26.8 18L23.1 21.2L24.2 26L20 23.4L15.8 26L16.9 21.2L13.2 18L18.1 17.6L20 13Z"
        fill="#FFFFFF"
      />
      <circle cx="31" cy="9" r="3.5" fill="#C81E1E" stroke="#FFFFFF" strokeWidth="1.25" />
    </svg>
  );
};

export default BrandMark;
