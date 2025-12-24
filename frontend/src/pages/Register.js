import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    organizationName: '',
    tenantSubdomain: '',
    email: '',
    fullName: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return setError("Passwords do not match");
    if (!agreed) return setError("Please agree to Terms & Conditions");
    
    setLoading(true);
    try {
      await api.post('/auth/register-tenant', formData);
      alert("Registration successful! Redirecting to login...");
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6 text-center">Register Organization</h2>
        {error && <div className="bg-red-50 text-red-600 p-3 mb-4 rounded border border-red-200">{error}</div>}
        
        <div className="grid grid-cols-1 gap-4">
          <input required placeholder="Organization Name" className="border p-2 rounded"
            onChange={(e) => setFormData({...formData, organizationName: e.target.value})} />
          
          <div>
            <input required placeholder="Subdomain" className="border p-2 rounded w-full"
              onChange={(e) => setFormData({...formData, tenantSubdomain: e.target.value})} />
            <p className="text-xs text-blue-500 mt-1">Preview: {formData.tenantSubdomain || 'subdomain'}.yourapp.com</p>
          </div>

          <input required type="email" placeholder="Admin Email" className="border p-2 rounded"
            onChange={(e) => setFormData({...formData, email: e.target.value})} />
          
          <input required placeholder="Admin Full Name" className="border p-2 rounded"
            onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
          
          <div className="relative">
            <input required type={showPassword ? "text" : "password"} placeholder="Password" className="border p-2 rounded w-full"
              onChange={(e) => setFormData({...formData, password: e.target.value})} />
            <button type="button" className="absolute right-2 top-2 text-xs text-gray-500" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <input required type="password" placeholder="Confirm Password" className="border p-2 rounded"
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} />

          <label className="flex items-center text-sm gap-2">
            <input type="checkbox" onChange={(e) => setAgreed(e.target.checked)} />
            I agree to Terms & Conditions
          </label>
          
          <button disabled={loading} className="bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700">
            {loading ? 'Processing...' : 'Submit Registration'}
          </button>
        </div>
        <p className="mt-4 text-center text-sm">Already have an account? <Link to="/login" className="text-blue-600 underline">Login</Link></p>
      </form>
    </div>
  );
};

export default Register;