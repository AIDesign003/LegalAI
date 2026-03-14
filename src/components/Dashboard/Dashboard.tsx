import { useState } from 'react';
import TopNavigation from '../Navigation/TopNavigation';
import DashboardPage from '../Pages/DashboardPage';
import DraftsPage from '../Pages/DraftsPage';
import ClientsPage from '../Pages/ClientsPage';
import TemplatesPage from '../Pages/TemplatesPage';
import ClauseLibraryPage from '../Pages/ClauseLibraryPage';
import SettingsPage from '../Pages/SettingsPage';
import ContractEditor from '../Contracts/ContractEditor';
import ClientProfile from '../Pages/ClientProfile';
import ExportPage from '../Pages/ExportPage';
import TemplateBuilderPage from '../Pages/TemplateBuilderPage';
import TemplateViewPage from '../Pages/TemplateViewPage';
import ContractAnalysisPage from '../Pages/ContractAnalysisPage';
import NewContractFlow from '../Flows/NewContractFlow';
import type { NavigationPage } from '../../types/navigation';
import type { Contract } from '../../types/contract';

type View = NavigationPage | 'editor' | 'settings' | 'client-profile' | 'export' | 'template-builder' | 'template-view' | 'analysis' | 'new-contract';

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedExportContractId, setSelectedExportContractId] = useState<string | null>(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);

  const handlePageChange = (page: NavigationPage) => {
    setCurrentView(page);
    setSelectedContract(null);
    setSelectedClientId(null);
  };

  const handleEditContract = (contract: Contract) => {
    setSelectedContract(contract);
    setCurrentView('editor');
  };

  const handleViewProfile = (clientId: string) => {
    setSelectedClientId(clientId);
    setCurrentView('client-profile');
  };

  const handleSettingsClick = () => {
    setCurrentView('settings');
    setSelectedContract(null);
  };

  const handleBackToPage = (page: NavigationPage = 'dashboard') => {
    setCurrentView(page);
    setSelectedContract(null);
    setSelectedClientId(null);
    setSelectedTemplateId(null);
    setSelectedExportContractId(null);
    setSelectedAnalysisId(null);
  };

  const handleCreateTemplate = () => {
    setCurrentView('template-builder');
  };

  const handleViewTemplate = (id: string) => {
    setSelectedTemplateId(id);
    setCurrentView('template-view');
  };

  const handleExportContract = (id: string) => {
    setSelectedExportContractId(id);
    setCurrentView('export');
  };

  const handleAnalyzeContract = (id: string) => {
    setSelectedAnalysisId(id);
    setCurrentView('analysis');
  };

  return (
    <div className="h-screen flex flex-col bg-sloth-bg overflow-hidden">
      <TopNavigation 
        currentPage={currentView as NavigationPage} 
        onPageChange={handlePageChange} 
        onSettingsClick={handleSettingsClick}
      />

      <main className="flex-1 overflow-y-auto">
        {currentView === 'dashboard' && (
          <DashboardPage 
            onNewContract={() => setCurrentView('new-contract')} 
            onEditContract={(id) => handleEditContract({ id } as any)}
            onAnalyzeContract={handleAnalyzeContract}
          />
        )}
        {currentView === 'drafts' && <DraftsPage onEditContract={handleEditContract} onExportContract={handleExportContract} />}
        {currentView === 'clients' && <ClientsPage onViewProfile={handleViewProfile} />}
        {currentView === 'client-profile' && selectedClientId && (
          <ClientProfile 
            clientId={selectedClientId} 
            onBack={() => handleBackToPage('clients')} 
          />
        )}
        {currentView === 'templates' && (
          <TemplatesPage 
            onSelectTemplate={() => {
              setCurrentView('new-contract');
            }} 
            onCreateTemplate={handleCreateTemplate}
            onViewTemplate={handleViewTemplate}
          />
        )}
        {currentView === 'clause-library' && <ClauseLibraryPage />}
        {currentView === 'settings' && <SettingsPage />}
        
        {currentView === 'export' && selectedExportContractId && (
          <ExportPage 
            contractId={selectedExportContractId} 
            onBack={() => handleBackToPage('drafts')} 
          />
        )}

        {currentView === 'template-builder' && (
          <TemplateBuilderPage 
            onBack={() => handleBackToPage('templates')} 
            onSave={() => handleBackToPage('templates')}
          />
        )}

        {currentView === 'template-view' && selectedTemplateId && (
          <TemplateViewPage 
            templateId={selectedTemplateId} 
            onBack={() => handleBackToPage('templates')}
            onUseTemplate={() => setCurrentView('new-contract')}
            onEditTemplate={() => setCurrentView('template-builder')}
          />
        )}

        {currentView === 'analysis' && selectedAnalysisId && (
          <ContractAnalysisPage 
            contractId={selectedAnalysisId}
            onBack={() => handleBackToPage('dashboard')}
            onEdit={(id) => handleEditContract({ id } as any)}
          />
        )}

        {currentView === 'new-contract' && (
          <NewContractFlow 
            onBack={() => handleBackToPage('dashboard')}
            onComplete={(contract) => {
              setSelectedContract(contract);
              setCurrentView('editor');
            }}
          />
        )}

        {currentView === 'editor' && selectedContract && (
          <ContractEditor
            contract={selectedContract}
            onBack={() => handleBackToPage('dashboard')}
          />
        )}
      </main>
    </div>
  );
}
