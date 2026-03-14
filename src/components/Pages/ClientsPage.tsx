import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Users, Plus, Search, Edit3, Trash2, Mail, Phone, MapPin, Building2, User as UserIcon } from 'lucide-react';

interface Client {
  id: string;
  user_id: string;
  name: string;
  contact_email?: string;
  contact_phone?: string;
  cin?: string;
  gstin?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface ClientsPageProps {
  onViewProfile: (id: string) => void;
}

export default function ClientsPage({ onViewProfile }: ClientsPageProps) {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    contact_email: '',
    contact_phone: '',
    cin: '',
    gstin: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    notes: '',
  });

  useEffect(() => {
    fetchClients();
  }, [user]);

  const fetchClients = async () => {
    if (!user) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('user_id', user.id)
      .order('name');

    if (!error && data) {
      setClients(data as Client[]);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const clientData = {
      ...formData,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    if (editingClient) {
      const { error } = await (supabase as any)
        .from('companies')
        .update(clientData)
        .eq('id', editingClient.id);
      
      if (!error) {
        fetchClients();
        resetForm();
      }
    } else {
      const { error } = await (supabase as any)
        .from('companies')
        .insert([clientData]);
      
      if (!error) {
        fetchClients();
        resetForm();
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      contact_email: '',
      contact_phone: '',
      cin: '',
      gstin: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      notes: '',
    });
    setShowAddForm(false);
    setEditingClient(null);
  };

  const editClient = (client: Client) => {
    setFormData({
      name: client.name,
      contact_email: client.contact_email || '',
      contact_phone: client.contact_phone || '',
      cin: client.cin || '',
      gstin: client.gstin || '',
      address: client.address || '',
      city: client.city || '',
      state: client.state || '',
      pincode: client.pincode || '',
      notes: client.notes || '',
    });
    setEditingClient(client);
    setShowAddForm(true);
  };

  const deleteClient = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return;
    
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', id);

    if (!error) {
      setClients(clients.filter(c => c.id !== id));
    }
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (client.contact_email && client.contact_email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (client.gstin && client.gstin.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-8 py-10">
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <div className="mb-10">
        <h2 className="sloth-heading-xl mb-2 text-sloth-text">Client Management</h2>
        <p className="sloth-body-muted font-bold text-sloth-text-muted">Manage your clients and their contact information</p>
      </div>

      {/* Header Actions */}
      <div className="sloth-card p-6 mb-8 bg-sloth-surface">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-sloth-text-muted" />
            <input
              type="text"
              placeholder="Search clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-sloth-bg/50 border border-sloth-border-subtle rounded-2xl focus:ring-2 focus:ring-sloth-primary focus:border-transparent outline-none transition-all"
            />
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-sloth-primary text-white rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-sloth-primary/20 font-bold"
          >
            <Plus className="w-5 h-5" />
            Add New Client
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="sloth-card p-8 mb-8 bg-sloth-surface animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="sloth-heading-md mb-6">
            {editingClient ? 'Edit Client Information' : 'Register New Client'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full sloth-input h-12"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.contact_email}
                  onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  className="w-full sloth-input h-12"
                  placeholder="e.g. john@company.com"
                />
              </div>
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  className="w-full sloth-input h-12"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={formData.gstin}
                  onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                  className="w-full sloth-input h-12"
                  placeholder="GST Identification Number"
                />
              </div>
            </div>
            <div>
              <label className="sloth-label block mb-2 font-bold">
                Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full sloth-input h-12"
                placeholder="Full Street Address"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full sloth-input h-12"
                />
              </div>
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full sloth-input h-12"
                />
              </div>
              <div>
                <label className="sloth-label block mb-2 font-bold">
                  Pincode
                </label>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  className="w-full sloth-input h-12"
                />
              </div>
            </div>
            <div>
              <label className="sloth-label block mb-2 font-bold">
                Internal Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full sloth-input py-4 min-h-[100px] resize-none"
                placeholder="Any relevant context for legal drafting..."
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="sloth-btn sloth-btn-primary h-12 px-8"
              >
                {editingClient ? 'Update Profile' : 'Add Client'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="sloth-btn sloth-btn-secondary h-12 px-8"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clients List */}
      <div className="sloth-card bg-sloth-surface overflow-hidden border-none shadow-xl shadow-sloth-bg/50">
        <div className="bg-sloth-bg/30 px-8 py-5 border-b border-sloth-border-subtle flex items-center justify-between">
            <h3 className="sloth-heading-sm mb-0">Filtered Clients</h3>
            <span className="sloth-badge bg-white font-black text-[10px]">{filteredClients.length} Total</span>
        </div>
        {filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-3xl bg-sloth-bg flex items-center justify-center mb-6">
              <Users className="w-10 h-10 text-sloth-text-muted" />
            </div>
            <h3 className="sloth-heading-md mb-2">
              {searchTerm ? 'No matches found' : 'Client list is empty'}
            </h3>
            <p className="sloth-body-muted max-w-xs mx-auto mb-8 font-bold">
              {searchTerm ? 'Try adjusting your search terms' : 'Register your first client to start managing their legal profiles.'}
            </p>
            {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="sloth-link font-black text-xs uppercase">Clear Search</button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-sloth-border-subtle">
            {filteredClients.map((client) => (
              <div 
                key={client.id} 
                className="p-8 hover:bg-sloth-bg/40 transition-all cursor-pointer group"
                onClick={() => onViewProfile(client.id)}
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1 flex gap-6">
                    <div className="w-16 h-16 bg-sloth-bg rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-sloth-primary/10 group-hover:scale-105 transition-all">
                      {client.gstin ? (
                          <Building2 className="w-8 h-8 text-sloth-text-muted transition-colors group-hover:text-sloth-primary" />
                      ) : (
                          <UserIcon className="w-8 h-8 text-sloth-text-muted transition-colors group-hover:text-sloth-primary" />
                      )}
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-sloth-text mb-1">{client.name}</h3>
                        {client.gstin && (
                          <div className="flex items-center gap-2 text-sloth-primary">
                             <Building2 className="w-3.5 h-3.5" />
                             <span className="text-sm font-black uppercase tracking-tight">{client.gstin}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                        {client.contact_email && (
                          <div className="flex items-center gap-3 text-sloth-text-secondary">
                            <Mail className="w-4 h-4 text-sloth-icon" />
                            <span className="text-sm font-semibold">{client.contact_email}</span>
                          </div>
                        )}
                        {client.contact_phone && (
                          <div className="flex items-center gap-3 text-sloth-text-secondary">
                            <Phone className="w-4 h-4 text-sloth-icon" />
                            <span className="text-sm font-semibold">{client.contact_phone}</span>
                          </div>
                        )}
                        {client.address && (
                          <div className="flex items-center gap-3 text-sloth-text-secondary lg:col-span-2">
                            <MapPin className="w-4 h-4 text-sloth-icon" />
                            <span className="text-sm font-semibold truncate">{client.address}, {client.city}</span>
                          </div>
                        )}
                      </div>
                      
                      {client.notes && (
                         <div className="bg-sloth-bg/50 p-3 rounded-xl border-l-4 border-sloth-primary/20">
                            <p className="text-xs text-sloth-text-muted font-bold leading-relaxed">{client.notes}</p>
                         </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        editClient(client);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-sloth-text-secondary hover:bg-white hover:text-sloth-primary hover:shadow-lg rounded-xl transition-all"
                      title="Edit Profile"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteClient(client.id);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-sloth-error/60 hover:bg-sloth-error/10 hover:text-sloth-error rounded-xl transition-all"
                      title="Delete Client"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Dashboard */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="sloth-card p-6 bg-sloth-surface border-none shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="sloth-caption font-black uppercase text-sloth-text-muted">Total Directory</span>
            <Users className="w-5 h-5 text-sloth-primary" />
          </div>
          <div className="text-4xl font-black text-sloth-text">{clients.length}</div>
          <p className="text-xs text-sloth-text-muted mt-2 font-bold">Global client repository</p>
        </div>
        <div className="sloth-card p-6 bg-sloth-surface border-none shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="sloth-caption font-black uppercase text-sloth-text-muted">Corporate Accounts</span>
            <Building2 className="w-5 h-5 text-sloth-success" />
          </div>
          <div className="text-4xl font-black text-sloth-text">
            {clients.filter(c => c.gstin).length}
          </div>
          <p className="text-xs text-sloth-text-muted mt-2 font-bold">Enterprise scale entities</p>
        </div>
        <div className="sloth-card p-6 bg-sloth-surface border-none shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="sloth-caption font-black uppercase text-sloth-text-muted">Individual Portfolios</span>
            <UserIcon className="w-5 h-5 text-sloth-warning" />
          </div>
          <div className="text-4xl font-black text-sloth-text">
            {clients.filter(c => !c.gstin).length}
          </div>
          <p className="text-xs text-sloth-text-muted mt-2 font-bold">Private legal individual accounts</p>
        </div>
      </div>
    </div>
  );
}