/**
 * Main Index Page
 * Multi-Role Management System for Nigerian School
 */

import { AuthProvider } from '../contexts/AuthContext';
import { Header } from '../components/Header';
import { DashboardRouter } from '../components/DashboardRouter';

const Index = () => {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <DashboardRouter />
        </main>
      </div>
    </AuthProvider>
  );
};

export default Index;
