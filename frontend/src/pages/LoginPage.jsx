import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SchoolIcon from '@mui/icons-material/School';
import LoginIcon from '@mui/icons-material/Login';
import { apiGet, clearSession, setSession, oauthLogin } from '../api';
import { useLoad } from '../hooks/useLoad';
import { ROLE_HOME } from '../constants/nav';

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busyRole, setBusyRole] = useState('');
  const [oauthUser, setOauthUser] = useState('trainer');
  const [oauthPass, setOauthPass] = useState('demo');
  const { data: demoUsers, loading: usersLoading } = useLoad(() => apiGet('/api/v1/auth/demo-users'));

  const applySession = (session) => {
    clearSession();
    setSession(session);
    navigate(ROLE_HOME[session.role] || '/lnd');
  };

  const signInEmployer = () => {
    setError('');
    applySession({ role: 'LND_ADMIN', name: 'Employer Admin', ingestApiKey: 'demo-ingest-key' });
  };

  const signInDemoUser = (user) => {
    setError('');
    setBusyRole(user.role);
    oauthLogin(user.oauthUsername, 'demo')
      .then((tok) => {
        const session = { role: tok.role, name: tok.name, accessToken: tok.access_token };
        const empNo = tok.employeeNumber || user.employeeNumber;
        if (empNo) session.employeeNumber = empNo;
        if (user.role === 'INTEGRATOR' || user.role === 'LND_ADMIN') session.ingestApiKey = 'demo-ingest-key';
        applySession(session);
      })
      .catch((e) => setError(e.message))
      .finally(() => setBusyRole(''));
  };

  const signInOAuthForm = (e) => {
    e.preventDefault();
    setError('');
    setBusyRole('oauth');
    oauthLogin(oauthUser.trim(), oauthPass)
      .then((tok) => {
        const session = { role: tok.role, name: tok.name, accessToken: tok.access_token };
        if (tok.employeeNumber) session.employeeNumber = tok.employeeNumber;
        if (tok.role === 'INTEGRATOR' || tok.role === 'LND_ADMIN') session.ingestApiKey = 'demo-ingest-key';
        applySession(session);
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusyRole(''));
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a365d 0%, #009688 100%)',
      p: 2,
    }}>
      <Paper elevation={8} sx={{ maxWidth: 480, width: '100%', p: 4, borderRadius: 3 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <SchoolIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 1 }} />
          <Typography variant="h5" fontWeight={700} color="primary.main">Corporate Learning Tracker</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Progress, intervention & compliance tracking
          </Typography>
        </Box>

        <Button fullWidth variant="contained" size="large" startIcon={<LoginIcon />}
          onClick={signInEmployer} sx={{ py: 1.5, mb: 2 }}>
          Sign in as Employer
        </Button>

        <Divider sx={{ my: 2 }}>
          <Typography variant="caption" color="text.secondary">Role-based demo login</Typography>
        </Divider>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Each role lands on its dashboard. Password: <strong>demo</strong>
        </Typography>

        {usersLoading && <Typography variant="body2" color="text.secondary">Loading demo accounts…</Typography>}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {(demoUsers || []).map((user) => (
            <Button key={user.role} variant="outlined" fullWidth disabled={!!busyRole}
              onClick={() => signInDemoUser(user)} sx={{ justifyContent: 'flex-start', textAlign: 'left' }}>
              {busyRole === user.role ? 'Signing in…' : user.description}
            </Button>
          ))}
        </Box>

        <Accordion elevation={0} sx={{ mt: 2, '&:before': { display: 'none' }, bgcolor: 'grey.50' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="body2" fontWeight={600}>OAuth username / password</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box component="form" onSubmit={signInOAuthForm}>
              <TextField fullWidth size="small" label="Username" value={oauthUser} sx={{ mb: 2 }}
                onChange={(e) => setOauthUser(e.target.value)} placeholder="e.g. trainer, employee.risk" />
              <TextField fullWidth size="small" type="password" label="Password" value={oauthPass} sx={{ mb: 2 }}
                onChange={(e) => setOauthPass(e.target.value)} />
              <Button type="submit" variant="outlined" disabled={!!busyRole}>
                {busyRole === 'oauth' ? 'Signing in…' : 'Sign in with OAuth'}
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </Paper>
    </Box>
  );
}
