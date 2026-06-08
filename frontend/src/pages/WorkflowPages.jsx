import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { useSnackbar } from 'notistack';
import { apiGet, apiPost, apiPut, apiPatch, getSession, authHeaders, uploadCsv } from '../api';
import { useLoad } from '../hooks/useLoad';
import { useTableView } from '../hooks/useTableView';
import { PageHeader, LoadingState } from '../components/PageHeader';
import { DataTable } from '../components/DataTable';
import { RiskChip, StatusChip } from '../components/RiskChip';
import { EmployeeSearchSelect } from '../components/EmployeeSearchSelect';
import { RuleFormFields } from '../components/RuleFormFields';
import { parseRuleForm, INGEST_SAMPLES } from '../utils/format';

const DEFAULT_RULE_FORM = {
  ruleId: 'R-CUSTOM-01',
  name: 'Custom Attendance Rule',
  severity: 'MEDIUM',
  metric: 'attendance_percentage',
  operator: 'less_than',
  value: '80',
  scope: 'mandatory_courses',
  alertRole: 'ld_admin',
  interventionType: 'remedial_training',
};

export function InterventionsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const session = getSession();
  const isLnd = session?.role === 'LND_ADMIN';
  const isTrainer = session?.role === 'TRAINER';
  const { data, error, loading, reload } = useLoad(() => apiGet('/api/v1/interventions'));
  const [pendingOnly, setPendingOnly] = useState(false);
  const filteredData = useMemo(() => {
    const rows = data || [];
    return pendingOnly ? rows.filter((i) => i.status === 'PENDING_APPROVAL') : rows;
  }, [data, pendingOnly]);
  const interventionSearch = useTableView(filteredData);
  const [form, setForm] = useState({ employeeId: '', type: 'REMEDIAL_TRAINING', assignee: 'Sarah Jenkins', notes: '' });
  const [outcomeId, setOutcomeId] = useState('');

  const assign = () => {
    if (!form.employeeId) {
      enqueueSnackbar('Select an employee before assigning', { variant: 'warning' });
      return;
    }
    apiPost('/api/v1/interventions', { ...form, employeeId: Number(form.employeeId), requireApproval: isTrainer || !isLnd })
      .then(() => { enqueueSnackbar(isLnd ? 'Intervention assigned' : 'Submitted for L&D approval', { variant: 'success' }); reload(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const approve = (id) => {
    apiPost(`/api/v1/interventions/${id}/approve`, {})
      .then(() => { enqueueSnackbar('Intervention approved', { variant: 'success' }); reload(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const recordOutcome = () => {
    apiPost(`/api/v1/interventions/${outcomeId}/outcome`, { outcome: 'COMPLETED', summary: 'Sessions completed' })
      .then(() => { enqueueSnackbar('Outcome recorded', { variant: 'success' }); reload(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const setInProgress = (id) => {
    apiPatch(`/api/v1/interventions/${id}/status`, { status: 'IN_PROGRESS', notes: 'Session started' })
      .then(() => reload()).catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Interventions" subtitle="Assign, track, and record outcomes for at-risk learners (UC-INTERVENTION-001)" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" color="primary.main" gutterBottom>Assign Intervention</Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>Employee</Typography>
              <EmployeeSearchSelect
                value={form.employeeId}
                cohortDepartment={isTrainer ? 'Operations' : null}
                onChange={(id) => setForm({ ...form, employeeId: id })}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {isTrainer ? 'Operations cohort — at-risk employees appear first.' : 'At-risk employees are highlighted.'}
              </Typography>
            </Box>
            <TextField fullWidth select size="small" label="Type" value={form.type} sx={{ mb: 2 }}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <MenuItem value="REMEDIAL_TRAINING">Remedial Training</MenuItem>
              <MenuItem value="COACHING">Coaching</MenuItem>
              <MenuItem value="MENTORING">Mentoring</MenuItem>
            </TextField>
            <TextField fullWidth size="small" label="Assignee" value={form.assignee} sx={{ mb: 2 }}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })} />
            <Button variant="contained" onClick={assign}>Assign</Button>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" color="primary.main" gutterBottom>Record Outcome (UC-INTERVENTION-004)</Typography>
            <TextField fullWidth size="small" label="Intervention ID" value={outcomeId} sx={{ mb: 2 }}
              onChange={(e) => setOutcomeId(e.target.value)} />
            <Button variant="contained" onClick={recordOutcome}>Record Outcome</Button>
          </Paper>
        </Grid>
      </Grid>

      <DataTable
        title="Intervention List"
        toolbar={isLnd && (
          <FormControlLabel
            control={<Checkbox checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)} />}
            label="Show pending approval only"
          />
        )}
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'fullName', label: 'Employee' },
          { key: 'type', label: 'Type' },
          { key: 'status', label: 'Status', render: (r) => <StatusChip label={r.status} /> },
          { key: 'effectiveness', label: 'Effectiveness', render: (r) => r.effectiveness || '—' },
          {
            key: 'actions', label: '', render: (r) => (
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {r.status === 'PENDING_APPROVAL' && isLnd && (
                  <Button size="small" variant="contained" onClick={() => approve(r.id)}>Approve</Button>
                )}
                {r.status === 'ASSIGNED' && (
                  <Button size="small" variant="outlined" onClick={() => setInProgress(r.id)}>Start</Button>
                )}
              </Box>
            ),
          },
        ]}
        rows={interventionSearch.paged.map((i) => ({ ...i, id: i.id }))}
        tableView={interventionSearch}
        searchPlaceholder="Search employee, type, status…"
      />
    </>
  );
}

export function RulesPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { data, error, loading, reload } = useLoad(() => apiGet('/api/v1/rules'));
  const ruleSearch = useTableView(data || []);
  const [dryResult, setDryResult] = useState(null);
  const [createForm, setCreateForm] = useState({ ...DEFAULT_RULE_FORM });
  const [editRuleId, setEditRuleId] = useState(null);

  const saveRule = () => {
    const req = editRuleId ? apiPut(`/api/v1/rules/${editRuleId}`, createForm) : apiPost('/api/v1/rules', createForm);
    req.then(() => {
      enqueueSnackbar(editRuleId ? 'Rule updated (draft saved)' : 'Rule draft created — activate when ready', { variant: 'success' });
      setEditRuleId(null);
      setCreateForm({ ...DEFAULT_RULE_FORM });
      reload();
    }).catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const startEditRule = (rule) => { setEditRuleId(rule.id); setCreateForm(parseRuleForm(rule)); };
  const cancelEditRule = () => { setEditRuleId(null); setCreateForm({ ...DEFAULT_RULE_FORM }); };

  const dryRun = () => {
    const def = '{"conditions":{"operator":"AND","criteria":[{"metric":"attendance_percentage","scope":"mandatory_courses","operator":"less_than","value":75}]}}';
    apiPost('/api/v1/rules/dry-run', { definitionJson: def, employeeIds: [2, 3] })
      .then(setDryResult).catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const activate = (id) => {
    apiPost(`/api/v1/rules/${id}/activate`, {})
      .then(() => { enqueueSnackbar('Rule activated', { variant: 'success' }); reload(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  const importYaml = () => {
    const yaml = `ruleId: R-YAML-01
name: YAML Imported Attendance Rule
severity: MEDIUM
conditions:
  operator: AND
  criteria:
    - metric: attendance_percentage
      scope: mandatory_courses
      operator: less_than
      value: 85
actions:
  alert: [trainer]
  intervention: [remedial_training]`;
    fetch('/api/v1/rules/import-yaml', {
      method: 'POST',
      headers: { ...authHeaders('/api/v1/rules/import-yaml'), 'Content-Type': 'text/plain' },
      body: yaml,
    })
      .then((r) => (r.ok ? r.json() : r.text().then((t) => { throw new Error(t); })))
      .then(() => { enqueueSnackbar('YAML rule imported as draft', { variant: 'success' }); reload(); })
      .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Risk Rules" subtitle="Create, edit, dry-run, and activate configurable JSON risk rules (UC-RISK-001)" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" color="primary.main" gutterBottom>
          {editRuleId ? 'Edit Risk Rule' : 'Create Risk Rule'}
        </Typography>
        <RuleFormFields form={createForm} setForm={setCreateForm} ruleIdDisabled={!!editRuleId} />
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={saveRule}>{editRuleId ? 'Save Changes' : 'Save as Draft'}</Button>
          {editRuleId && <Button variant="outlined" onClick={cancelEditRule}>Cancel</Button>}
          <Button variant="outlined" onClick={dryRun}>Dry-Run Sample</Button>
          <Button variant="outlined" onClick={importYaml}>Import YAML</Button>
        </Box>
      </Paper>

      {dryResult && (
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2, bgcolor: 'grey.50' }}>
          <Typography component="pre" variant="body2" sx={{ m: 0, whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(dryResult, null, 2)}
          </Typography>
        </Paper>
      )}

      <DataTable
        title={`Risk Rules (${(data || []).filter((r) => r.status === 'ACTIVE').length} active / ${ruleSearch.total} total)`}
        columns={[
          { key: 'ruleId', label: 'ID', render: (r) => `${r.ruleId} v${r.version}` },
          { key: 'name', label: 'Name' },
          { key: 'severity', label: 'Severity', render: (r) => <RiskChip level={r.severity} /> },
          { key: 'status', label: 'Status', render: (r) => <StatusChip label={r.status} /> },
          {
            key: 'actions', label: '', render: (r) => (
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {r.status === 'DRAFT' && <Button size="small" variant="outlined" onClick={() => activate(r.id)}>Activate</Button>}
                {(r.status === 'DRAFT' || r.status === 'ACTIVE') && (
                  <Button size="small" variant="text" onClick={() => startEditRule(r)}>Edit</Button>
                )}
              </Box>
            ),
          },
        ]}
        rows={ruleSearch.paged.map((r) => ({ ...r, id: r.id }))}
        tableView={ruleSearch}
        searchPlaceholder="Search rule ID, name, severity, status…"
      />
    </>
  );
}

export function IngestionPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [payload, setPayload] = useState(INGEST_SAMPLES.attendance);
  const [csvType, setCsvType] = useState('attendance');

  const loadSample = (key) => setPayload(INGEST_SAMPLES[key]);

  const ingest = (path) => {
    try {
      const body = JSON.parse(payload);
      apiPost(`/api/v1/ingest/${path}`, body)
        .then((r) => enqueueSnackbar(JSON.stringify(r), { variant: 'success' }))
        .catch((e) => enqueueSnackbar(e.message, { variant: 'error' }));
    } catch {
      enqueueSnackbar('Invalid JSON', { variant: 'error' });
    }
  };

  const onCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadCsv('/api/v1/ingest/csv', csvType, file)
      .then((r) => enqueueSnackbar(JSON.stringify(r), { variant: 'success' }))
      .catch((err) => enqueueSnackbar(err.message, { variant: 'error' }));
    e.target.value = '';
  };

  return (
    <>
      <PageHeader
        title="Data Ingestion"
        subtitle="POST attendance, assessments, and milestones via REST API (UC-INGEST-001/002/003). Uses X-API-Key: demo-ingest-key"
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" color="primary.main" gutterBottom>CSV Bulk Import</Typography>
            <TextField fullWidth select size="small" label="Type" value={csvType} sx={{ mb: 2 }}
              onChange={(ev) => setCsvType(ev.target.value)}>
              <MenuItem value="attendance">Attendance</MenuItem>
              <MenuItem value="assessments">Assessments</MenuItem>
              <MenuItem value="milestones">Milestones</MenuItem>
            </TextField>
            <Button variant="outlined" component="label" fullWidth>
              Choose CSV file
              <input type="file" accept=".csv,text/csv" hidden onChange={onCsvUpload} />
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Sample: docs/samples/attendance-import.csv
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" color="primary.main" gutterBottom>JSON Payload</Typography>
            <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button size="small" variant="outlined" onClick={() => loadSample('attendance')}>Sample: Attendance</Button>
              <Button size="small" variant="outlined" onClick={() => loadSample('assessments')}>Sample: Assessments</Button>
              <Button size="small" variant="outlined" onClick={() => loadSample('milestones')}>Sample: Milestones</Button>
            </Box>
            <TextField fullWidth multiline rows={8} value={payload} onChange={(e) => setPayload(e.target.value)}
              sx={{ mb: 2, fontFamily: 'monospace' }} />
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button variant="contained" onClick={() => ingest('attendance')}>Ingest Attendance</Button>
              <Button variant="outlined" onClick={() => ingest('assessments')}>Ingest Assessments</Button>
              <Button variant="outlined" onClick={() => ingest('milestones')}>Ingest Milestones</Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}

export function AdministrationPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [adminTab, setAdminTab] = useState('employees');
  const { data: employees, error: empError, loading: empLoading, reload: reloadEmployees } = useLoad(() => apiGet('/api/v1/employees'));
  const { data: departments, error: deptError, loading: deptLoading, reload: reloadDepartments } = useLoad(() => apiGet('/api/v1/departments'));
  const { data: competencies, error: compError, loading: compLoading, reload: reloadCompetencies } =
    useLoad(() => (adminTab === 'competencies' ? apiGet('/api/v1/competencies') : Promise.resolve(null)), [adminTab]);
  const { data: requirements, reload: reloadRequirements } =
    useLoad(() => (adminTab === 'competencies' ? apiGet('/api/v1/competency-requirements') : Promise.resolve(null)), [adminTab]);

  const employeeSearch = useTableView(employees || []);
  const departmentSearch = useTableView(departments || []);
  const competencySearch = useTableView(competencies || []);
  const requirementSearch = useTableView(requirements || []);

  const emptyEmployee = { employeeNumber: '', fullName: '', department: '', roleId: 'GENERAL', status: 'ACTIVE' };
  const emptyDepartment = { code: '', name: '', description: '', status: 'ACTIVE' };
  const emptyCompetency = { code: '', name: '', maxLevel: 5 };
  const emptyRequirement = { roleId: 'WAREHOUSE_OPERATOR', competencyId: '', requiredLevel: 1 };

  const [empForm, setEmpForm] = useState(emptyEmployee);
  const [empEditId, setEmpEditId] = useState(null);
  const [deptForm, setDeptForm] = useState(emptyDepartment);
  const [deptEditId, setDeptEditId] = useState(null);
  const [compForm, setCompForm] = useState(emptyCompetency);
  const [compEditId, setCompEditId] = useState(null);
  const [reqForm, setReqForm] = useState(emptyRequirement);

  const deptNames = (departments || []).map((d) => d.name);
  const notify = (msg, variant = 'success') => enqueueSnackbar(msg, { variant });

  const saveCompetency = () => {
    const req = compEditId ? apiPut(`/api/v1/competencies/${compEditId}`, compForm) : apiPost('/api/v1/competencies', compForm);
    req.then(() => {
      notify(compEditId ? 'Competency updated' : 'Competency created');
      setCompForm(emptyCompetency); setCompEditId(null); reloadCompetencies(); reloadRequirements();
    }).catch((e) => notify(e.message, 'error'));
  };

  const saveRequirement = () => {
    apiPost('/api/v1/competency-requirements', { ...reqForm, competencyId: Number(reqForm.competencyId), requiredLevel: Number(reqForm.requiredLevel) })
      .then(() => { notify('Role requirement saved'); reloadRequirements(); })
      .catch((e) => notify(e.message, 'error'));
  };

  const saveEmployee = () => {
    const req = empEditId ? apiPut(`/api/v1/employees/${empEditId}`, empForm) : apiPost('/api/v1/employees', empForm);
    req.then(() => {
      notify(empEditId ? 'Employee updated' : 'Employee created');
      setEmpForm(emptyEmployee); setEmpEditId(null); reloadEmployees();
    }).catch((e) => notify(e.message, 'error'));
  };

  const editEmployee = (e) => {
    setEmpEditId(e.id);
    setEmpForm({ employeeNumber: e.employeeNumber, fullName: e.fullName, department: e.department || '', roleId: e.roleId || 'GENERAL', status: e.status || 'ACTIVE' });
  };

  const saveDepartment = () => {
    const req = deptEditId ? apiPut(`/api/v1/departments/${deptEditId}`, deptForm) : apiPost('/api/v1/departments', deptForm);
    req.then(() => {
      notify(deptEditId ? 'Department updated' : 'Department created');
      setDeptForm(emptyDepartment); setDeptEditId(null); reloadDepartments(); reloadEmployees();
    }).catch((e) => notify(e.message, 'error'));
  };

  const editDepartment = (d) => {
    setDeptEditId(d.id);
    setDeptForm({ code: d.code, name: d.name, description: d.description || '', status: d.status || 'ACTIVE' });
  };

  if (empLoading || deptLoading || (adminTab === 'competencies' && compLoading)) return <LoadingState />;

  return (
    <>
      <PageHeader title="Administration" subtitle="Manage employees, departments, and competency catalog" />
      {(empError || deptError || compError) && <Alert severity="error" sx={{ mb: 2 }}>{empError || deptError || compError}</Alert>}

      <Tabs value={adminTab} onChange={(_, v) => setAdminTab(v)} sx={{ mb: 3 }}>
        <Tab value="employees" label="Employees & Depts" />
        <Tab value="competencies" label="Competencies" />
      </Tabs>

      {adminTab === 'competencies' ? (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                <Typography variant="h6" color="primary.main" gutterBottom>{compEditId ? 'Edit Competency' : 'Add Competency'}</Typography>
                <TextField fullWidth size="small" label="Code" value={compForm.code} disabled={!!compEditId} sx={{ mb: 2 }}
                  onChange={(e) => setCompForm({ ...compForm, code: e.target.value.toUpperCase() })} />
                <TextField fullWidth size="small" label="Name" value={compForm.name} sx={{ mb: 2 }}
                  onChange={(e) => setCompForm({ ...compForm, name: e.target.value })} />
                <TextField fullWidth size="small" type="number" label="Max Level (1–5)" value={compForm.maxLevel} sx={{ mb: 2 }}
                  onChange={(e) => setCompForm({ ...compForm, maxLevel: Number(e.target.value) })} inputProps={{ min: 1, max: 5 }} />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" onClick={saveCompetency}>{compEditId ? 'Save' : 'Add Competency'}</Button>
                  {compEditId && <Button variant="outlined" onClick={() => { setCompEditId(null); setCompForm(emptyCompetency); }}>Cancel</Button>}
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                <Typography variant="h6" color="primary.main" gutterBottom>Role Requirement</Typography>
                <TextField fullWidth size="small" label="Role ID" value={reqForm.roleId} sx={{ mb: 2 }}
                  onChange={(e) => setReqForm({ ...reqForm, roleId: e.target.value })} />
                <TextField fullWidth select size="small" label="Competency" value={reqForm.competencyId} sx={{ mb: 2 }}
                  onChange={(e) => setReqForm({ ...reqForm, competencyId: e.target.value })}>
                  <MenuItem value="">— Select —</MenuItem>
                  {(competencies || []).map((c) => <MenuItem key={c.id} value={c.id}>{c.code} — {c.name}</MenuItem>)}
                </TextField>
                <TextField fullWidth size="small" type="number" label="Required Level" value={reqForm.requiredLevel} sx={{ mb: 2 }}
                  onChange={(e) => setReqForm({ ...reqForm, requiredLevel: Number(e.target.value) })} inputProps={{ min: 1, max: 5 }} />
                <Button variant="contained" onClick={saveRequirement}>Save Requirement</Button>
              </Paper>
            </Grid>
          </Grid>
          <DataTable
            title={`Competency Catalog (${competencySearch.total})`}
            columns={[
              { key: 'code', label: 'Code' },
              { key: 'name', label: 'Name' },
              { key: 'maxLevel', label: 'Max Level', render: (r) => `L${r.maxLevel}` },
              { key: 'edit', label: '', render: (r) => (
                <Button size="small" onClick={() => { setCompEditId(r.id); setCompForm({ code: r.code, name: r.name, maxLevel: r.maxLevel }); }}>Edit</Button>
              )},
            ]}
            rows={competencySearch.paged.map((c) => ({ ...c, id: c.id }))}
            tableView={competencySearch}
            searchPlaceholder="Search code, name…"
          />
          <Box sx={{ mt: 3 }}>
            <DataTable
              title={`Role Requirements (${requirementSearch.total})`}
              columns={[
                { key: 'roleId', label: 'Role' },
                { key: 'competency', label: 'Competency', render: (r) => r.competencyCode || r.competencyId },
                { key: 'requiredLevel', label: 'Required Level', render: (r) => `L${r.requiredLevel}` },
              ]}
              rows={requirementSearch.paged.map((r) => ({ ...r, id: r.id }))}
              tableView={requirementSearch}
              searchPlaceholder="Search role, competency…"
            />
          </Box>
        </>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                <Typography variant="h6" color="primary.main" gutterBottom>{empEditId ? 'Edit Employee' : 'Add Employee'}</Typography>
                <TextField fullWidth size="small" label="Employee Number" value={empForm.employeeNumber} sx={{ mb: 2 }}
                  onChange={(e) => setEmpForm({ ...empForm, employeeNumber: e.target.value })} />
                <TextField fullWidth size="small" label="Full Name" value={empForm.fullName} sx={{ mb: 2 }}
                  onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} />
                <TextField fullWidth select size="small" label="Department" value={empForm.department} sx={{ mb: 2 }}
                  onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}>
                  <MenuItem value="">— Select —</MenuItem>
                  {deptNames.map((n) => <MenuItem key={n} value={n}>{n}</MenuItem>)}
                </TextField>
                <TextField fullWidth size="small" label="Role ID" value={empForm.roleId} sx={{ mb: 2 }}
                  onChange={(e) => setEmpForm({ ...empForm, roleId: e.target.value })} />
                <TextField fullWidth select size="small" label="Status" value={empForm.status} sx={{ mb: 2 }}
                  onChange={(e) => setEmpForm({ ...empForm, status: e.target.value })}>
                  <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                  <MenuItem value="TERMINATED">TERMINATED</MenuItem>
                </TextField>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" onClick={saveEmployee}>{empEditId ? 'Save Employee' : 'Add Employee'}</Button>
                  {empEditId && <Button variant="outlined" onClick={() => { setEmpEditId(null); setEmpForm(emptyEmployee); }}>Cancel</Button>}
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                <Typography variant="h6" color="primary.main" gutterBottom>{deptEditId ? 'Edit Department' : 'Add Department'}</Typography>
                <TextField fullWidth size="small" label="Code" value={deptForm.code} sx={{ mb: 2 }}
                  onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} />
                <TextField fullWidth size="small" label="Name" value={deptForm.name} sx={{ mb: 2 }}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
                <TextField fullWidth size="small" label="Description" value={deptForm.description} sx={{ mb: 2 }}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} />
                <TextField fullWidth select size="small" label="Status" value={deptForm.status} sx={{ mb: 2 }}
                  onChange={(e) => setDeptForm({ ...deptForm, status: e.target.value })}>
                  <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                  <MenuItem value="TERMINATED">TERMINATED</MenuItem>
                </TextField>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" onClick={saveDepartment}>{deptEditId ? 'Save Department' : 'Add Department'}</Button>
                  {deptEditId && <Button variant="outlined" onClick={() => { setDeptEditId(null); setDeptForm(emptyDepartment); }}>Cancel</Button>}
                </Box>
              </Paper>
            </Grid>
          </Grid>
          <DataTable
            title={`Employees (${employeeSearch.total})`}
            columns={[
              { key: 'employeeNumber', label: 'Number' },
              { key: 'fullName', label: 'Name' },
              { key: 'department', label: 'Department', render: (r) => r.department || '—' },
              { key: 'roleId', label: 'Role' },
              { key: 'status', label: 'Status' },
              { key: 'edit', label: '', render: (r) => <Button size="small" onClick={() => editEmployee(r)}>Edit</Button> },
            ]}
            rows={employeeSearch.paged.map((e) => ({ ...e, id: e.id }))}
            tableView={employeeSearch}
            searchPlaceholder="Search number, name, department, role…"
          />
          <Box sx={{ mt: 3 }}>
            <DataTable
              title={`Departments (${departmentSearch.total})`}
              columns={[
                { key: 'code', label: 'Code' },
                { key: 'name', label: 'Name' },
                { key: 'description', label: 'Description', render: (r) => r.description || '—' },
                { key: 'employeeCount', label: 'Employees' },
                { key: 'status', label: 'Status' },
                { key: 'edit', label: '', render: (r) => <Button size="small" onClick={() => editDepartment(r)}>Edit</Button> },
              ]}
              rows={departmentSearch.paged.map((d) => ({ ...d, id: d.id }))}
              tableView={departmentSearch}
              searchPlaceholder="Search code, name, description…"
            />
          </Box>
        </>
      )}
    </>
  );
}
