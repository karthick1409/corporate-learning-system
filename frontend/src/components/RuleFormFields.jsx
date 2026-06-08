import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';

export function RuleFormFields({ form, setForm, ruleIdDisabled }) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField fullWidth size="small" label="Rule ID" value={form.ruleId} disabled={ruleIdDisabled}
          onChange={(e) => setForm({ ...form, ruleId: e.target.value })} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField fullWidth size="small" label="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField fullWidth select size="small" label="Severity" value={form.severity}
          onChange={(e) => setForm({ ...form, severity: e.target.value })}>
          {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField fullWidth select size="small" label="Metric" value={form.metric}
          onChange={(e) => setForm({ ...form, metric: e.target.value })}>
          <MenuItem value="attendance_percentage">attendance_percentage</MenuItem>
          <MenuItem value="latest_assessment_percentage">latest_assessment_percentage</MenuItem>
          <MenuItem value="consecutive_low_assessments">consecutive_low_assessments</MenuItem>
          <MenuItem value="score_trend_decline">score_trend_decline</MenuItem>
          <MenuItem value="competency_milestone_gap">competency_milestone_gap</MenuItem>
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField fullWidth select size="small" label="Operator" value={form.operator}
          onChange={(e) => setForm({ ...form, operator: e.target.value })}>
          <MenuItem value="less_than">less_than</MenuItem>
          <MenuItem value="greater_than">greater_than</MenuItem>
          <MenuItem value="equals">equals</MenuItem>
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField fullWidth size="small" label="Threshold value" value={form.value}
          onChange={(e) => setForm({ ...form, value: e.target.value })} />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField fullWidth select size="small" label="Scope" value={form.scope}
          onChange={(e) => setForm({ ...form, scope: e.target.value })}>
          <MenuItem value="mandatory_courses">mandatory_courses</MenuItem>
          <MenuItem value="all_courses">all_courses</MenuItem>
          <MenuItem value="role_competencies">role_competencies</MenuItem>
        </TextField>
      </Grid>
    </Grid>
  );
}
