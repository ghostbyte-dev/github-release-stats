import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts';
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import { formatLargeNumber } from '@/common/formatLargeNumber';
import { formatNumber } from '@/common/formatNumber';
import useStargazersHistory from '@/hooks/useStargazersHistory';

function samplePoints<T>(arr: T[], maxPoints: number): T[] {
  if (arr.length <= maxPoints) return arr;
  const step = (arr.length - 1) / (maxPoints - 1);
  const out: T[] = [];
  for (let i = 0; i < maxPoints; i++) {
    out.push(arr[Math.round(i * step)]);
  }
  return out;
}
type StargazersChartProps = {
  user: string;
  repository: string;
};

const StargazersChart = ({ user, repository }: StargazersChartProps) => {
  const [test] = useStargazersHistory(user, repository);

  const normalizedData = (test ?? [])
    .map((pt) => {
      const raw = Number(pt.date);
      const date = raw > 0 && raw < 1e12 ? raw * 1000 : raw;
      return { ...pt, date };
    })
    .filter((pt) => Number.isFinite(pt.date) && pt.date > 0)
    .sort((a, b) => a.date - b.date);

  const xTicks = samplePoints(normalizedData, 8).map((d) => d.date);

  return (
    <ResponsiveContainer width="95%" height={400}>
      <LineChart id="test" data={normalizedData}>
        <Line
          type="monotone"
          dataKey="stars"
          stroke="#3EB84F"
          isAnimationActive={true}
          dot={false}
        />
        <XAxis
          dataKey="date"
          stroke="#3D444D"
          scale="time"
          type="number"
          domain={['dataMin', 'dataMax']}
          ticks={xTicks}
          tickFormatter={(unixTime) => new Date(Number(unixTime)).toLocaleDateString()}
        />
        <YAxis stroke="#3D444D" dataKey={'stars'} tickFormatter={formatLargeNumber} />
        <Tooltip content={renderTooltip} />
      </LineChart>
    </ResponsiveContainer>
  );
};

const renderTooltip = (props: TooltipContentProps<ValueType, NameType>) => {
  if (props.active && props.label != null) {
    const formattedDate = new Date(props.label).toLocaleDateString();

    return (
      <div className="card bg-bg-secondary">
        <p className="text-lg font-semibold">{formattedDate}:</p>

        {props.payload?.[0] ? (
          <p className="text-lg font-semibold">
            {formatNumber(props.payload[0].value as number)} stars
          </p>
        ) : null}
      </div>
    );
  }

  return null;
};

export default StargazersChart;
