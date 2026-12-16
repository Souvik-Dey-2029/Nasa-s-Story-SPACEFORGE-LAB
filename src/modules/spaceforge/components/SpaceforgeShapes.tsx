import React from 'react';

interface EnterKeyButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export const EnterKeyButton: React.FC<EnterKeyButtonProps> = ({ label, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '12px',
      minHeight: '48px',
      padding: '12px 24px',
      background: 'var(--sf-blue, #245BDB)',
      color: '#FFFFFF',
      border: 'none',
      borderBottom: '3px solid #163B94',
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))',
      fontFamily: "'Space Grotesk', sans-serif",
      fontSize: '0.875rem',
      fontWeight: 700,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.6 : 1,
      transition: 'transform 120ms ease, background-color 150ms ease',
    }}
  >
    <span>{label}</span>
    <span aria-hidden="true" style={{ fontSize: '1.1rem', lineHeight: 1 }}>
      ↵
    </span>
  </button>
);

interface CapsuleButtonProps {
  label: string;
  onClick: () => void;
}

export const CapsuleButton: React.FC<CapsuleButtonProps> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '42px',
      padding: '8px 20px',
      borderRadius: '9999px',
      background: 'transparent',
      color: 'var(--sf-text, #17212B)',
      border: '1px solid var(--sf-border, #E1E7ED)',
      fontFamily: "'Inter', sans-serif",
      fontSize: '0.8125rem',
      fontWeight: 600,
      cursor: 'pointer',
    }}
  >
    {label}
  </button>
);
