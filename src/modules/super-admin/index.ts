/**
 * Super Admin Module Exports
 */

// Pages
export { default as SuperAdminLogin } from './pages/Login';
export { default as SuperAdminDashboard } from './pages/Dashboard';
export { default as SuperAdminSchools } from './pages/Schools';
export { SuperAdminSettings } from './pages/Settings';

// Components
export { SuperAdminLayout } from './components/SuperAdminLayout';
export { StatCard as SuperAdminStatCard } from './components/StatCard';
export { SchoolCard } from './components/SchoolCard';
export { CreateSchoolDialog } from './components/CreateSchoolDialog';

// Context
export { SuperAdminAuthProvider, useSuperAdminAuth } from './contexts/SuperAdminAuthContext';

// Types
export * from './types';
