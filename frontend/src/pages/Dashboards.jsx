import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import LinkMui from '@mui/material/Link';
import RefreshIcon from '@mui/icons-material/Refresh';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useSnackbar } from 'notistack';
import { apiGet, apiPost } from '../api';
import { useLoad } from '../hooks/useLoad';
import { useTableView } from '../hooks/useTableView';
import { PageHeader, LoadingState, MetricCard } from '../components/PageHeader';
import { DataTable } from '../components/DataTable';
import { RiskChip } from '../components/RiskChip';
import { fmtActions } from '../utils/format';
import { AtRiskBySeverityChart, RiskEvaluationTrendChart, InterventionEffectivenessChart } from '../charts';
import { downloadReport } from '../utils/download';

export function LndDashboard() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { data: dash, error, loading, reload } = useLoad(() => apiGet('/api/v1/dashboard/lnd'));
  const { data: atRisk, reload: reloadRisk } = useLoad(() => apiGet('/api/v1/risk/at-risk'), []);
  const atRiskSearch = useTableView(atRisk || []);

  const runRisk = () => {
    apiPost('/api/v1/risk/evaluate', {})
      .then((r) => {
        enqueueSnackbar(`Evaluated ${r.employeesEvaluated} employees — ${r.atRiskCount} at-risk`, { variant: 'success' });
        reload(); reloadRisk();
      })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="L&D Dashboard"
        subtitle="Operational overview — KPIs, at-risk queue, and risk evaluation trends"
        actions={
          <>
            <Button variant="contained" startIcon={<PlayArrowIcon />} onClick={runRisk}>Run Risk Evaluation</Button>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => { reload(); reloadRisk(); }}>Refresh</Button>
          </>
        }
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricCard title="Active Employees" value={dash?.activeEmployees} />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricCard title="At-Risk" value={dash?.atRiskCount} color="#dc2626" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricCard title="Ingestion Errors" value={dash?.ingestionErrors} color="#d97706" onClick={() => navigate('/errors')} />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricCard
            title="Ingestion Health"
            value={dash?.ingestionHealthStatus || '—'}
            subtitle={dash?.lastIngestAt ? `Last: ${String(dash.lastIngestAt).slice(0, 19).replace('T', ' ')}` : 'No ingest yet'}
            action={<LinkMui component={Link} to="/errors" variant="caption">View error queue →</LinkMui>}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricCard title="Active Rules" value={dash?.activeRules} />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
            <Typography variant="h6" color="primary.main" gutterBottom>At-Risk by Severity</Typography>
            <AtRiskBySeverityChart byLevel={dash?.atRiskByLevel} />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
            <Typography variant="h6" color="primary.main" gutterBottom>Risk Evaluation Trend (7 days)</Typography>
            <RiskEvaluationTrendChart trend={dash?.atRiskTrend} />
          </Paper>
        </Grid>
      </Grid>

      <DataTable
        title="At-Risk Queue"
        columns={[
          { key: 'fullName', label: 'Employee', render: (r) => (
            <LinkMui component="button" variant="body2" onClick={() => navigate(`/learning-records?employeeId=${r.employeeId}`)} sx={{ fontWeight: 600 }}>
              {r.fullName}
            </LinkMui>
          )},
          { key: 'department', label: 'Dept' },
          { key: 'riskLevel', label: 'Risk', render: (r) => <RiskChip level={r.riskLevel} /> },
          { key: 'actions', label: 'Recommended', render: (r) => fmtActions(r.recommendedActions) },
        ]}
        rows={atRiskSearch.paged.map((r) => ({ ...r, id: r.employeeId }))}
        tableView={atRiskSearch}
        searchPlaceholder="Search employee, department, risk…"
      />
    </>
  );
}

export function TrainerDashboard() {
  const navigate = useNavigate();
  const { data, error, loading } = useLoad(() => apiGet('/api/v1/dashboard/trainer?department=Operations'));
  const cohortSearch = useTableView(data?.cohortAtRisk || []);
  if (loading) return <LoadingState />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <>
      <PageHeader title="Trainer Dashboard" subtitle="Operations cohort — at-risk learners and open interventions" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Cohort Size" value={data?.cohortSize} /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="At-Risk in Cohort" value={data?.atRiskInCohort} color="#dc2626" /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Open Interventions" value={data?.openInterventions} /></Grid>
      </Grid>
      <DataTable
        title="Cohort At-Risk"
        columns={[
          { key: 'fullName', label: 'Employee' },
          { key: 'riskLevel', label: 'Risk', render: (r) => <RiskChip level={r.riskLevel} /> },
          { key: 'actions', label: 'Actions', render: (r) => fmtActions(r.recommendedActions) },
          { key: 'review', label: 'Review', render: (r) => (
            <Button size="small" onClick={() => navigate(r.employeeId ? `/learning-records?employeeId=${r.employeeId}` : '/profiles')}>
              Learning records
            </Button>
          )},
        ]}
        rows={cohortSearch.paged.map((r) => ({ ...r, id: r.employeeNumber }))}
        tableView={cohortSearch}
        searchPlaceholder="Search employee, risk…"
      />
    </>
  );
}

export function ComplianceDashboard() {
  const { enqueueSnackbar } = useSnackbar();
  const { data, error, loading, reload } = useLoad(() => apiGet('/api/v1/dashboard/compliance'));
  const { data: reportHistory, reload: reloadReports } = useLoad(() => apiGet('/api/v1/reports'));
  const deadlineSearch = useTableView(data?.complianceDeadlines || []);
  const historySearch = useTableView(reportHistory || []);
  const [reportId, setReportId] = useState(null);
  const [reportType, setReportType] = useState('COMPLIANCE_SUMMARY');

  const generate = () => {
    const end = new Date().toISOString().slice(0, 10);
    const start = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
    apiPost('/api/v1/reports/compliance', { periodStart: start, periodEnd: end, reportType })
      .then((r) => { setReportId(r.id); enqueueSnackbar(`Report #${r.id} generated`, { variant: 'success' }); reload(); reloadReports(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Compliance Dashboard" subtitle="Generate audit-ready reports and export as CSV, HTML, or PDF" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>Report type</Typography>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <option value="COMPLIANCE_SUMMARY">Compliance Summary</option>
              <option value="AT_RISK_LEARNER_LIST">At-Risk Learner List</option>
              <option value="INTERVENTION_EFFECTIVENESS">Intervention Effectiveness Summary</option>
            </select>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button variant="contained" onClick={generate} sx={{ mt: { sm: 2.5 } }}>Generate Compliance Report</Button>
          </Grid>
          {reportId && (
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" sx={{ mr: 1, display: 'inline' }}>Export report #{reportId}:</Typography>
              {['csv', 'html', 'pdf'].map((fmt) => (
                <Button key={fmt} size="small" variant="outlined" sx={{ mr: 1, mt: 1 }}
                  onClick={() => downloadReport(reportId, fmt)}>
                  {fmt.toUpperCase()}
                </Button>
              ))}
            </Grid>
          )}
        </Grid>
      </Paper>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="At-Risk (Org)" value={data?.atRiskCount} /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Reports Generated" value={data?.reportRunsTotal} /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Intervention Success Rate" value={`${data?.interventionEffectivenessRate}%`} color="#16a34a" /></Grid>
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" color="primary.main" gutterBottom>Intervention Effectiveness</Typography>
            <InterventionEffectivenessChart breakdown={data?.interventionEffectivenessBreakdown} rate={data?.interventionEffectivenessRate} />
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DataTable
          title="Report History"
          columns={[
            { key: 'id', label: 'ID' },
            { key: 'reportType', label: 'Type', render: (r) => r.reportType || 'COMPLIANCE_SUMMARY' },
            { key: 'period', label: 'Period', render: (r) => `${r.periodStart} — ${r.periodEnd}` },
            { key: 'department', label: 'Department', render: (r) => r.department || 'ALL' },
            { key: 'generatedAt', label: 'Generated', render: (r) => (r.generatedAt ? String(r.generatedAt).slice(0, 19).replace('T', ' ') : '—') },
            { key: 'export', label: 'Export', render: (r) => ['csv', 'html', 'pdf'].map((fmt) => (
              <Button key={fmt} size="small" variant="text" onClick={() => downloadReport(r.id, fmt)}>{fmt.toUpperCase()}</Button>
            ))},
          ]}
          rows={historySearch.paged.map((r) => ({ ...r, id: r.id }))}
          tableView={historySearch}
          searchPlaceholder="Search report ID, period, department…"
        />
        <DataTable
          title="Compliance Deadlines"
          columns={[{ key: 'report', label: 'Report' }, { key: 'dueDate', label: 'Due' }]}
          rows={deadlineSearch.paged.map((d, i) => ({ ...d, id: i }))}
          tableView={deadlineSearch}
          searchPlaceholder="Search report, due date…"
        />
      </Box>
    </>
  );
}

export function TeamDashboard() {
  const { data, error, loading } = useLoad(() => apiGet('/api/v1/dashboard/team'));
  const teamSearch = useTableView(data?.teamMembers || []);
  if (loading) return <LoadingState />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <>
      <PageHeader title="Team Dashboard" subtitle="Read-only team compliance summary for direct reports" />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Team Size" value={data?.teamSize} /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="At-Risk" value={data?.atRiskCount} color="#dc2626" /></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><MetricCard title="Team Compliance" value={`${data?.teamCompliancePct}%`} color="#16a34a" /></Grid>
      </Grid>
      <DataTable
        title="Direct Reports"
        columns={[
          { key: 'fullName', label: 'Employee' },
          { key: 'department', label: 'Department' },
          { key: 'riskLevel', label: 'Risk', render: (r) => <RiskChip level={r.riskLevel} /> },
        ]}
        rows={teamSearch.paged.map((r) => ({ ...r, id: r.employeeNumber }))}
        tableView={teamSearch}
        searchPlaceholder="Search employee, risk…"
      />
    </>
  );
}
