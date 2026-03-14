import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Contract } from '../../types/contract';
import { FileText, Download, CreditCard as Edit, Trash2, Clock, CheckCircle } from 'lucide-react';

interface ContractListProps {
  onEdit: (contract: Contract) => void;
}

export default function ContractList({ onEdit }: ContractListProps) {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContracts();
  }, [user]);

  const fetchContracts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('contracts')
      .select(`
        *,
        contract_templates(name, category),
        companies(name)
      `)
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setContracts(data as any);
    }

    setLoading(false);
  };

  const deleteContract = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contract?')) return;

    const { error } = await supabase
      .from('contracts')
      .delete()
      .eq('id', id);

    if (!error) {
      setContracts(contracts.filter(c => c.id !== id));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No contracts yet</h3>
        <p className="text-slate-600">Create your first contract to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {contracts.map((contract) => (
        <div
          key={contract.id}
          className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-blue-900" />
                <h3 className="font-semibold text-slate-900">{contract.title}</h3>
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  contract.status === 'finalized'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {contract.status === 'finalized' ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Finalized
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Draft
                    </span>
                  )}
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-2">
                {(contract as any).contract_templates?.name} • v{contract.version}
              </p>
              <p className="text-xs text-slate-500">
                Last updated {formatDate(contract.updated_at)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(contract)}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteContract(contract.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
