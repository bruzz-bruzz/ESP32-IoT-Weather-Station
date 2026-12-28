import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import type { ChartOptions } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const options: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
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
  data: {
    labels: string[];
    datasets: any[];
  };
};

export default function TypedBarChart({ data }: givenData) {
  const styledData = {
    ...data,
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      backgroundColor: dataset.borderColor || 'rgba(75, 192, 192, 0.6)',
      borderRadius: 6,
      borderSkipped: false,
    })),
  };

  return (
    <div className="mt-8 rounded-xl border border-[#e4ece8] bg-white p-6 shadow-sm">
      <h3 className="mb-6 font-serif text-[1.2rem] font-semibold text-[#173042]">
        Analysis Distribution
      </h3>
      <div style={{ width: '100%', height: '350px' }}>
        <Bar options={options} data={styledData} />
      </div>
    </div>
  );
}
