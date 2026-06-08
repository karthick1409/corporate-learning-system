export function fmtActions(actions) {
  if (!actions || typeof actions !== 'object') return '—';
  const ints = actions.recommendedInterventions || [];
  return ints.length ? ints.join(', ') : '—';
}

export function parseRuleForm(rule) {
  const defaults = {
    ruleId: rule.ruleId,
    name: rule.name,
    severity: rule.severity,
    metric: 'attendance_percentage',
    operator: 'less_than',
    value: '80',
    scope: 'mandatory_courses',
    alertRole: 'ld_admin',
    interventionType: 'remedial_training',
  };
  try {
    const def = JSON.parse(rule.definitionJson);
    const c = def.conditions?.criteria?.[0] || {};
    const actions = def.actions || {};
    return {
      ...defaults,
      name: rule.name,
      severity: rule.severity,
      metric: c.metric || defaults.metric,
      operator: c.operator || defaults.operator,
      value: String(c.value ?? defaults.value),
      scope: c.scope || defaults.scope,
      alertRole: (actions.alert || [defaults.alertRole])[0],
      interventionType: (actions.intervention || [defaults.interventionType])[0],
    };
  } catch {
    return defaults;
  }
}

export const INGEST_SAMPLES = {
  attendance: `[{"employeeNumber":"EMP-ACTIVE-01","sessionId":"S-LIVE-1","courseId":"MAND-101","sessionDate":"2026-06-03","status":"PRESENT","mandatory":true}]`,
  assessments: `[{"employeeNumber":"EMP-ACTIVE-01","assessmentId":"ASSESS-LIVE-1","assessedAt":"2026-06-03","score":72,"maxScore":100,"competencyCode":"FORKLIFT"}]`,
  milestones: `[{"employeeNumber":"EMP-ACTIVE-01","competencyCode":"FORKLIFT","achievedLevel":2,"effectiveDate":"2026-06-03","status":"ACHIEVED"}]`,
};
