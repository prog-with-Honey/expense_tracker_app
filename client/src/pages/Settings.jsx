import { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, User, Mail, Calendar, Shield, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, logout } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out');
  };

  const handleClearData = () => {
    localStorage.clear();
    toast.success('Local data cleared');
    setConfirmDelete(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your preferences</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profile</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-xl font-bold text-white">{user?.name?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <User className="w-4 h-4 text-primary-500" />
              <span>Name: {user?.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <Mail className="w-4 h-4 text-primary-500" />
              <span>Email: {user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 text-primary-500" />
              <span>Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <Shield className="w-4 h-4 text-primary-500" />
              <span>JWT Authentication</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Appearance</h2>
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="w-5 h-5 text-primary-500" /> : <Sun className="w-5 h-5 text-primary-500" />}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{darkMode ? 'Dark' : 'Light'} mode is active</p>
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              darkMode ? 'bg-primary-500' : 'bg-gray-300'
            }`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              darkMode ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Actions</h2>
        <div className="space-y-3">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full p-4 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-colors">
            <LogOut className="w-5 h-5 text-red-500" />
            <div className="text-left">
              <p className="font-medium text-red-600 dark:text-red-400">Logout</p>
              <p className="text-xs text-red-500/70">Sign out of your account</p>
            </div>
          </button>

          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)} className="flex items-center gap-3 w-full p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">
              <Trash2 className="w-5 h-5 text-gray-400" />
              <div className="text-left">
                <p className="font-medium text-gray-700 dark:text-gray-300">Clear Local Data</p>
                <p className="text-xs text-gray-500">Remove cached data from browser</p>
              </div>
            </button>
          ) : (
            <div className="flex gap-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
              <button onClick={handleClearData} className="btn-danger flex-1 text-sm">Confirm Clear</button>
              <button onClick={() => setConfirmDelete(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
