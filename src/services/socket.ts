import { io, Socket } from 'socket.io-client';

// same origin as the REST API
const URL = 'https://hiring-dev.internal.kloudspot.com';

// Socket events (found by connecting with onAny + running /api/sim/start):
//   'alert'          → { eventId, ts, direction, personName, severity, zoneName, ... }
//   'live_occupancy' → triggers when occupancy count changes for a zone

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const token = localStorage.getItem('token') ?? '';
    socket = io(URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: false,     // we connect manually in DashboardLayout
    });
  }
  return socket;
}

export function connectSocket(): Socket {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;      // clear so next connect gets a fresh instance with updated token
  }
}
