export function valuesForSearch(value) {
  const parts = [];
  const walk = (v) => {
    if (v == null) return;
    if (typeof v === 'object') {
      if (Array.isArray(v)) v.forEach(walk);
      else Object.values(v).forEach(walk);
    } else {
      parts.push(String(v));
    }
  };
  walk(value);
  return parts.join(' ').toLowerCase();
}

export function filterBySearch(rows, query) {
  if (!rows?.length) return [];
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) => valuesForSearch(row).includes(q));
}

export function employeeSearchText(employee) {
  return [employee.fullName, employee.employeeNumber, employee.department, employee.roleId]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function rankEmployeeSearch(employee, query) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = (employee.fullName || '').toLowerCase();
  const num = (employee.employeeNumber || '').toLowerCase();
  if (num === q || name === q) return 0;
  if (num.startsWith(q) || name.startsWith(q)) return 1;
  if (name.includes(q) || num.includes(q)) return 2;
  return 3;
}
