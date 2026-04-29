import React from 'react';
import logo from 'figma:asset/2a07b2961f967e27d8dde82c04a9fef1b051dcc3.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true, className = '' }) => {
  const sizes = {
    sm: { icon: 32, text: '' },
    md: { icon: 40, text: 'text-xl' },
    lg: { icon: 56, text: 'text-3xl' },
  };

  const iconSize = sizes[size].icon;
  const textSize = sizes[size].text;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logo} 
        alt="EasyPay Loans" 
        width={iconSize}
        height={iconSize}
        className="object-contain"
      />
      
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`${textSize} tracking-tight`} style={{ fontWeight: 700, background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            EasyPay Loans
          </span>
        </div>
      )}
    </div>
  );
};
