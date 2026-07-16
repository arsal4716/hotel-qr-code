import { useContext } from 'react';
import { SocketContext } from '../context/SocketContext.jsx';

export default function useSocket() {
  const socket = useContext(SocketContext);
  if (!socket) throw new Error('useSocket must be used within a SocketProvider');
  return socket;
}
