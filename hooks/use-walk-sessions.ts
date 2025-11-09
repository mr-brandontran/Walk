import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './use-auth';
import {
  queryOpenSessions,
  createWalkSession,
  updateWalkSession,
  getWalkSession,
  WalkSessionDoc,
} from '@/lib/firestore';
import { Timestamp } from 'firebase/firestore';
import { where, and } from 'firebase/firestore';

export function useOpenSessions(
  meetPoint?: { lat: number; lng: number },
  departWindow?: { min: Timestamp; max: Timestamp }
) {
  const constraints: any[] = [];
  
  if (meetPoint && departWindow) {
    // Query sessions within ~150m of meetPoint and ±10 min of departAt
    // Note: Firestore doesn't support geo queries directly, so we'll filter client-side
    constraints.push(
      where('departAt', '>=', departWindow.min),
      where('departAt', '<=', departWindow.max)
    );
  }
  
  return useQuery({
    queryKey: ['walkSessions', 'open', meetPoint, departWindow],
    queryFn: () => queryOpenSessions(constraints),
  });
}

export function useWalkSession(sessionId: string | null) {
  return useQuery({
    queryKey: ['walkSession', sessionId],
    queryFn: () => (sessionId ? getWalkSession(sessionId) : null),
    enabled: !!sessionId,
  });
}

export function useCreateWalkSession() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<WalkSessionDoc, 'ownerUid' | 'createdAt' | 'updatedAt' | 'status'>) => {
      if (!user) throw new Error('Not authenticated');
      return createWalkSession(user.uid, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['walkSessions'] });
    },
  });
}

export function useUpdateWalkSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ sessionId, data }: { sessionId: string; data: Partial<WalkSessionDoc> }) => {
      return updateWalkSession(sessionId, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['walkSession', variables.sessionId] });
      queryClient.invalidateQueries({ queryKey: ['walkSessions'] });
    },
  });
}

