import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Wallet, TrendingUp, TrendingDown, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { expenseAPI, analyticsAPI } from '../services/api';
import SummaryCard from '../components/ui/SummaryCard';
import { CardSkeleton, TableSkeleton, ChartSkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import TransactionForm from '../components/transactions/TransactionForm';
import TransactionList from '../components/transactions/TransactionList';
import FilterBar from '../components/transactions/FilterBar';
import CategoryPieChart from '../components/charts/PieChart';
import MonthlyBarChart from '../components/charts/BarChart';
import AiInsights from '../components/charts/AiInsights';
import { formatCurrency } from '../utils/formatters';
import { exportToCSV, generatePDF } from '../utils/exportUtils';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState({ category: '', type: '', search: '', startDate: '', endDate: '' });

  const fetchData = useCallback(async () => {
    try {
      const [summaryRes, expenseRes, catRes, monthRes] = await Promise.all([
        analyticsAPI.getSummary(),
        expenseAPI.getAll(filters),
        analyticsAPI.getCategories(),
        analyticsAPI.getMonthly(),
      ]);
      setSummary(summaryRes.data);
      setTransactions(expenseRes.data.transactions || []);
      setCategoryData(catRes.data);
      setMonthlyData(monthRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (data) => {
    try {
      await expenseAPI.create(data);
      toast.success('Transaction added');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add transaction');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await expenseAPI.update(editingTransaction._id, data);
      toast.success('Transaction updated');
      setEditingTransaction(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await expenseAPI.delete(id);
      toast.success('Transaction deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const allTransactions = transactions;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your financial overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { if (allTransactions.length) { exportToCSV(allTransactions); toast.success('CSV exported'); } }} className="btn-secondary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={() => { if (allTransactions.length) { generatePDF(allTransactions, summary); toast.success('PDF generated'); } }} className="btn-secondary flex items-center gap-2 text-sm">
            <FileText className="w-4 h-4" /> PDF
          </button>
          <button onClick={() => setFormOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-5 h-5" /> Add Transaction
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Balance"
            value={formatCurrency(summary?.totalBalance || 0)}
            icon={Wallet}
            color="bg-gradient-to-br from-primary-500 to-primary-700"
            subtitle="Net worth"
          />
          <SummaryCard
            title="Monthly Income"
            value={formatCurrency(summary?.monthlyIncome || 0)}
            icon={TrendingUp}
            color="bg-gradient-to-br from-green-500 to-green-600"
            subtitle="This month"
          />
          <SummaryCard
            title="Monthly Expenses"
            value={formatCurrency(summary?.monthlyExpenses || 0)}
            icon={TrendingDown}
            color="bg-gradient-to-br from-red-500 to-red-600"
            subtitle="This month"
          />
          <SummaryCard
            title="Total Transactions"
            value={summary?.transactionCount || 0}
            icon={Wallet}
            color="bg-gradient-to-br from-purple-500 to-purple-600"
            subtitle="All time"
          />
        </motion.div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <FilterBar filters={filters} setFilters={setFilters} />

          {loading ? (
            <TableSkeleton />
          ) : allTransactions.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description="Add your first transaction to start tracking your finances."
              action={
                <button onClick={() => setFormOpen(true)} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Transaction
                </button>
              }
            />
          ) : (
            <TransactionList
              transactions={allTransactions}
              onEdit={(t) => { setEditingTransaction(t); setFormOpen(true); }}
              onDelete={handleDelete}
            />
          )}
        </div>

        <div className="space-y-6">
          {loading ? <ChartSkeleton /> : <CategoryPieChart data={categoryData} />}
          <AiInsights />
        </div>
      </div>

      <div>
        {loading ? <ChartSkeleton /> : <MonthlyBarChart data={monthlyData} />}
      </div>

      <TransactionForm
        isOpen={formOpen}
        onClose={() => { setFormOpen(false); setEditingTransaction(null); }}
        onSubmit={editingTransaction ? handleUpdate : handleCreate}
        initialData={editingTransaction}
      />
    </div>
  );
}
