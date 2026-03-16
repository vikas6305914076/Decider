import { useContext } from 'react';
import type { User } from '@supabase/supabase-js';

import { AuthContext } from '@/auth/AuthProvider';

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}

export type AuthenticatedUser = User;
