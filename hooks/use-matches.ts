import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './use-auth';
import { createMatch, getMatch, updateMatch, MatchDoc } from '@/lib/firestore';
import { updateWalkSession } from '@/lib/firestore';

export function useMatch(matchId: string | null) {
  return useQuery({
    queryKey: ['match', matchId],
    queryFn: () => (matchId ? getMatch(matchId) : null),
    enabled: !!matchId,
  });
}

export function useCreateMatch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { aUid: string; bUid: string; sessionA: string; sessionB: string }) => {
      const matchId = await createMatch(data.aUid, data.bUid, data.sessionA, data.sessionB);
      // Update both sessions to matched
      await updateWalkSession(data.sessionA, { status: 'matched' });
      await updateWalkSession(data.sessionB, { status: 'matched' });
      return matchId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['walkSessions'] });
    },
  });
}

export function useUpdateMatch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ matchId, data }: { matchId: string; data: Partial<MatchDoc> }) => {
      return updateMatch(matchId, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['match', variables.matchId] });
    },
  });
}

