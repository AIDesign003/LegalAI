export type NavigationPage = 'dashboard' | 'drafts' | 'clients' | 'templates' | 'clause-library';

export interface NavigationItem {
  id: NavigationPage;
  label: string;
  icon: string;
  description: string;
}