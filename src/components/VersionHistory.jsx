import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiX, FiHistory, FiUser, FiClock, FiCode, FiDownload, FiRotateCcw } = FiIcons;

const VersionHistory = ({ versions, onLoadVersion, onClose }) => {
  const mockVersions = versions.length === 0 ? [
    {
      id: 1,
      content: '// Initial commit\nfunction hello() {\n  console.log("Hello, World!");\n}',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      author: 'Alice Johnson',
      language: 'javascript'
    },
    {
      id: 2,
      content: '// Added error handling\nfunction hello() {\n  try {\n    console.log("Hello, World!");\n  } catch (e) {\n    console.error(e);\n  }\n}',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      author: 'Bob Smith',
      language: 'javascript'
    },
    {
      id: 3,
      content: '// Added parameters\nfunction hello(name = "World") {\n  try {\n    console.log(`Hello, ${name}!`);\n  } catch (e) {\n    console.error(e);\n  }\n}\n\nhello("Collaborative Editor");',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      author: 'Carol Davis',
      language: 'javascript'
    }
  ] : versions;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col border border-gray-700"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SafeIcon icon={FiHistory} className="text-2xl text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Version History</h2>
              <p className="text-sm text-gray-400">
                Track changes and restore previous versions
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
            <SafeIcon icon={FiX} className="text-xl" />
          </motion.button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Versions List */}
          <div className="w-1/3 border-r border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-4">
                Saved Versions ({mockVersions.length})
              </h3>
              <div className="space-y-3">
                {mockVersions.map((version, index) => (
                  <motion.div
                    key={version.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 cursor-pointer transition-colors group"
                    onClick={() => onLoadVersion(version)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <SafeIcon icon={FiUser} className="text-xs text-blue-400" />
                        <span className="text-sm font-medium text-white">
                          {version.author}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400">
                        v{mockVersions.length - index}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <SafeIcon icon={FiClock} className="text-xs text-gray-400" />
                      <span className="text-xs text-gray-400">
                        {format(version.timestamp, 'MMM d, HH:mm')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <SafeIcon icon={FiCode} className="text-xs text-purple-400" />
                      <span className="text-xs text-gray-400 capitalize">
                        {version.language}
                      </span>
                    </div>

                    <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 px-2 rounded flex items-center justify-center gap-1"
                        >
                          <SafeIcon icon={FiRotateCcw} className="text-xs" />
                          Restore
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="bg-gray-600 hover:bg-gray-500 text-white text-xs py-1 px-2 rounded"
                        >
                          <SafeIcon icon={FiDownload} className="text-xs" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-sm font-medium text-gray-300">Preview</h3>
              <p className="text-xs text-gray-400 mt-1">
                Click on a version to preview and restore
              </p>
            </div>
            <div className="flex-1 p-4">
              <div className="bg-gray-900 rounded-lg p-4 h-full border border-gray-600">
                <pre className="text-sm text-gray-300 font-mono leading-relaxed overflow-auto h-full">
                  {mockVersions[0]?.content || 'Select a version to preview...'}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-400">
              Versions are automatically saved every 5 minutes and on manual save
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
              >
                Close
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default VersionHistory;