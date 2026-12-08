import React from 'react';
import { AnswerTheme } from '../shared/quizData';

export const ShapeIcon: React.FC<{
  shape: AnswerTheme['shape'];
  className?: string;
}> = ({ shape, className = 'w-6 h-6' }) => {
  if (shape === 'triangle') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 3L22 20H2L12 3Z" />
      </svg>
    );
  }
  if (shape === 'diamond') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2L22 12L12 22L2 12L12 2Z" />
      </svg>
    );
  }
  if (shape === 'circle') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
    </svg>
  );
};

export const AvatarIcon: React.FC<{
  avatarId: string;
  className?: string;
}> = ({ avatarId, className = 'w-6 h-6' }) => {
  switch (avatarId) {
    case 'menorah':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 4v16" />
          <path d="M8 20h8" />
          <path d="M4 9c0 3.5 3.5 5 8 5s8-1.5 8-5" />
          <path d="M7 9c0 2.2 2.2 3.2 5 3.2S17 11.2 17 9" />
          <path d="M4 6v1M7 6v1M12 2v1M17 6v1M20 6v1" />
        </svg>
      );
    case 'sufganiya':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="12" cy="13.5" rx="8.5" ry="5.5" />
          <path d="M6.5 11.5c1.5-1.5 3.5-2 5.5-2s4 .5 5.5 2" />
          <circle cx="12" cy="8.2" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'oil':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 4h6" />
          <path d="M10 4v3l-4 4.5a5 5 0 0 0 1 7.5h10a5 5 0 0 0 1-7.5L14 7V4" />
          <path d="M15.5 8.5c2 0 3 1.5 3 3s-1 2.5-2.5 2.5" />
        </svg>
      );
    case 'coins':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="9.5" cy="10.5" r="5.5" />
          <path d="M14.5 8.5a5.5 5.5 0 1 1-4.8 8.2" />
          <path d="M9.5 8v5M8 10.5h3" />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c1.6 2 2.2 3.4 2.2 4.6a2.2 2.2 0 1 1-4.4 0C9.8 6.4 10.4 5 12 3z" fill="currentColor" />
          <rect x="9" y="11" width="6" height="10" rx="1" />
        </svg>
      );
    case 'dreidel':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2v4" />
          <path d="M6.5 6h11v8L12 21l-5.5-7V6z" />
          <path d="M10.5 10.5h3v3" />
        </svg>
      );
  }
};
