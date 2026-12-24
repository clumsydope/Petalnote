import React from 'react';
import type { MoodKey } from '../types/journal';

export const MoodFaceSvg: React.FC<{ mood: MoodKey; size?: number; active?: boolean }> = ({
  mood,
  size = 28,
  active = false,
}) => {
  const stroke = active ? '#242422' : '#57544D';
  switch (mood) {
    case 'radiant':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#F8E2A5" stroke={stroke} strokeWidth="1.8" />
          <path d="M12.5 15.5C13.2 13.8 14.8 13.8 15.5 15.5M20.5 15.5C21.2 13.8 22.8 13.8 23.5 15.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12.5 21C14 24.2 22 24.2 23.5 21" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10.5" cy="19.5" r="2" fill="#E89FA2" opacity="0.65" />
          <circle cx="25.5" cy="19.5" r="2" fill="#E89FA2" opacity="0.65" />
        </svg>
      );
    case 'calm':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#CFE2D8" stroke={stroke} strokeWidth="1.8" />
          <path d="M12 16C12.8 17 14.2 17 15 16M21 16C21.8 17 23.2 17 24 16" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14 21.5C15.6 23.2 20.4 23.2 22 21.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18 4C19.6 6.4 22 7.5 24 7" stroke="#3F6A58" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'focused':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#D4E2F1" stroke={stroke} strokeWidth="1.8" />
          <circle cx="13.5" cy="15.5" r="1.6" fill={stroke} />
          <circle cx="22.5" cy="15.5" r="1.6" fill={stroke} />
          <path d="M14 22H22" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M11 12.8L15.8 12M20.2 12L25 12.8" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'tired':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#E3D9EE" stroke={stroke} strokeWidth="1.8" />
          <path d="M11.5 16.5H15.5M20.5 16.5H24.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="18" cy="22.5" rx="2.6" ry="2.2" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'overwhelmed':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#F2D4DA" stroke={stroke} strokeWidth="1.8" />
          <circle cx="13.5" cy="16" r="1.6" fill={stroke} />
          <circle cx="22.5" cy="16" r="1.6" fill={stroke} />
          <path d="M12.5 23C14 20.8 16 23.4 18 21.8C20 20.2 21.8 23.2 23.5 21.4" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
};
