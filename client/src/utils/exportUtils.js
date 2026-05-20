export const exportToCSV = (transactions, filename = 'expenses.csv') => {
  const headers = ['Title', 'Amount', 'Category', 'Type', 'Date', 'Notes'];
  const rows = transactions.map(t => [
    t.title,
    t.amount,
    t.category,
    t.type,
    new Date(t.date).toLocaleDateString(),
    t.notes || '',
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const generatePDF = async (transactions, summary) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const incomeTotal = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenseTotal = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  printWindow.document.write(`
    <html>
    <head>
      <title>Expense Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
        h1 { color: #4f46e5; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
        .summary { display: flex; gap: 20px; margin: 20px 0; }
        .card { background: #f5f3ff; padding: 20px; border-radius: 8px; flex: 1; }
        .card h3 { margin: 0 0 5px; font-size: 14px; color: #666; }
        .card p { margin: 0; font-size: 24px; font-weight: bold; color: #4f46e5; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
        th { background: #f5f3ff; font-weight: 600; }
        .income { color: #22c55e; }
        .expense { color: #ef4444; }
        .footer { margin-top: 30px; font-size: 12px; color: #999; text-align: center; }
      </style>
    </head>
    <body>
      <h1>Expense Report</h1>
      <p>Generated on ${new Date().toLocaleDateString()}</p>
      <div class="summary">
        <div class="card"><h3>Total Income</h3><p class="income">₹${incomeTotal.toLocaleString()}</p></div>
        <div class="card"><h3>Total Expenses</h3><p class="expense">₹${expenseTotal.toLocaleString()}</p></div>
        <div class="card"><h3>Balance</h3><p>₹${(incomeTotal - expenseTotal).toLocaleString()}</p></div>
      </div>
      <table>
        <tr><th>Title</th><th>Amount</th><th>Category</th><th>Type</th><th>Date</th></tr>
        ${transactions.map(t => `
          <tr>
            <td>${t.title}</td>
            <td class="${t.type}">₹${t.amount.toLocaleString()}</td>
            <td>${t.category}</td>
            <td>${t.type}</td>
            <td>${new Date(t.date).toLocaleDateString()}</td>
          </tr>
        `).join('')}
      </table>
      <div class="footer">ExpenseTracker - Smart Money Management</div>
      <script>
        window.onload = () => { window.print(); window.close(); };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
