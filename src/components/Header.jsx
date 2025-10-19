
import React from 'react';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';

const Header = ({ onLogout, showLogout }) => {
  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-30"
    >
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="text-xl font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
          Akropol Termal
        </div>
        {showLogout && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Çıkış Yap</span>
          </motion.button>
        )}
      </div>
    </motion.header>
  );
};

export default Header;
