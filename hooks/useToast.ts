import { useAuth } from '@/hooks/useAuth';

export function useToast() {
  const { toast, clearToast, showToast } = useAuth();

  return {
    toast,
    clearToast,
    showToast,
  };
}
