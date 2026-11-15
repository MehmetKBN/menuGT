import React from 'react';

export interface MenuGTLogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'light' | 'dark' | 'mark' | 'mono';
  height?: number | string;
}

export const MenuGTLogo: React.FC<MenuGTLogoProps> = ({
  variant = 'light',
  height = 36,
  className = '',
  ...props
}) => {
  if (variant === 'mark') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 80 80"
        height={height}
        width={height}
        fill="none"
        role="img"
        aria-label="menuGT"
        className={className}
        {...props}
      >
        <g stroke="#09090B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
          <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
          <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
        </g>
        <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="14" y="14" width="27" height="27" rx="7" fill="#09090B" />
        <rect x="21.5" y="21.5" width="12" height="12" rx="3.5" fill="#F97316" />
        <rect x="46" y="14" width="20" height="27" rx="6.5" fill="#F97316" />
        <path d="M 51.5 24 H 60.5 M 51.5 31 H 57" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="14" y="46" width="19" height="20" rx="6" fill="#09090B" />
        <rect x="20" y="52.5" width="7" height="7" rx="2.2" fill="#FFFFFF" />
        <rect x="38" y="46" width="28" height="20" rx="6" fill="#09090B" />
        <path d="M 44.5 56 H 53.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="59.5" cy="56" r="2.6" fill="#F97316" />
      </svg>
    );
  }

  const isDark = variant === 'dark';
  const isMono = variant === 'mono';
  const primaryColor = isMono ? '#000000' : isDark ? '#FFFFFF' : '#09090B';
  const accentColor = isMono ? '#000000' : '#F97316';
  const innerCutout = isDark ? '#09090B' : '#FFFFFF';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 340 80"
      height={height}
      fill="none"
      role="img"
      aria-label="menuGT"
      className={className}
      {...props}
    >
      <g stroke={primaryColor} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
        <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
        <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
      </g>
      <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" stroke={accentColor} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="14" width="27" height="27" rx="7" fill={primaryColor} />
      <rect x="21.5" y="21.5" width="12" height="12" rx="3.5" fill={accentColor} />
      <rect x="46" y="14" width="20" height="27" rx="6.5" fill={accentColor} />
      <path d="M 51.5 24 H 60.5 M 51.5 31 H 57" stroke={innerCutout} strokeWidth="3" strokeLinecap="round" />
      <rect x="14" y="46" width="19" height="20" rx="6" fill={primaryColor} />
      <rect x="20" y="52.5" width="7" height="7" rx="2.2" fill={innerCutout} />
      <rect x="38" y="46" width="28" height="20" rx="6" fill={primaryColor} />
      <path d="M 44.5 56 H 53.5" stroke={innerCutout} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="59.5" cy="56" r="2.6" fill={accentColor} />
      <g stroke={primaryColor} strokeWidth="7.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 98 31 V 55" />
        <path d="M 98 40 C 98 27, 116 27, 116 40 V 55" />
        <path d="M 116 40 C 116 27, 134 27, 134 40 V 55" />
        <path d="M 148.5 42.5 H 170 C 170 34, 164.8 29.8, 158 29.8 C 150.5 29.8, 145.8 35.2, 145.8 42.8 C 145.8 50.5, 151 55.5, 158.8 55.5 C 163.5 55.5, 166.8 53.8, 168.8 51.2" />
        <path d="M 182 31 V 55" />
        <path d="M 182 40 C 182 27, 202 27, 202 40 V 55" />
        <path d="M 215.5 31 V 45 C 215.5 58.8, 235.5 58.8, 235.5 45 V 31" />
        <path d="M 235.5 31 V 55" />
      </g>
      <g stroke={accentColor} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 282.5 27.2 A 16.5 17.5 0 1 0 284 40.5 V 38 H 271" />
        <path d="M 297 20.8 H 325" />
        <path d="M 311 20.8 V 55" />
      </g>
    </svg>
  );
};

export default MenuGTLogo;
