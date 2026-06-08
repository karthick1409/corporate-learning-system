import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import HealingIcon from '@mui/icons-material/Healing';
import GavelIcon from '@mui/icons-material/Gavel';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HistoryIcon from '@mui/icons-material/History';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SchoolIcon from '@mui/icons-material/School';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import GroupsIcon from '@mui/icons-material/Groups';
import { getSession } from '../api';

export const EMPLOYER_PORTAL_NAV = [
  { to: '/lnd', label: 'Dashboard', icon: DashboardIcon },
  { to: '/learning-records', label: 'Learning Records', icon: MenuBookIcon },
  { to: '/admin', label: 'Employees & Depts', icon: PeopleIcon },
  { to: '/profiles', label: 'Profiles', icon: PersonSearchIcon },
  { to: '/interventions', label: 'Interventions', icon: HealingIcon },
  { to: '/rules', label: 'Risk Rules', icon: GavelIcon },
  { to: '/errors', label: 'Error Queue', icon: ErrorOutlineIcon },
  { to: '/audit', label: 'Audit Trail', icon: HistoryIcon },
];

export const ROLE_HOME = {
  LND_ADMIN: '/lnd',
  TRAINER: '/trainer',
  COMPLIANCE: '/compliance',
  INTEGRATOR: '/ingestion',
  EMPLOYEE: '/my-learning',
  LINE_MANAGER: '/team',
};

export const ROLE_NAV = {
  LND_ADMIN: [
    { to: '/compliance', label: 'Compliance', icon: VerifiedUserIcon },
    { to: '/trainer', label: 'Trainer View', icon: SchoolIcon },
    { to: '/ingestion', label: 'Data Ingestion', icon: CloudUploadIcon },
    { to: '/my-learning', label: 'My Learning', icon: AutoStoriesIcon },
  ],
  TRAINER: [
    { to: '/trainer', label: 'Trainer Dashboard', icon: SchoolIcon },
    { to: '/profiles', label: 'Profiles', icon: PersonSearchIcon },
    { to: '/interventions', label: 'Interventions', icon: HealingIcon },
  ],
  COMPLIANCE: [
    { to: '/compliance', label: 'Compliance', icon: VerifiedUserIcon },
    { to: '/audit', label: 'Audit Trail', icon: HistoryIcon },
  ],
  INTEGRATOR: [
    { to: '/ingestion', label: 'Data Ingestion', icon: CloudUploadIcon },
    { to: '/errors', label: 'Error Queue', icon: ErrorOutlineIcon },
  ],
  EMPLOYEE: [
    { to: '/my-learning', label: 'My Learning', icon: AutoStoriesIcon },
  ],
  LINE_MANAGER: [
    { to: '/team', label: 'Team Dashboard', icon: GroupsIcon },
    { to: '/profiles', label: 'Profiles', icon: PersonSearchIcon },
  ],
};

function mergeNavItems(...groups) {
  const seen = new Set();
  const items = [];
  for (const group of groups) {
    for (const item of group || []) {
      if (!seen.has(item.to)) {
        seen.add(item.to);
        items.push(item);
      }
    }
  }
  return items;
}

export function getNavForRole() {
  const role = getSession()?.role || 'LND_ADMIN';
  if (role === 'LND_ADMIN') {
    return mergeNavItems(EMPLOYER_PORTAL_NAV, ROLE_NAV.LND_ADMIN);
  }
  const roleNav = ROLE_NAV[role];
  if (roleNav?.length) return roleNav;
  return EMPLOYER_PORTAL_NAV;
}

export function homeFor() {
  const role = getSession()?.role || 'LND_ADMIN';
  return ROLE_HOME[role] || '/lnd';
}
