import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import CompanySetup from './components/CompanySetup';
import Dashboard from './components/Dashboard/Dashboard';
import { AIGeneratorModal } from './components/AI/AIGeneratorModal';

function AppContent() {
  const { company, loading } = useAuth();
  const [showAIStudio, setShowAIStudio] = useState(false);

  useEffect(() => {
    const handleOpenAIStudio = () => setShowAIStudio(true);
    window.addEventListener('open-ai-studio', handleOpenAIStudio);
    return () => window.removeEventListener('open-ai-studio', handleOpenAIStudio);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return <CompanySetup />;
  }

  return (
    <>
      <Dashboard />
      <AIGeneratorModal 
        isOpen={showAIStudio} 
        onClose={() => setShowAIStudio(false)} 
      />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <AppContent />
      </ProtectedRoute>
    </AuthProvider>
  );
}

export default App;
