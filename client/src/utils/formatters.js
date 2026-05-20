export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Housing',
  'Salary',
  'Freelance',
  'Investments',
  'Other Income',
  'Other Expense',
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter(c =>
  ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Healthcare', 'Education', 'Housing', 'Other Expense'].includes(c)
);

export const INCOME_CATEGORIES = CATEGORIES.filter(c =>
  ['Salary', 'Freelance', 'Investments', 'Other Income'].includes(c)
);

export const getCategoryColor = (category) => {
  const colors = {
    'Food & Dining': '#ef4444',
    Transportation: '#f97316',
    Shopping: '#eab308',
    Entertainment: '#8b5cf6',
    'Bills & Utilities': '#06b6d4',
    Healthcare: '#ec4899',
    Education: '#3b82f6',
    Housing: '#14b8a6',
    Salary: '#22c55e',
    Freelance: '#6366f1',
    Investments: '#a855f7',
    'Other Income': '#10b981',
    'Other Expense': '#6b7280',
  };
  return colors[category] || '#6b7280';
};
