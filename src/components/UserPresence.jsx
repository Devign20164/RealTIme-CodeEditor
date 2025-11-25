import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiUser, FiUsers, FiCircle } = FiIcons;

const UserPresence = ({ users }) => {
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-indigo-500',
    'bg-teal-500'
  ];

  return (
    <div className="w-64 bg-gray-800 border-l border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-2">
          <SafeIcon icon={FiUsers} className="text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Online Users</h3>
          <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
            {users.length}
          </span>
        </div>
        <p className="text-xs text-gray-400">
          Real-time presence and cursor tracking
        </p>
      </div>

      {/* Users List */}
      <div className="flex-1 p-4 overflow-y-auto">
        <AnimatePresence>
          {users.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="mb-3"
            >
              <div className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors">
                {/* Avatar */}
                <div className={`w-10 h-10 ${colors[index % colors.length]} rounded-full flex items-center justify-center text-white font-semibold text-sm`}>
                  {user.avatar || <SafeIcon icon={FiUser} />}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white truncate">
                      {user.name}
                    </span>
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <SafeIcon icon={FiCircle} className="text-xs text-green-400" />
                    </motion.div>
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    {user.cursorPosition ? (
                      `Line ${user.cursorPosition.lineNumber}, Col ${user.cursorPosition.column}`
                    ) : (
                      'Viewing document'
                    )}
                  </div>
                </div>
              </div>

              {/* Activity Indicator */}
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.5 }}
                className={`h-1 ${colors[index % colors.length]} rounded-full mt-1 opacity-30`}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {users.length === 0 && (
          <div className="text-center py-8">
            <SafeIcon icon={FiUsers} className="text-4xl text-gray-600 mb-3 mx-auto" />
            <p className="text-gray-400 text-sm">No users online</p>
            <p className="text-gray-500 text-xs mt-1">
              Share the room ID to collaborate
            </p>
          </div>
        )}
      </div>

      {/* Connection Status */}
      <div className="p-4 border-t border-gray-700">
        <div className="bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg p-3 border border-green-500/30">
          <div className="flex items-center gap-2 mb-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <SafeIcon icon={FiCircle} className="text-xs text-green-400" />
            </motion.div>
            <span className="text-sm font-medium text-white">Connected</span>
          </div>
          <div className="text-xs text-gray-300 space-y-1">
            <div className="flex justify-between">
              <span>Latency:</span>
              <span className="text-green-400">45ms</span>
            </div>
            <div className="flex justify-between">
              <span>Last sync:</span>
              <span className="text-green-400">Just now</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPresence;