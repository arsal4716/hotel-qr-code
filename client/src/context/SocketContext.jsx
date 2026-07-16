import { createContext, useMemo } from 'react';
import { io } from 'socket.io-client';

export const SocketContext = createContext(null);

let socketInstance = null;

function getSocket() {
  if (!socketInstance) {
    socketInstance = io(import.meta.env.VITE_SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });
  }
  return socketInstance;
}

export function SocketProvider({ children }) {
  const socket = useMemo(() => getSocket(), []);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}
