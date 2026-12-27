import type { repository } from '@/types/repository';
import type { StargazersHistoryData } from '@/types/stargazersHistory';

const maxRequestAmount = 20;

export async function GET(request: Request) {
  try {
    const { user, repo } = Object.fromEntries(new URL(request.url).searchParams);

    const repository = await getRepository(user, repo);

    // CHANGED: don't compute pageCount from stargazers_count / 30; follow Link headers instead
    const { resArray, requestPages } = await getAllStargazerHistory(user, repo);

    const chartData = await formatStargazers(resArray, requestPages, repository.stargazers_count);
    return Response.json(chartData, { status: 200 });
  } catch (e) {
    console.log(e);
    throw Error('an unexpected error occured');
  }
}

const getRepository = async (user: string, repo: string): Promise<repository> => {
  const token = process.env.GITHUB_API_KEY ?? '';

  const res = await fetch(`https://api.github.com/repos/${user}/${repo}`, {
    headers: {
      Authorization: `bearer ${token}`,
    },
    cache: 'force-cache',
    next: { revalidate: 86400 },
  });
  const repository = await res.json();
  return repository;
};

// ADDED: minimal helper only because history pages aren't known from star count
const getAllStargazerHistory = async (user: string, repo: string) => {
  const resArray: Response[] = [];
  const requestPages: number[] = [];
  let url: string | null =
    `https://api.github.com/repos/${user}/${repo}/stargazers/history?per_page=100&page=1`;

  for (let page = 1; page <= maxRequestAmount && url; page++) {
    const res = await getRepoStargazers(user, repo, undefined, url);
    resArray.push(res);
    requestPages.push(page);

    const link = res.headers.get('link');
    const nextMatch = link?.match(/<([^>]+)>;\s*rel="next"/);
    url = nextMatch?.[1] ?? null;
  }

  return { resArray, requestPages };
};

const formatStargazers = async (
  resArray: Response[],
  requestPages: number[],
  repoStargazersCountCurrent: number,
): Promise<StargazersHistoryData[]> => {
  // CHANGED: history returns buckets/counts, not { starred_at } items
  const buckets = (
    await Promise.all(
      resArray.map(async (res: Response) => {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }),
    )
  )
    .flat()
    .reverse();

  let runningStars = 0;
  const formattedData: StargazersHistoryData[] = buckets.map((entry: any) => {
    const count = entry.total ?? entry.count ?? 0;
    runningStars += count;
    const rawDate = entry.week ?? entry.date ?? Date.now();
    return {
      date: new Date(rawDate).getTime(),
      stars: runningStars,
    };
  });

  if (formattedData.length === 0) {
    formattedData.push({ date: Date.now(), stars: repoStargazersCountCurrent });
  } else {
    formattedData[formattedData.length - 1].stars = repoStargazersCountCurrent;
  }

  const uniqueFormattedData: StargazersHistoryData[] = [];
  for (const stargazerData of formattedData) {
    if (uniqueFormattedData.find((element) => element.date === stargazerData.date) === undefined) {
      uniqueFormattedData.push(stargazerData);
    }
  }

  return uniqueFormattedData;
};

// CHANGED: endpoint path + Accept header; kept same fetch/cache options
const getRepoStargazers = async (
  user: string,
  repo: string,
  page?: number,
  explicitUrl?: string,
) => {
  let url =
    explicitUrl ?? `https://api.github.com/repos/${user}/${repo}/stargazers/history?per_page=100`;

  if (!explicitUrl && page !== undefined) {
    url = `${url}&page=${page}`;
  }
  const token = process.env.GITHUB_API_KEY ?? '';

  return fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: token ? `token ${token}` : '',
    },
    cache: 'force-cache',
    next: { revalidate: 86400 },
  });
};
