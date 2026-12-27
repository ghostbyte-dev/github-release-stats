import { useQuery } from '@tanstack/react-query';
import type { StargazersHistoryData } from '@/types/stargazersHistory';

const fetchStargazersHistory = async (
  user: string,
  repository: string,
): Promise<StargazersHistoryData[]> => {
  const response = await fetch(`/api/stargazersHistory?user=${user}&repo=${repository}`, {
    cache: 'force-cache',
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  const history: StargazersHistoryData[] = await response.json();
  return history;
};

export default function useStargazersHistory(
  user: string,
  repository: string,
): [StargazersHistoryData[] | undefined, boolean, boolean] {
  const {
    data: history,
    isPending: isHistoryPending,
    isError: isHistoryError,
  } = useQuery({
    queryFn: () => fetchStargazersHistory(user, repository),
    queryKey: ['stargazersHistory', user, repository],
  });

  return [history, isHistoryPending, isHistoryError];
}
