import { useEffect, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Popover from '@mui/material/Popover';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { apiGet, apiPatch, getSession } from '../api';

export function NotificationBell() {
  const session = getSession();
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [anchor, setAnchor] = useState(null);

  const load = () => {
    if (!session?.role) return;
    apiGet('/api/v1/notifications/unread-count').then((r) => setCount(r.count)).catch(() => {});
    apiGet('/api/v1/notifications?unreadOnly=true').then(setItems).catch(() => {});
  };

  useEffect(load, [session?.role]);

  const markRead = (id) => {
    apiPatch(`/api/v1/notifications/${id}/read`, {}).then(load);
  };

  if (!session || session.role === 'INTEGRATOR') return null;

  return (
    <>
      <IconButton color="inherit" onClick={(e) => { setAnchor(e.currentTarget); load(); }}>
        <Badge badgeContent={count} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 340, maxHeight: 360 } }}
      >
        <Typography variant="subtitle2" sx={{ px: 2, py: 1.5, fontWeight: 700 }}>Notifications</Typography>
        <List dense disablePadding>
          {items.length === 0 ? (
            <ListItem><ListItemText primary="No unread notifications" secondary="You're all caught up" /></ListItem>
          ) : items.map((n) => (
            <ListItem key={n.id} divider sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <ListItemText primary={n.title} secondary={n.message} />
              <Button size="small" onClick={() => markRead(n.id)} sx={{ mt: 0.5 }}>Mark read</Button>
            </ListItem>
          ))}
        </List>
      </Popover>
    </>
  );
}
