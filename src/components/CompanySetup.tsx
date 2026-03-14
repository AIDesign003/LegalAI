import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Building2 } from 'lucide-react';

export default function CompanySetup() {
  const { user, refreshCompany } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    cin: '',
    gstin: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await (supabase as any).from('companies').insert({
        user_id: user!.id,
        name: formData.name,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        cin: formData.cin || null,
        gstin: formData.gstin || null,
      });

      if (error) throw error;

      await refreshCompany();
    } catch (err: any) {
      setError(err.message || 'Failed to create company profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen sloth-gradient-bg-cool flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 sloth-gradient-primary rounded-xl mb-4 shadow-lg">
            <Building2 className="w-8 h-8 text-neutral-text-inverse" />
          </div>
          <h1 className="sloth-heading-xl mb-2">Set Up Your Company Profile</h1>
          <p className="sloth-body-muted">This information will be used in your contracts</p>
        </div>

        <div className="sloth-card">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-state-error rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block sloth-label mb-2">
                Company Name *
              </label>
              <div className="sloth-input">
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Acme Corp Pvt Ltd"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cin" className="block sloth-label mb-2">
                  CIN (Optional)
                </label>
                <div className="sloth-input">
                  <input
                    id="cin"
                    name="cin"
                    type="text"
                    value={formData.cin}
                    onChange={handleChange}
                    placeholder="U12345KA2020PTC123456"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="gstin" className="block sloth-label mb-2">
                  GSTIN (Optional)
                </label>
                <div className="sloth-input">
                  <input
                    id="gstin"
                    name="gstin"
                    type="text"
                    value={formData.gstin}
                    onChange={handleChange}
                    placeholder="29AABCT1234Q1Z5"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block sloth-label mb-2">
                Address *
              </label>
              <div className="sloth-input">
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="123 Main Street, Building Name"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="city" className="block sloth-label mb-2">
                  City *
                </label>
                <div className="sloth-input">
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="Mumbai"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="state" className="block sloth-label mb-2">
                  State *
                </label>
                <div className="sloth-input">
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    placeholder="Maharashtra"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pincode" className="block sloth-label mb-2">
                  Pincode *
                </label>
                <div className="sloth-input">
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    value={formData.pincode}
                    onChange={handleChange}
                    required
                    pattern="[0-9]{6}"
                    placeholder="400001"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="sloth-btn sloth-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {loading ? 'Creating Profile...' : 'Continue to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
