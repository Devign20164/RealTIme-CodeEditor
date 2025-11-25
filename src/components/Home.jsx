import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiCode, FiUsers, FiZap, FiArrowRight, FiGithub, FiPlay, FiPlus } = FiIcons;

const Home = () => {
  const [roomId, setRoomId] = useState('');
  const navigate = useNavigate();

  const createRoom = () => {
    const newRoomId = uuidv4();
    navigate(`/editor/${newRoomId}`);
  };

  const joinRoom = () => {
    if (roomId.trim()) {
      navigate(`/editor/${roomId.trim()}`);
    }
  };

  const features = [
    {
      icon: FiCode,
      title: 'Real-time Editing',
      description: 'Multiple users can edit the same document simultaneously with instant synchronization'
    },
    {
      icon: FiUsers,
      title: 'Presence Detection',
      description: 'See who\'s online, their cursor positions, and active selections in real-time'
    },
    {
      icon: FiZap,
      title: 'Conflict Resolution',
      description: 'Advanced operational transform algorithms handle concurrent edits seamlessly'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-8 mx-auto"
          >
            <SafeIcon icon={FiCode} className="text-3xl text-white" />
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Collaborative Code Editor
          </h1>
          
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
            Experience the future of collaborative coding with real-time synchronization, 
            advanced conflict resolution, and seamless presence detection
          </p>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.2 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
              >
                <SafeIcon icon={feature.icon} className="text-3xl text-blue-400 mb-4" />
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 max-w-md mx-auto border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6">Get Started</h2>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={createRoom}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold text-lg mb-4 flex items-center justify-center gap-2 hover:shadow-lg transition-all duration-300"
            >
              <SafeIcon icon={FiPlus} className="text-xl" />
              Create New Room
            </motion.button>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 h-px bg-gray-600"></div>
              <span className="text-gray-400 text-sm">or</span>
              <div className="flex-1 h-px bg-gray-600"></div>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Enter room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={joinRoom}
                disabled={!roomId.trim()}
                className="w-full bg-white/10 border border-white/20 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SafeIcon icon={FiArrowRight} className="text-lg" />
                Join Room
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-gray-400"
        >
          <p className="mb-4">Built with React, Socket.io, and Monaco Editor</p>
          <div className="flex justify-center gap-6">
            <a href="#" className="hover:text-white transition-colors">
              <SafeIcon icon={FiGithub} className="text-2xl" />
            </a>
            <a href="#" className="hover:text-white transition-colors">
              <SafeIcon icon={FiPlay} className="text-2xl" />
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;