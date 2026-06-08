import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Alert from '@mui/material/Alert';
import { DataTable } from './DataTable';
import { StatusChip } from './RiskChip';
import { useTableView } from '../hooks/useTableView';

export function LearningHistoryTabs({ history, tab, setTab, showClarification }) {
  const notes = history?.clarificationNotes || {};
  const assessments = history?.assessments || [];
  const lowScores = assessments.filter((a) => a.result === 'NEEDS_IMPROVEMENT');
  const attendanceSearch = useTableView(history?.attendance || []);
  const assessmentSearch = useTableView(assessments);
  const milestoneSearch = useTableView(history?.milestones || []);

  const activeSearch = tab === 'attendance' ? attendanceSearch
    : tab === 'assessments' ? assessmentSearch : milestoneSearch;

  const searchPlaceholder = tab === 'attendance'
    ? 'Search date, session, course, status…'
    : tab === 'assessments'
      ? 'Search assessment ID, competency, result…'
      : 'Search competency, level, status…';

  return (
    <Box>
      {showClarification && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="subtitle2">Assessment clarification reference</Typography>
          Pass threshold: <strong>{notes.assessmentPassThreshold ?? 60}%</strong>.
          Mandatory attendance target: <strong>{notes.attendanceMandatoryThreshold ?? 75}%</strong>.
          {notes.howToDispute && <Typography variant="body2" sx={{ mt: 1 }}>{notes.howToDispute}</Typography>}
          {lowScores.length > 0 && (
            <Box component="ul" sx={{ mt: 1, mb: 0, pl: 2 }}>
              {lowScores.map((a) => (
                <li key={`${a.assessmentId}-${a.assessedAt}`}>
                  <strong>{a.assessmentId}</strong> on {a.assessedAt}: {a.percentage}% — below pass threshold
                </li>
              ))}
            </Box>
          )}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="assessments" label={`Assessments (${assessments.length})`} />
        <Tab value="attendance" label={`Attendance (${(history?.attendance || []).length})`} />
        <Tab value="milestones" label={`Milestones (${(history?.milestones || []).length})`} />
      </Tabs>

      {tab === 'attendance' && (
        <DataTable
          columns={[
            { key: 'sessionDate', label: 'Date' },
            { key: 'sessionId', label: 'Session' },
            { key: 'courseId', label: 'Course', render: (r) => r.courseId || '—' },
            { key: 'mandatory', label: 'Mandatory', render: (r) => (r.mandatory ? 'Yes' : 'No') },
            { key: 'status', label: 'Status', render: (r) => <StatusChip label={r.status} variant={r.status === 'PRESENT' ? 'present' : 'absent'} /> },
          ]}
          rows={attendanceSearch.paged.map((r) => ({ ...r, id: `${r.sessionId}-${r.sessionDate}` }))}
          tableView={{ ...attendanceSearch, query: activeSearch.query, setQuery: activeSearch.setQuery }}
          searchPlaceholder={searchPlaceholder}
        />
      )}

      {tab === 'assessments' && (
        <DataTable
          columns={[
            { key: 'assessedAt', label: 'Date' },
            { key: 'assessmentId', label: 'Assessment ID', render: (r) => <strong>{r.assessmentId}</strong> },
            { key: 'competency', label: 'Competency', render: (r) => r.competencyName || r.competencyCode || '—' },
            { key: 'score', label: 'Score', render: (r) => `${r.score} / ${r.maxScore}` },
            { key: 'percentage', label: '%', render: (r) => `${r.percentage}%` },
            { key: 'result', label: 'Result', render: (r) => <StatusChip label={r.result === 'PASS' ? 'Pass' : 'Needs improvement'} variant={r.result === 'PASS' ? 'pass' : 'fail'} /> },
          ]}
          rows={assessmentSearch.paged.map((r) => ({ ...r, id: `${r.assessmentId}-${r.assessedAt}` }))}
          tableView={{ ...assessmentSearch, query: activeSearch.query, setQuery: activeSearch.setQuery }}
          searchPlaceholder={searchPlaceholder}
        />
      )}

      {tab === 'milestones' && (
        <DataTable
          columns={[
            { key: 'effectiveDate', label: 'Effective date' },
            { key: 'competency', label: 'Competency', render: (r) => r.competencyName || r.competencyCode },
            { key: 'achievedLevel', label: 'Achieved', render: (r) => `Level ${r.achievedLevel}` },
            { key: 'requiredLevel', label: 'Required', render: (r) => (r.requiredLevel != null ? `Level ${r.requiredLevel}` : '—') },
            { key: 'gap', label: 'Gap', render: (r) => r.gap ?? '—' },
            { key: 'targetDate', label: 'Target date', render: (r) => r.targetDate || '—' },
            { key: 'status', label: 'Status' },
          ]}
          rows={milestoneSearch.paged.map((r, i) => ({ ...r, id: `${r.competencyCode}-${r.effectiveDate}-${i}` }))}
          tableView={{ ...milestoneSearch, query: activeSearch.query, setQuery: activeSearch.setQuery }}
          searchPlaceholder={searchPlaceholder}
        />
      )}
    </Box>
  );
}
