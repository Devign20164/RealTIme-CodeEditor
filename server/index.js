const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Store room data
const rooms = new Map();
const userRooms = new Map();

// Operational Transform for conflict resolution
class Operation {
  constructor(type, position, content, userId) {
    this.type = type; // 'insert' or 'delete'
    this.position = position;
    this.content = content;
    this.userId = userId;
    this.timestamp = Date.now();
  }

  // Transform this operation against another operation
  transform(other) {
    if (this.timestamp < other.timestamp) {
      return this; // This operation came first, no change needed
    }

    if (other.type === 'insert') {
      if (this.position >= other.position) {
        return new Operation(
          this.type,
          this.position + other.content.length,
          this.content,
          this.userId
        );
      }
    } else if (other.type === 'delete') {
      if (this.position >= other.position + other.content.length) {
        return new Operation(
          this.type,
          this.position - other.content.length,
          this.content,
          this.userId
        );
      } else if (this.position >= other.position) {
        return new Operation(
          this.type,
          other.position,
          this.content,
          this.userId
        );
      }
    }

    return this;
  }
}

class Room {
  constructor(id) {
    this.id = id;
    this.users = new Map();
    this.document = '// Welcome to Collaborative Code Editor\n// Start typing to see real-time collaboration in action!\n\nfunction hello() {\n  console.log("Hello, World!");\n}\n\nhello();';
    this.operations = [];
    this.versions = [];
    this.language = 'javascript';
  }

  addUser(user) {
    this.users.set(user.id, user);
  }

  removeUser(userId) {
    this.users.delete(userId);
  }

  getUsers() {
    return Array.from(this.users.values());
  }

  applyOperation(operation) {
    // Transform operation against all subsequent operations
    let transformedOp = operation;
    for (let i = this.operations.length - 1; i >= 0; i--) {
      const existingOp = this.operations[i];
      if (existingOp.timestamp > operation.timestamp) {
        transformedOp = transformedOp.transform(existingOp);
      }
    }

    // Apply the transformed operation to the document
    if (transformedOp.type === 'insert') {
      this.document = 
        this.document.slice(0, transformedOp.position) +
        transformedOp.content +
        this.document.slice(transformedOp.position);
    } else if (transformedOp.type === 'delete') {
      this.document = 
        this.document.slice(0, transformedOp.position) +
        this.document.slice(transformedOp.position + transformedOp.content.length);
    }

    this.operations.push(transformedOp);
    return transformedOp;
  }

  saveVersion(version) {
    this.versions.unshift({
      ...version,
      content: this.document
    });
    
    // Keep only last 50 versions
    if (this.versions.length > 50) {
      this.versions = this.versions.slice(0, 50);
    }
  }
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, user }) => {
    console.log(`User ${user.name} joining room ${roomId}`);
    
    // Leave previous room if any
    const previousRoom = userRooms.get(socket.id);
    if (previousRoom) {
      socket.leave(previousRoom);
      const room = rooms.get(previousRoom);
      if (room) {
        room.removeUser(socket.id);
        socket.to(previousRoom).emit('user-left', socket.id);
        socket.to(previousRoom).emit('users-list', room.getUsers());
      }
    }

    // Join new room
    socket.join(roomId);
    userRooms.set(socket.id, roomId);

    // Create room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Room(roomId));
    }

    const room = rooms.get(roomId);
    const userWithSocket = { ...user, socketId: socket.id };
    room.addUser(userWithSocket);

    // Send current state to new user
    socket.emit('document-state', {
      content: room.document,
      language: room.language,
      versions: room.versions
    });

    // Notify others of new user
    socket.to(roomId).emit('user-joined', userWithSocket);
    
    // Send updated users list to all
    io.to(roomId).emit('users-list', room.getUsers());
  });

  socket.on('code-change', ({ roomId, operation, userId }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    try {
      // Create operation object
      const op = new Operation(
        operation.type,
        operation.position,
        operation.content,
        userId
      );

      // Apply operational transform
      const transformedOp = room.applyOperation(op);

      // Broadcast to other users in the room
      socket.to(roomId).emit('code-change', {
        operation: transformedOp,
        userId,
        document: room.document
      });

    } catch (error) {
      console.error('Error applying operation:', error);
      socket.emit('operation-error', { error: error.message });
    }
  });

  socket.on('cursor-position', ({ roomId, userId, position, user }) => {
    socket.to(roomId).emit('cursor-position', {
      userId,
      position,
      user
    });
  });

  socket.on('save-version', ({ roomId, version }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    room.saveVersion(version);
    io.to(roomId).emit('version-saved', version);
  });

  socket.on('language-change', ({ roomId, language }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    room.language = language;
    socket.to(roomId).emit('language-changed', language);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    const roomId = userRooms.get(socket.id);
    if (roomId) {
      const room = rooms.get(roomId);
      if (room) {
        room.removeUser(socket.id);
        socket.to(roomId).emit('user-left', socket.id);
        socket.to(roomId).emit('users-list', room.getUsers());
        
        // Clean up empty rooms
        if (room.getUsers().length === 0) {
          rooms.delete(roomId);
        }
      }
      userRooms.delete(socket.id);
    }
  });

  // Heartbeat for connection monitoring
  socket.on('ping', () => {
    socket.emit('pong');
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Collaborative Code Editor Server running on port ${PORT}`);
  console.log('Features:');
  console.log('- Real-time document synchronization');
  console.log('- Operational Transform for conflict resolution');
  console.log('- User presence and cursor tracking');
  console.log('- Version history management');
  console.log('- WebSocket-based communication');
});