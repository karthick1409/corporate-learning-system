import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useSnackbar } from 'notistack';
import { apiGet, apiPost, apiPatch, getSession } from '../api';
import { useLoad } from '../hooks/useLoad';
import { useTableView } from '../hooks/useTableView';
import { PageHeader, LoadingState, MetricCard } from '../components/PageHeader';
import { DataTable } from '../components/DataTable';
import { RiskChip, StatusChip } from '../components/RiskChip';
import { LearningHistoryTabs } from '../components/LearningHistoryTabs';

export function ProfilesPage() {
  const { data, error, loading } = useLoad(() => apiGet('/api/v1/profiles'));
  const profileSearch = useTableView(data || []);

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Employee Learning Profiles"
        subtitle="Aggregated attendance, assessment scores, and score trends across the organization"
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <DataTable
        title="Profiles"
        columns={[
          { key: 'employeeNumber', label: 'ID' },
          { key: 'fullName', label: 'Name' },
          { key: 'attendancePctMandatory', label: 'Att %', render: (r) => r.attendancePctMandatory ?? '—' },
          { key: 'latestAssessmentPct', label: 'Score %', render: (r) => r.latestAssessmentPct ?? '—' },
          { key: 'scoreTrendDeclinePct', label: 'Trend ↓', render: (r) => r.scoreTrendDeclinePct ?? '—' },
        ]}
        rows={profileSearch.paged.map((p) => ({ ...p, id: p.employeeId }))}
        tableView={profileSearch}
        searchPlaceholder="Search ID, name, department…"
      />
    </>
  );
}

export function LearningRecordsPage() {
  const [searchParams] = useSearchParams();
  const { data: employees, error: empError, loading: empLoading } = useLoad(() => apiGet('/api/v1/employees'));
  const [employeeId, setEmployeeId] = useState(() => searchParams.get('employeeId') || '');
  const [tab, setTab] = useState('assessments');

  useEffect(() => {
    const fromUrl = searchParams.get('employeeId');
    if (!employees?.length) return;
    if (fromUrl && employees.some((e) => String(e.id) === fromUrl)) {
      setEmployeeId(fromUrl);
    } else if (!employeeId) {
      setEmployeeId(String(employees[0].id));
    }
  }, [employees, searchParams, employeeId]);

  const { data: history, error: histError, loading: histLoading } = useLoad(
    () => (employeeId ? apiGet(`/api/v1/profiles/${employeeId}/history`) : Promise.resolve(null)),
    [employeeId],
  );

  if (empLoading) return <LoadingState />;
  if (empError) return <Alert severity="error">{empError}</Alert>;

  const selected = (employees || []).find((e) => String(e.id) === employeeId);

  return (
    <>
      <PageHeader
        title="Learning Records"
        subtitle="Attendance, assessments, and milestones — select an employee to review their full learning history"
      />

      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
        <TextField
          select
          fullWidth
          size="small"
          label="Employee"
          value={employeeId}
          onChange={(e) => { setEmployeeId(e.target.value); setTab('assessments'); }}
          sx={{ maxWidth: 480 }}
        >
          {(employees || []).map((e) => (
            <MenuItem key={e.id} value={String(e.id)}>
              {e.fullName} ({e.employeeNumber}) — {e.department || 'No dept'}
            </MenuItem>
          ))}
        </TextField>
        {selected && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {selected.fullName} · {selected.employeeNumber} · {selected.department || '—'} · Role: {selected.roleId}
          </Typography>
        )}
      </Paper>

      {histLoading && <LoadingState rows={3} />}
      {histError && <Alert severity="error" sx={{ mb: 2 }}>{histError}</Alert>}
      {history && !histLoading && (
        <Paper sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h6" color="primary.main" gutterBottom>
            Learning history — {history.fullName}
          </Typography>
          <LearningHistoryTabs history={history} tab={tab} setTab={setTab} showClarification />
        </Paper>
      )}
    </>
  );
}

export function AuditPage() {
  const { data, error, loading } = useLoad(() => apiGet('/api/v1/audit'));
  const auditSearch = useTableView(data || []);

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Audit Trail"
        subtitle="Immutable log of system actions for compliance review (UC-REPORT-003)"
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <DataTable
        title="Audit Events"
        columns={[
          {
            key: 'createdAt',
            label: 'Time',
            render: (r) => String(r.createdAt).replace('T', ' ').slice(0, 19),
          },
          { key: 'action', label: 'Action' },
          { key: 'entity', label: 'Entity', render: (r) => `${r.entityType} ${r.entityId}` },
          { key: 'detailsJson', label: 'Details' },
        ]}
        rows={auditSearch.paged.map((a) => ({ ...a, id: a.id }))}
        tableView={auditSearch}
        searchPlaceholder="Search action, entity, details…"
      />
    </>
  );
}

export function ErrorsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { data, error, loading, reload } = useLoad(() => apiGet('/api/v1/ingestion-errors'));
  const errorSearch = useTableView(data || []);

  const resolve = (id) => {
    apiPost(`/api/v1/ingestion-errors/${id}/resolve`, {})
      .then(() => {
        enqueueSnackbar('Error resolved', { variant: 'success' });
        reload();
      })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const replay = (id) => {
    apiPost(`/api/v1/ingestion-errors/${id}/replay`, {})
      .then((r) => {
        enqueueSnackbar(`Replay OK: ${JSON.stringify(r)}`, { variant: 'success' });
        reload();
      })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Ingestion Error Queue"
        subtitle="Fix the underlying issue, then replay. Use Resolve to close without replay (UC-INGEST-005)"
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <DataTable
        title="Pending Errors"
        columns={[
          {
            key: 'id',
            label: 'ID',
            render: (r) => `${r.id}${r.correlationId ? ` (${r.correlationId})` : ''}`,
          },
          { key: 'sourceType', label: 'Source' },
          { key: 'errorMessage', label: 'Error' },
          {
            key: 'payloadJson',
            label: 'Payload',
            render: (r) => (
              <Typography variant="body2" noWrap sx={{ maxWidth: 240 }}>
                {r.payloadJson || '—'}
              </Typography>
            ),
          },
          {
            key: 'actions',
            label: '',
            render: (r) => (
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {r.payloadJson && (
                  <Button size="small" variant="contained" onClick={() => replay(r.id)}>Replay</Button>
                )}
                <Button size="small" variant="outlined" onClick={() => resolve(r.id)}>Resolve</Button>
              </Box>
            ),
          },
        ]}
        rows={errorSearch.paged.map((e) => ({ ...e, id: e.id }))}
        tableView={errorSearch}
        searchPlaceholder="Search source, error message, correlation…"
      />
    </>
  );
}

export function EmployeeSelfViewPage() {
  const session = getSession();
  const isEmployeeRole = session?.role === 'EMPLOYEE';
  const lockedNumber = isEmployeeRole ? session?.employeeNumber : null;
  const [employeeNumber, setEmployeeNumber] = useState(lockedNumber || 'EMP-ACTIVE-01');
  const [tab, setTab] = useState('assessments');

  const { data: employees } = useLoad(
    () => (isEmployeeRole ? Promise.resolve(null) : apiGet('/api/v1/employees')),
    [isEmployeeRole],
  );

  const activeNumber = lockedNumber || employeeNumber;

  const { data: profile, error: profileError, loading: profileLoading } = useLoad(
    () => apiGet(`/api/v1/profiles/me?employeeNumber=${encodeURIComponent(activeNumber)}`),
    [activeNumber],
  );

  const { data: history, error: histError, loading: histLoading } = useLoad(
    () => apiGet(`/api/v1/profiles/me/history?employeeNumber=${encodeURIComponent(activeNumber)}`),
    [activeNumber],
  );

  const recommended = profile?.recommendedActions
    ? (typeof profile.recommendedActions === 'string'
      ? JSON.parse(profile.recommendedActions)
      : profile.recommendedActions)
    : null;

  const interventionSearch = useTableView(profile?.interventions || []);

  return (
    <>
      <PageHeader
        title="My Learning"
        subtitle={
          isEmployeeRole
            ? 'Your personal learning profile, risk status, and history'
            : 'Employer demo: pick an employee to preview the employee self-service view'
        }
      />

      {!isEmployeeRole && (
        <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Preview as employee"
            value={employeeNumber}
            onChange={(e) => { setEmployeeNumber(e.target.value); setTab('assessments'); }}
            sx={{ maxWidth: 480 }}
          >
            {(employees || [{ employeeNumber: 'EMP-ACTIVE-01', fullName: 'Alex Morgan' }]).map((e) => (
              <MenuItem key={e.employeeNumber} value={e.employeeNumber}>
                {e.fullName} ({e.employeeNumber})
              </MenuItem>
            ))}
          </TextField>
        </Paper>
      )}

      {profileLoading && <LoadingState rows={3} />}
      {profileError && <Alert severity="error" sx={{ mb: 2 }}>{profileError}</Alert>}

      {profile && !profileLoading && (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <MetricCard title="Mandatory attendance" value={`${profile.attendancePctMandatory ?? '—'}%`} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <MetricCard title="Latest assessment" value={`${profile.latestAssessmentPct ?? '—'}%`} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <MetricCard title="Score trend decline" value={`${profile.scoreTrendDeclinePct ?? '—'}%`} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <MetricCard
                title="Risk level"
                value={profile.riskLevel || '—'}
                color={profile.riskLevel ? undefined : undefined}
              />
            </Grid>
          </Grid>

          {recommended?.recommendedInterventions?.length > 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Recommended actions</Typography>
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {recommended.recommendedInterventions.map((a) => <li key={a}>{a}</li>)}
              </Box>
            </Alert>
          )}

          {(profile.interventions || []).length > 0 && (
            <DataTable
              title="Your interventions"
              columns={[
                { key: 'type', label: 'Type' },
                { key: 'status', label: 'Status', render: (r) => <StatusChip label={r.status} /> },
                { key: 'assignee', label: 'Assignee', render: (r) => r.assignee || '—' },
                { key: 'createdAt', label: 'Created', render: (r) => r.createdAt || '—' },
              ]}
              rows={interventionSearch.paged.map((i) => ({ ...i, id: i.id }))}
              tableView={interventionSearch}
              searchPlaceholder="Search type, status, assignee…"
            />
          )}
        </>
      )}

      {histLoading && <LoadingState rows={3} />}
      {histError && <Alert severity="error" sx={{ mb: 2 }}>{histError}</Alert>}
      {history && !histLoading && (
        <Paper sx={{ p: 2.5, mt: 3, borderRadius: 2 }}>
          <Typography variant="h6" color="primary.main" gutterBottom>
            Learning history — {history.fullName}
          </Typography>
          <LearningHistoryTabs history={history} tab={tab} setTab={setTab} showClarification />
        </Paper>
      )}
    </>
  );
}
