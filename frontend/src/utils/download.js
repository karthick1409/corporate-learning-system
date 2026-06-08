import { authHeaders } from '../api';

export function downloadReport(id, format) {
  fetch(`/api/v1/reports/${id}/export?format=${format}`, {
    headers: authHeaders(`/api/v1/reports/${id}/export`),
  })
    .then((r) => r.blob())
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance-report-${id}.${format === 'pdf' ? 'pdf' : format}`;
      a.click();
      URL.revokeObjectURL(url);
    });
}
