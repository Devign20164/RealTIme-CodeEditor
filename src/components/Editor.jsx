import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MonacoEditor from '@monaco-editor/react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import UserPresence from './UserPresence';
import VersionHistory from './VersionHistory';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSave, FiDownload, FiSettings, FiUsers, FiHistory, FiWifi, FiWifiOff } = FiIcons;

const Editor = () => {
  const { roomId } = useParams();
  const { socket, connected } = useSocket();
  const { user } = useAuth();
  const editorRef = useRef(null);
  const monacoRef = useRef(null);

  const [code, setCode] = useState('// Welcome to Collaborative Code Editor\n// Start typing to see real-time collaboration in action!\n\nfunction hello() {\n  console.log("Hello, World!");\n}\n\nhello();');
  const [language, setLanguage] = useState('javascript');
  const [users, setUsers] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [versions, setVersions] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [remoteOperations, setRemoteOperations] = useState([]);

  useEffect(() => {
    if (socket && roomId) {
      socket.emit('join-room', { roomId, user });

      socket.on('user-joined', (userData) => {
        setUsers(prev => [...prev.filter(u => u.id !== userData.id), userData]);
      });

      socket.on('user-left', (userId) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
      });

      socket.on('users-list', (usersList) => {
        setUsers(usersList);
      });

      socket.on('code-change', (data) => {
        if (data.userId !== user.id) {
          applyRemoteOperation(data.operation);
        }
      });

      socket.on('cursor-position', (data) => {
        if (data.userId !== user.id) {
          updateRemoteCursor(data);
        }
      });

      socket.on('version-saved', (version) => {
        setVersions(prev => [version, ...prev]);
      });

      return () => {
        socket.off('user-joined');
        socket.off('user-left');
        socket.off('users-list');
        socket.off('code-change');
        socket.off('cursor-position');
        socket.off('version-saved');
      };
    }
  }, [socket, roomId, user]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Configure editor for collaboration
    editor.updateOptions({
      fontSize: 14,
      fontFamily: 'Fira Code, monospace',
      theme: 'vs-dark',
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: true
    });

    // Listen for content changes
    editor.onDidChangeModelContent((e) => {
      if (!isTyping) {
        const operation = {
          type: 'content-change',
          changes: e.changes,
          timestamp: Date.now(),
          userId: user.id
        };

        socket?.emit('code-change', {
          roomId,
          operation,
          userId: user.id
        });
      }
    });

    // Listen for cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      socket?.emit('cursor-position', {
        roomId,
        userId: user.id,
        position: e.position,
        user: user
      });
    });
  };

  const applyRemoteOperation = (operation) => {
    if (editorRef.current && operation.type === 'content-change') {
      setIsTyping(true);
      
      const model = editorRef.current.getModel();
      const edits = operation.changes.map(change => ({
        range: change.range,
        text: change.text
      }));

      model.pushEditOperations([], edits, () => null);
      
      setTimeout(() => setIsTyping(false), 100);
    }
  };

  const updateRemoteCursor = (data) => {
    // This would show remote cursors in a real implementation
    // For now, we'll just update the users list with position info
    setUsers(prev => prev.map(u => 
      u.id === data.userId 
        ? { ...u, cursorPosition: data.position }
        : u
    ));
  };

  const saveVersion = () => {
    const version = {
      id: Date.now(),
      content: code,
      timestamp: new Date(),
      author: user.name,
      language
    };

    socket?.emit('save-version', { roomId, version });
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code-${roomId.slice(0, 8)}.${language === 'javascript' ? 'js' : language}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadVersion = (version) => {
    setCode(version.content);
    setLanguage(version.language);
    setShowHistory(false);
  };

  return (
    <div className="h-screen bg-gray-900 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <Sidebar
            language={language}
            setLanguage={setLanguage}
            onClose={() => setShowSidebar(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-white">
              Room: {roomId.slice(0, 8)}...
            </h1>
            <div className="flex items-center gap-2">
              <SafeIcon 
                icon={connected ? FiWifi : FiWifiOff} 
                className={`text-sm ${connected ? 'text-green-400' : 'text-red-400'}`}
              />
              <span className={`text-xs ${connected ? 'text-green-400' : 'text-red-400'}`}>
                {connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowHistory(true)}
              className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <SafeIcon icon={FiHistory} className="text-sm" />
              <span className="hidden sm:inline">History</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveVersion}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <SafeIcon icon={FiSave} className="text-sm" />
              <span className="hidden sm:inline">Save</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadCode}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <SafeIcon icon={FiDownload} className="text-sm" />
              <span className="hidden sm:inline">Download</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSidebar(true)}
              className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <SafeIcon icon={FiSettings} className="text-sm" />
            </motion.button>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Editor */}
          <div className="flex-1">
            <MonacoEditor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || '')}
              onMount={handleEditorDidMount}
              theme="vs-dark"
              options={{
                fontSize: 14,
                fontFamily: 'Fira Code, monospace',
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
                bracketPairColorization: { enabled: true },
                guides: {
                  bracketPairs: true
                }
              }}
            />
          </div>

          {/* User Presence Panel */}
          <UserPresence users={users} />
        </div>
      </div>

      {/* Version History Modal */}
      <AnimatePresence>
        {showHistory && (
          <VersionHistory
            versions={versions}
            onLoadVersion={loadVersion}
            onClose={() => setShowHistory(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Editor;