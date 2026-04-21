import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { occurrenceApi, categoryApi } from '../services/occurrenceApi'

export function useOccurrences(position, filters = {}) {
  return useQuery({
    queryKey: ['occurrences', position, filters],
    queryFn: () => occurrenceApi.listNearby({
      lat: position.lat,
      lng: position.lng,
      radius: filters.radius || 2000,
      category: filters.category || undefined,
    }),
    enabled: !!position,
    refetchInterval: 60_000,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.list,
    staleTime: Infinity,
  })
}

export function useCreateOccurrence() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: occurrenceApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['occurrences'] }),
  })
}

export function useVote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, vote }) => occurrenceApi.vote(id, vote),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['occurrences'] }),
  })
}

export function useMyOccurrences() {
  return useQuery({
    queryKey: ['my-occurrences'],
    queryFn: () => import('../services/occurrenceApi').then(m => m.userApi.myOccurrences()),
  })
}
