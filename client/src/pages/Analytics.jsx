import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, TrendingDown, Target, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { analyticsAPI, budgetAPI, expenseAPI } from '../services/api';
import SummaryCard from '../components/ui/SummaryCard';
import CategoryPieChart from '../components/charts/PieChart';
import MonthlyBarChart from '../components/charts/BarChart';
import AiInsights from '../components/charts/AiInsights';
import { CardSkeleton, ChartSkeleton } from '../components/ui/LoadingSkeleton';
import { formatCurrency } from '../utils/formatters';
import { exportToCSV } from '../utils/exportUtils';

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [budgetModal, setBudgetModal] = useState(false);
  const [budgetCategory, setBudgetCategory] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [summaryRes, catRes, monthRes, budgetRes] = await Promise.all([
        analyticsAPI.getSummary(),
        analyticsAPI.getCategories(),
        analyticsAPI.getMonthly(),
        budgetAPI.getAll(),
      ]);
      setSummary(summaryRes.data);
      setCategoryData(catRes.data);
      setMonthlyData(monthRes.data);
      setBudgets(budgetRes.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSetBudget = async (e) => {
    e.preventDefault();
    if (!budgetCategory || !budgetLimit) return;
    try {
      await budgetAPI.set({ category: budgetCategory, monthlyLimit: Number(budgetLimit) });
      toast.success('Budget set');
      setBudgetModal(false);
      setBudgetCategory('');
      setBudgetLimit('');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set budget');
    }
  };

  const handleDeleteBudget = async (id) => {
    try {
      await budgetAPI.delete(id);
      toast.success('Budget deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete budget');
    }
  };

  const handleExportAll = async () => {
    try {
      const { data } = await expenseAPI.getAll({ limit: 1000 });
      exportToCSV(data.transactions, 'all-transactions.csv');
      toast.success('All transactions exported');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Deep insights into your finances</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportAll} className="btn-secondary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" /> Export All
          </button>
          <button onClick={() => setBudgetModal(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Target className="w-4 h-4" /> Set Budget
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard title="Total Income" value={formatCurrency(summary?.totalIncome || 0)} icon={TrendingUp} color="bg-gradient-to-br from-green-500 to-green-600" subtitle="All time" />
          <SummaryCard title="Total Expenses" value={formatCurrency(summary?.totalExpenses || 0)} icon={TrendingDown} color="bg-gradient-to-br from-red-500 to-red-600" subtitle="All time" />
          <SummaryCard title="Net Balance" value={formatCurrency(summary?.totalBalance || 0)} icon={BarChart3} color="bg-gradient-to-br from-primary-500 to-primary-700" subtitle="All time" />
          <SummaryCard title="Transactions" value={summary?.transactionCount || 0} icon={BarChart3} color="bg-gradient-to-br from-purple-500 to-purple-600" subtitle="All time" />
        </motion.div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {loading ? <ChartSkeleton /> : <MonthlyBarChart data={monthlyData} />}
        {loading ? <ChartSkeleton /> : <CategoryPieChart data={categoryData} />}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <AiInsights />
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Budget Limits</h3>
          {budgets.length === 0 ? (
            <p className="text-gray-400 dark:text-gray-500 text-center py-8">No budgets set. Click "Set Budget" to start.</p>
          ) : (
            <div className="space-y-4">
              {budgets.map(b => (
                <div key={b._id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 dark:text-white text-sm">{b.category}</span>
                    <button onClick={() => handleDeleteBudget(b._id)} className="text-xs text-red-500 hover:text-red-600">Remove</button>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                    <span>₹{b.spent.toLocaleString()} / ₹{b.monthlyLimit.toLocaleString()}</span>
                    <span>{b.percentage.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        b.percentage > 90 ? 'bg-red-500' : b.percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${b.percentage}%` }}
                    />
                  </div>
                  {b.remaining < 0 && (
                    <p className="text-xs text-red-500 mt-1">Exceeded by ₹{Math.abs(b.remaining).toLocaleString()}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {budgetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setBudgetModal(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md card p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Set Monthly Budget</h2>
            <form onSubmit={handleSetBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select className="input-field" value={budgetCategory} onChange={e => setBudgetCategory(e.target.value)} required>
                  <option value="">Select category</option>
                  {['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Healthcare', 'Education', 'Housing', 'Other Expense'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Monthly Limit (₹)</label>
                <input className="input-field" type="number" value={budgetLimit} onChange={e => setBudgetLimit(e.target.value)} placeholder="5000" min="1" required />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setBudgetModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Save Budget</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
