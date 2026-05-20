import { motion } from 'framer-motion';
import { Pencil, Trash2, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDate, getCategoryColor } from '../../utils/formatters';

export default function TransactionList({ transactions, onEdit, onDelete }) {
  if (!transactions || transactions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {transactions.map((t, i) => (
        <motion.div
          key={t._id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.03 }}
          className="group card p-4 flex items-center gap-4 hover:shadow-md transition-all duration-200"
        >
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
            t.type === 'income' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
          }`}>
            {t.type === 'income'
              ? <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              : <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
            }
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 dark:text-white truncate">{t.title}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(t.date)}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
              <span className="text-xs px-2 py-0.5 rounded-full" style={{
                backgroundColor: `${getCategoryColor(t.category)}15`,
                color: getCategoryColor(t.category),
              }}>
                {t.category}
              </span>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <p className={`font-bold text-sm ${
              t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
            </p>
          </div>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(t)} className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(t._id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
