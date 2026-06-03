import { useEffect, useState, useCallback } from 'react';
import { api, getError } from './api';
import { useToast } from '../components/Toast';

// Generic paginated-list hook with debounced search + extra filters.
export function useList(path, { initial = {} } = {}) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(initial);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...(search ? { search } : {}), ...clean(filters) };
      const { data } = await api.get(path, { params });
      setRows(data.data);
      setPagination(data.pagination);
    } catch (e) { toast.error(getError(e)); }
    finally { setLoading(false); }
  }, [path, page, search, JSON.stringify(filters)]);

  useEffect(() => {
    const t = setTimeout(fetch, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetch]);

  return {
    rows, pagination, loading, page, setPage,
    search, setSearch: (v) => { setPage(1); setSearch(v); },
    filters, setFilter: (k, v) => { setPage(1); setFilters((f) => ({ ...f, [k]: v })); },
    refetch: fetch,
  };
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));
