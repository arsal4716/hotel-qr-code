import { useEffect, useState } from 'react';
import { getOrderById } from '../api/order.api';
import useSocket from './useSocket';

export default function useOrder(orderId, tableNumber) {
  const socket = useSocket();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getOrderById(orderId)
      .then((res) => {
        if (active) setOrder(res.data.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Order not found');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  useEffect(() => {
    if (!tableNumber) return undefined;

    socket.emit('join-table', { tableNumber: Number(tableNumber) });

    const handleStatus = (payload) => {
      if (String(payload.orderId) === String(orderId)) {
        setOrder((prev) => (prev ? { ...prev, status: payload.status } : prev));
      }
    };

    socket.on('order:status', handleStatus);

    return () => {
      socket.off('order:status', handleStatus);
    };
  }, [socket, tableNumber, orderId]);

  return { order, loading, error };
}
