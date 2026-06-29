import React from 'react';

type IconButtonProps = {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
};

export const IconButton: React.FC<IconButtonProps> = ({ label, icon, onClick, disabled, className }) => {
  return (
    <button
      className={`btn ${className ?? ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <span className="btn__icon">{icon}</span>
      <span className="btn__label">{label}</span>
    </button>
  );
};
