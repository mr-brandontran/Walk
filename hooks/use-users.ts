import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUser, updateUser, UserDoc } from '@/lib/firestore';

export function useUser(uid: string | null) {
  return useQuery({
    queryKey: ['user', uid],
    queryFn: () => (uid ? getUser(uid) : null),
    enabled: !!uid,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ uid, data }: { uid: string; data: Partial<UserDoc> }) => {
      return updateUser(uid, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user', variables.uid] });
    },
  });
}

