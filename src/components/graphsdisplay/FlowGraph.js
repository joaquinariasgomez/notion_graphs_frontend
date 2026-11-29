import { Chart as SankeyChart } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  Legend,
  Title,
  Tooltip,
} from 'chart.js';
import {
  Flow,
  NodeElement,
  SankeyController,
} from 'chartjs-chart-sankey';
import { COLOR_PALETTE, getGraphTitle } from './GraphsDisplayUtils';
import { buildFlowGraphData, getFlowTooltipPercentage } from './FlowGraphUtils';

ChartJS.register(SankeyController, Flow, NodeElement, Title, Tooltip, Legend);

const FLOW_NODE_COLORS = {
  incomeTotal: 'rgb(35, 105, 180)',
  expenseTotal: 'rgb(205, 76, 76)',
  savingsTotal: 'rgb(46, 139, 87)',
};

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function FlowGraph({ graphConfiguration, graphData, showTitle }) {
  const incomeGrouping =
    graphConfiguration.flowGraphSettings?.visualizationSettings?.incomeGrouping ?? 'INCOME_SOURCE';
  const sankeyData = buildFlowGraphData(graphData, incomeGrouping);
  const nodeColors = {
    'Incomes': FLOW_NODE_COLORS.incomeTotal,
    'Expenses': FLOW_NODE_COLORS.expenseTotal,
    'Savings': FLOW_NODE_COLORS.savingsTotal,
  };
  Object.keys(sankeyData.labels)
    .filter((node) => node.startsWith('Income:'))
    .sort()
    .forEach((node, index) => {
      nodeColors[node] = COLOR_PALETTE[index % COLOR_PALETTE.length];
    });
  Object.keys(sankeyData.labels)
    .filter((node) => node.startsWith('Expense:'))
    .sort()
    .forEach((node, index) => {
      nodeColors[node] = COLOR_PALETTE[(index + 2) % COLOR_PALETTE.length];
    });

  const data = {
    datasets: [{
      label: 'Financial flow',
      data: sankeyData.data,
      labels: sankeyData.labels,
      column: sankeyData.column,
      alpha: 0.7,
      colorMode: 'gradient',
      colorFrom: ({ raw }) => nodeColors[raw.from] || 'rgb(107, 114, 128)',
      colorTo: ({ raw }) => nodeColors[raw.to] || 'rgb(107, 114, 128)',
      nodeWidth: 18,
      nodePadding: 14,
      nodeMinSize: 8,
      nodeLabels: {
        position: 'auto',
        color: '#172033',
        backgroundColor: 'rgba(255, 255, 255, 0.54)',
        borderRadius: 4,
        font: { size: 11, weight: '600' },
        padding: 2,
      },
    }],
  };
  const options = {
    animation: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: showTitle,
        text: getGraphTitle(graphConfiguration),
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: ({ raw }) => {
            const detail = `${raw.from} → ${raw.to}: ${formatCurrency(raw.flow)}`;
            const percentage = getFlowTooltipPercentage(raw, sankeyData.totalIncome);

            return percentage === null ? detail : `${detail} (${percentage})`;
          },
        },
      },
    },
    interaction: {
      mode: 'sankey',
      intersect: true,
    },
  };

  return <SankeyChart type="sankey" data={data} options={options} />;
}
