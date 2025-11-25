import React from 'react';
import { motion } from 'framer-motion';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiX, FiCode, FiSettings } = FiIcons;

const Sidebar = ({ language, setLanguage, onClose }) => {
  const languages = [
    { value: 'javascript', label: 'JavaScript', ext: 'js' },
    { value: 'typescript', label: 'TypeScript', ext: 'ts' },
    { value: 'python', label: 'Python', ext: 'py' },
    { value: 'java', label: 'Java', ext: 'java' },
    { value: 'cpp', label: 'C++', ext: 'cpp' },
    { value: 'html', label: 'HTML', ext: 'html' },
    { value: 'css', label: 'CSS', ext: 'css' },
    { value: 'json', label: 'JSON', ext: 'json' },
    { value: 'markdown', label: 'Markdown', ext: 'md' },
    { value: 'sql', label: 'SQL', ext: 'sql' }
  ];

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      exit={{ x: -300 }}
      transition={{ type: "spring", damping: 25 }}
      className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SafeIcon icon={FiSettings} className="text-blue-400" />
          <h2 className="text-lg font-semibold text-white">Settings</h2>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
        >
          <SafeIcon icon={FiX} />
        </motion.button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {/* Language Selection */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
            <SafeIcon icon={FiCode} className="text-blue-400" />
            Language
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {languages.map((lang) => (
              <motion.button
                key={lang.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLanguage(lang.value)}
                className={`p-3 rounded-lg text-left transition-all ${
                  language === lang.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="font-medium text-sm">{lang.label}</div>
                <div className="text-xs opacity-70">.{lang.ext}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Editor Features */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-300 mb-3">Features</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <span className="text-sm text-gray-300">Real-time Sync</span>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <span className="text-sm text-gray-300">Conflict Resolution</span>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <span className="text-sm text-gray-300">Presence Detection</span>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <span className="text-sm text-gray-300">Version History</span>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-4 border border-blue-500/30">
          <h4 className="text-sm font-medium text-white mb-2">Performance</h4>
          <div className="space-y-2 text-xs text-gray-300">
            <div className="flex justify-between">
              <span>Latency:</span>
              <span className="text-green-400">~50ms</span>
            </div>
            <div className="flex justify-between">
              <span>Sync Rate:</span>
              <span className="text-green-400">60 Hz</span>
            </div>
            <div className="flex justify-between">
              <span>Operations/sec:</span>
              <span className="text-green-400">1000+</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;