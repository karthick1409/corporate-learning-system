import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { getSession } from './api';
import { homeFor } from './constants/nav';
import { RequireAuth } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { LndDashboard, TrainerDashboard, ComplianceDashboard, TeamDashboard } from './pages/Dashboards';
import { ProfilesPage, LearningRecordsPage, AuditPage, ErrorsPage, EmployeeSelfViewPage } from './pages/DataPages';
import { InterventionsPage, RulesPage, IngestionPage, AdministrationPage } from './pages/WorkflowPages';

function AppRoutes() {
  const location = useLocation();
  const session = getSession();
  void location.key;

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to={homeFor()} replace /> : <LoginPage />} />
      <Route path="/lnd" element={<RequireAuth><LndDashboard /></RequireAuth>} />
      <Route path="/learning-records" element={<RequireAuth><LearningRecordsPage /></RequireAuth>} />
      <Route path="/profiles" element={<RequireAuth><ProfilesPage /></RequireAuth>} />
      <Route path="/interventions" element={<RequireAuth><InterventionsPage /></RequireAuth>} />
      <Route path="/admin" element={<RequireAuth><AdministrationPage /></RequireAuth>} />
      <Route path="/rules" element={<RequireAuth><RulesPage /></RequireAuth>} />
      <Route path="/errors" element={<RequireAuth><ErrorsPage /></RequireAuth>} />
      <Route path="/audit" element={<RequireAuth><AuditPage /></RequireAuth>} />
      <Route path="/compliance" element={<RequireAuth><ComplianceDashboard /></RequireAuth>} />
      <Route path="/trainer" element={<RequireAuth><TrainerDashboard /></RequireAuth>} />
      <Route path="/ingestion" element={<RequireAuth><IngestionPage /></RequireAuth>} />
      <Route path="/my-learning" element={<RequireAuth><EmployeeSelfViewPage /></RequireAuth>} />
      <Route path="/team" element={<RequireAuth><TeamDashboard /></RequireAuth>} />
      <Route path="/" element={<Navigate to={session ? homeFor() : '/login'} replace />} />
      <Route path="*" element={<Navigate to={session ? homeFor() : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
