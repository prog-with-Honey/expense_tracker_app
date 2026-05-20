import { Search, Filter, X } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../utils/formatters';

export default function FilterBar({ filters, setFilters }) {
  const clearFilters = () => {
    setFilters({ category: '', type: '', search: '', startDate: '', endDate: '' });
  };

  const hasFilters = filters.category || filters.type || filters.search || filters.startDate || filters.endDate;

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filters</span>
        {hasFilters && (
          <button onClick={clearFilters} className="ml-auto text-xs text-red-500 hover:text-red-600 flex items-center gap-1">
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-10"
            placeholder="Search transactions..."
            value={filters.search}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>

        <select
          className="input-field"
          value={filters.type}
          onChange={e => setFilters(prev => ({ ...prev, type: e.target.value }))}
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          className="input-field"
          value={filters.category}
          onChange={e => setFilters(prev => ({ ...prev, category: e.target.value }))}
        >
          <option value="">All Categories</option>
          {EXPENSE_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          className="input-field"
          type="date"
          value={filters.startDate}
          onChange={e => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
          placeholder="Start date"
        />

        <input
          className="input-field"
          type="date"
          value={filters.endDate}
          onChange={e => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
          placeholder="End date"
        />
      </div>
    </div>
  );
}
