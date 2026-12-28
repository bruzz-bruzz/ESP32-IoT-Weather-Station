import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import type { ChartOptions } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const options: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    tooltip: {
      backgroundColor: 'rgba(23, 48, 66, 0.95)',
      padding: 12,
      cornerRadius: 8,
      titleFont: { size: 13 },
      bodyFont: { size: 12 },
    },
    legend: {
      position: 'top',
      labels: {
        usePointStyle: true,
        font: { size: 12 },
        padding: 20,
      },
    },
  },
  elements: {
    line: {
      tension: 0.38,
      borderWidth: 3,
      borderCapStyle: 'round',
      borderJoinStyle: 'round',
    },
    point: {
      radius: 0,
      hoverRadius: 5,
      hoverBorderWidth: 2,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: '#e4ece8',
      },
      ticks: {
        font: { size: 11 },
      },
    },
    x: {
      grid: {
        display: false,
      },
      ticks: {
        font: { size: 11 },
      },
    },
  },
};

type givenData = {
  title?: string;
  data: {
    labels: string[];
    datasets: any[];
  };
};

export default function TypedLineGraph({ title, data }: givenData) {
  const styledData = {
    ...data,
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      borderWidth: 3,
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBorderWidth: 2,
      fill: true,
      backgroundColor: `${dataset.borderColor}18`,
      spanGaps: true,
    })),
  };

  return (
    <div className="mt-8 rounded-xl border border-[#e4ece8] bg-white p-6 shadow-sm">
      {title && (
        <h3 className="mb-6 font-serif text-[1.2rem] font-semibold text-[#173042]">
          {title}
        </h3>
      )}
      <div style={{ width: '100%', height: '350px' }}>
        <Line options={options} data={styledData} />
      </div>
    </div>
  );
}
