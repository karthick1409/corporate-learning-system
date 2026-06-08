import Chip from '@mui/material/Chip';
import { RISK_COLORS } from '../theme';

export function RiskChip({ level, size = 'small' }) {
  if (!level) return <Chip label="—" size={size} variant="outlined" />;
  const color = RISK_COLORS[level] || RISK_COLORS.NONE;
  return (
    <Chip
      label={level}
      size={size}
      sx={{
        bgcolor: `${color}18`,
        color,
        fontWeight: 700,
        border: `1px solid ${color}44`,
      }}
    />
  );
}

export function StatusChip({ label, variant = 'default' }) {
  const styles = {
    pass: { bgcolor: '#dcfce7', color: '#16a34a' },
    fail: { bgcolor: '#fee2e2', color: '#dc2626' },
    present: { bgcolor: '#dcfce7', color: '#16a34a' },
    absent: { bgcolor: '#fee2e2', color: '#dc2626' },
    default: { bgcolor: '#f1f5f9', color: '#475569' },
  };
  const s = styles[variant] || styles.default;
  return (
    <Chip label={label} size="small" sx={{ ...s, fontWeight: 600 }} />
  );
}
