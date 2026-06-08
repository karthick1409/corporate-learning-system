import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import { TABLE_PAGE_SIZE } from '../hooks/useTableView';

export function DataTable({
  title,
  columns,
  rows,
  tableView,
  searchPlaceholder = 'Search records…',
  emptyMessage,
  toolbar,
}) {
  const tv = tableView;
  const showEmptyFilter = tv.count === 0 && tv.total > 0;

  return (
    <Paper sx={{ p: 2.5, borderRadius: 2 }}>
      {title && (
        <Typography variant="h6" color="primary.main" sx={{ mb: 2 }}>
          {title}
        </Typography>
      )}
      {toolbar}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
        <TextField
          size="small"
          placeholder={searchPlaceholder}
          value={tv.query}
          onChange={(e) => tv.setQuery(e.target.value)}
          sx={{ minWidth: 240, flex: 1, maxWidth: 400 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />
        <Typography variant="body2" color="text.secondary">
          {tv.count === tv.total
            ? `${tv.total} record${tv.total === 1 ? '' : 's'}`
            : `${tv.count} of ${tv.total} records`}
        </Typography>
      </Box>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              {columns.map((col) => (
                <TableCell key={col.key || col.label} sx={{ fontWeight: 700 }}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow
                key={row.id ?? row.key ?? idx}
                hover
                sx={{ '&:last-child td': { border: 0 } }}
              >
                {columns.map((col) => (
                  <TableCell key={col.key || col.label}>
                    {col.render ? col.render(row) : row[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {showEmptyFilter && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 3, color: 'text.secondary', fontStyle: 'italic' }}>
                  {emptyMessage || `No records match "${tv.query}"`}
                </TableCell>
              </TableRow>
            )}
            {tv.total === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  No records found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {tv.count > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Showing {tv.rangeStart}–{tv.rangeEnd} of {tv.count} (page size {TABLE_PAGE_SIZE})
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button size="small" variant="outlined" disabled={tv.page <= 1} onClick={() => tv.setPage(tv.page - 1)}>
              Previous
            </Button>
            <Typography variant="caption">Page {tv.page} of {tv.totalPages}</Typography>
            <Button size="small" variant="outlined" disabled={tv.page >= tv.totalPages} onClick={() => tv.setPage(tv.page + 1)}>
              Next
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
}
