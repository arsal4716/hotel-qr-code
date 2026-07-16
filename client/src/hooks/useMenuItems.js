import { useEffect, useState } from 'react';
import { getMenuItems } from '../api/menu.api';

export default function useMenuItems(categorySlug) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getMenuItems(categorySlug)
      .then((res) => {
        if (active) setItems(res.data.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load menu items');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug]);

  return { items, loading, error };
}
