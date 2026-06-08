import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import { apiGet } from '../api';
import { useLoad } from '../hooks/useLoad';
import { employeeSearchText, rankEmployeeSearch } from '../utils/search';

export function EmployeeSearchSelect({ value, onChange, cohortDepartment, placeholder }) {
  const { data: employees, loading, error } = useLoad(() => apiGet('/api/v1/employees'));
  const { data: atRisk } = useLoad(() => apiGet('/api/v1/risk/at-risk'), []);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const rootRef = useRef(null);

  const atRiskByEmployeeId = useMemo(() => {
    const map = new Map();
    (atRisk || []).forEach((r) => map.set(String(r.employeeId), r.riskLevel));
    return map;
  }, [atRisk]);

  const assignable = useMemo(() => {
    let list = (employees || []).filter((e) => e.status === 'ACTIVE');
    if (cohortDepartment) {
      list = list.filter((e) => (e.department || '').toLowerCase() === cohortDepartment.toLowerCase());
    }
    const q = query.trim().toLowerCase();
    if (!q) {
      return [...list].sort((a, b) => {
        const aRisk = atRiskByEmployeeId.has(String(a.id)) ? 0 : 1;
        const bRisk = atRiskByEmployeeId.has(String(b.id)) ? 0 : 1;
        if (aRisk !== bRisk) return aRisk - bRisk;
        return (a.fullName || '').localeCompare(b.fullName || '');
      });
    }
    return list
      .filter((e) => employeeSearchText(e).includes(q))
      .sort((a, b) => rankEmployeeSearch(a, q) - rankEmployeeSearch(b, q) || (a.fullName || '').localeCompare(b.fullName || ''));
  }, [employees, cohortDepartment, query, atRiskByEmployeeId]);

  const options = useMemo(() => assignable.slice(0, 12), [assignable]);
  const selected = (employees || []).find((e) => String(e.id) === String(value));

  useEffect(() => { setFocusIndex(0); }, [query, options.length]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const pick = (employee) => {
    onChange(String(employee.id), employee);
    setQuery('');
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) { setOpen(true); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusIndex((i) => Math.min(i + 1, Math.max(options.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setFocusIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && options[focusIndex]) { e.preventDefault(); pick(options[focusIndex]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  const displayValue = open ? query : (selected ? `${selected.fullName} (${selected.employeeNumber})` : '');

  return (
    <Box ref={rootRef} sx={{ position: 'relative', maxWidth: 480 }}>
      <TextField
        fullWidth
        size="small"
        placeholder={placeholder || 'Search by name, employee number, or department…'}
        value={displayValue}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        autoComplete="off"
      />
      {loading && <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>Loading employees…</Typography>}
      {error && <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>{error}</Typography>}
      {open && !loading && !error && (
        <Paper elevation={4} sx={{ position: 'absolute', zIndex: 20, left: 0, right: 0, top: 'calc(100% + 4px)', maxHeight: 280, overflow: 'auto' }}>
          <List dense disablePadding>
            {options.length === 0 ? (
              <ListItemButton disabled><ListItemText primary="No matching active employees" /></ListItemButton>
            ) : options.map((e, idx) => {
              const risk = atRiskByEmployeeId.get(String(e.id));
              return (
                <ListItemButton
                  key={e.id}
                  selected={idx === focusIndex}
                  onMouseEnter={() => setFocusIndex(idx)}
                  onClick={() => pick(e)}
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {e.fullName}
                        {risk && <Chip label={`AT-RISK ${risk}`} size="small" color="error" variant="outlined" />}
                      </Box>
                    }
                    secondary={`${e.employeeNumber} · ${e.department || 'No dept'} · ${e.roleId}`}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Paper>
      )}
      {selected && !open && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          Selected: {selected.fullName} · {selected.employeeNumber} · {selected.department || '—'}
          {atRiskByEmployeeId.get(String(selected.id)) && ` · ${atRiskByEmployeeId.get(String(selected.id))} risk`}
        </Typography>
      )}
    </Box>
  );
}
