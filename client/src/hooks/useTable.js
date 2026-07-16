import { useEffect, useState } from 'react';
import { getTableByNumber } from '../api/table.api';

export default function useTable(tableNumber) {
  const [table, setTable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getTableByNumber(tableNumber)
      .then((res) => {
        if (active) setTable(res.data.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Table not found');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tableNumber]);

  return { table, loading, error };
}
