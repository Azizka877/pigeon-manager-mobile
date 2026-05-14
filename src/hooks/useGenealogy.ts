import { useQueries, useQuery } from '@tanstack/react-query'
import { pigeonsApi } from '@/api/client'
import type { Pigeon } from '@/types'

export function usePigeonGenealogy(pigeonId: string) {
  // 1. Récupère le pigeon principal
  const { data: pigeon } = useQuery({
    queryKey: ['pigeon', pigeonId],
    queryFn: async () => {
      const { data } = await pigeonsApi.get(pigeonId)
      return data as Pigeon
    },
    enabled: !!pigeonId,
  })

  // 2. Récupère les parents en parallèle
  const parentQueries = useQueries({
    queries: [
      {
        queryKey: ['pigeon', pigeon?.pere],
        queryFn: async () => {
          if (!pigeon?.pere) return null
          const { data } = await pigeonsApi.get(pigeon.pere)
          return data as Pigeon
        },
        enabled: !!pigeon?.pere,
      },
      {
        queryKey: ['pigeon', pigeon?.mere],
        queryFn: async () => {
          if (!pigeon?.mere) return null
          const { data } = await pigeonsApi.get(pigeon.mere)
          return data as Pigeon
        },
        enabled: !!pigeon?.mere,
      },
    ],
  })

  const pere = parentQueries[0].data
  const mere = parentQueries[1].data

  // 3. Récupère les grands-parents (parents des parents)
  const grandParentQueries = useQueries({
    queries: [
      // Grand-père paternel
      {
        queryKey: ['pigeon', pere?.pere],
        queryFn: async () => {
          if (!pere?.pere) return null
          const { data } = await pigeonsApi.get(pere.pere)
          return data as Pigeon
        },
        enabled: !!pere?.pere,
      },
      // Grand-mère paternelle
      {
        queryKey: ['pigeon', pere?.mere],
        queryFn: async () => {
          if (!pere?.mere) return null
          const { data } = await pigeonsApi.get(pere.mere)
          return data as Pigeon
        },
        enabled: !!pere?.mere,
      },
      // Grand-père maternel
      {
        queryKey: ['pigeon', mere?.pere],
        queryFn: async () => {
          if (!mere?.pere) return null
          const { data } = await pigeonsApi.get(mere.pere)
          return data as Pigeon
        },
        enabled: !!mere?.pere,
      },
      // Grand-mère maternelle
      {
        queryKey: ['pigeon', mere?.mere],
        queryFn: async () => {
          if (!mere?.mere) return null
          const { data } = await pigeonsApi.get(mere.mere)
          return data as Pigeon
        },
        enabled: !!mere?.mere,
      },
    ],
  })

  const grandsParents = {
    pp: grandParentQueries[0].data,  // Grand-père paternel
    pm: grandParentQueries[1].data,  // Grand-mère paternelle
    mp: grandParentQueries[2].data,  // Grand-père maternel
    mm: grandParentQueries[3].data,  // Grand-mère maternelle
  }

  // 4. Récupère les enfants (pigeons qui ont ce pigeon comme père ou mère)
  const { data: allPigeons } = useQuery({
    queryKey: ['pigeons'],
    queryFn: async () => {
      const { data } = await pigeonsApi.list()
      return (data.results || data) as Pigeon[]
    },
  })

  const enfants = allPigeons?.filter((p: Pigeon) => 
    p.pere === pigeonId || p.mere === pigeonId
  ) || []

  const isLoading = !pigeon || parentQueries.some(q => q.isLoading) || grandParentQueries.some(q => q.isLoading)

  return {
    pigeon,
    pere,
    mere,
    grandsParents,
    enfants,
    isLoading,
  }
}