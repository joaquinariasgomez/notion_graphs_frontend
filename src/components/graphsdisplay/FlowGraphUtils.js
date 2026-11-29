const INCOME_TOTAL = 'Incomes';
const EXPENSE_TOTAL = 'Expenses';
const SAVINGS_TOTAL = 'Savings';

const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function getAmount(item) {
  return Number.isFinite(item?.amount) ? roundCurrency(Math.max(0, item.amount)) : 0;
}

function addToTotals(totals, name, amount) {
  const key = name || 'Uncategorized';
  totals.set(key, (totals.get(key) || 0) + amount);
}

function formatNodeLabel(name, amount) {
  return `${name} - ${currencyFormatter.format(amount)}`;
}

export function formatPercentageOfIncome(amount, totalIncome) {
  if (totalIncome === 0) {
    return 'N/A';
  }

  return `${Math.round((amount / totalIncome) * 100)}%`;
}

export function getFlowTooltipPercentage(raw, totalIncome) {
  if (raw.from !== INCOME_TOTAL || ![EXPENSE_TOTAL, SAVINGS_TOTAL].includes(raw.to)) {
    return null;
  }

  return formatPercentageOfIncome(raw.flow, totalIncome);
}

export function buildFlowGraphData(graphData, incomeGrouping) {
  const flowData = graphData?.flowData;
  if (!flowData) {
    return { data: [], labels: {}, column: {}, totalIncome: 0 };
  }

  const incomeIsBankAccount = incomeGrouping === 'BANK_ACCOUNT';
  const incomeItems = incomeIsBankAccount
    ? flowData.incomeBankAccounts || []
    : flowData.incomeSources || [];
  const incomeName = incomeIsBankAccount ? 'incomeBankAccount' : 'incomeSource';
  const incomeTotals = new Map();
  const expenseTotals = new Map();

  incomeItems.forEach((item) => {
    addToTotals(incomeTotals, item?.[incomeName], getAmount(item));
  });
  (flowData.expenses || []).forEach((item) => {
    addToTotals(expenseTotals, item?.category, getAmount(item));
  });

  const totalIncome = roundCurrency(Array.from(incomeTotals.values()).reduce((sum, amount) => sum + amount, 0));
  const totalExpenses = roundCurrency(Array.from(expenseTotals.values()).reduce((sum, amount) => sum + amount, 0));
  const totalSavings = Math.max(0, roundCurrency(totalIncome - totalExpenses));
  const data = [];
  const labels = {
    [INCOME_TOTAL]: formatNodeLabel('Incomes', totalIncome),
    [EXPENSE_TOTAL]: `${formatNodeLabel('Expenses', totalExpenses)} (${formatPercentageOfIncome(totalExpenses, totalIncome)})`,
    [SAVINGS_TOTAL]: `${formatNodeLabel('Savings', totalSavings)} (${formatPercentageOfIncome(totalSavings, totalIncome)})`,
  };
  const column = {
    [INCOME_TOTAL]: 1,
    [EXPENSE_TOTAL]: 2,
    [SAVINGS_TOTAL]: 2,
  };

  incomeTotals.forEach((amount, name) => {
    const node = `Income:${name}`;
    labels[node] = formatNodeLabel(name, amount);
    column[node] = 0;
    data.push({ from: node, to: INCOME_TOTAL, flow: amount });
  });

  data.push(
    { from: INCOME_TOTAL, to: EXPENSE_TOTAL, flow: totalExpenses },
    { from: INCOME_TOTAL, to: SAVINGS_TOTAL, flow: totalSavings }
  );

  expenseTotals.forEach((amount, name) => {
    const node = `Expense:${name}`;
    labels[node] = formatNodeLabel(name, amount);
    column[node] = 3;
    data.push({ from: EXPENSE_TOTAL, to: node, flow: amount });
  });

  return { data, labels, column, totalIncome };
}
