import React, { useEffect, useState, useContext, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Users = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', role: 'user' });

  const fetchUsers = useCallback(async () => {
    // Only proceed if tenantId is available
    if (!user?.tenantId) return;
    try {
      const res = await api.get(`/tenants/${user.tenantId}/users`);
      // Handle different possible API data structures
      const fetchedUsers = res.data?.data?.users || res.data?.data || [];
      setUsers(fetchedUsers);
    } catch (err) { 
      console.error("Fetch failed", err); 
    } finally { 
      setLoading(false); 
    }
  }, [user?.tenantId]);

  // Combined useEffect logic to prevent stuck loading screen
  useEffect(() => {
    if (user && user.tenantId) {
      fetchUsers();
    } else if (user) {
      // If user object exists but no tenantId is found, stop loading
      setLoading(false);
    }
  }, [user, fetchUsers]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tenants/${user.tenantId}/users`, formData);
      setShowModal(false);
      // Reset form
      setFormData({ fullName: '', email: '', password: '', role: 'user' });
      fetchUsers();
    } catch (err) { 
      alert("Error adding user. Check your connection or uniqueness of email."); 
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="font-bold text-gray-600">Loading Team Management...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Team Management</h1>
        <button 
          onClick={() => setShowModal(true)} 
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700 transition-all"
        >
          + Add User
        </button>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Full Name</th>
              <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
              <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
              <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length > 0 ? users.map(u => (
              <tr key={u._id || u.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 text-sm font-semibold text-gray-900">{u.fullName}</td>
                <td className="p-4 text-sm text-gray-600">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${u.role === 'tenant_admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className="flex items-center gap-2 text-xs font-bold text-green-600">
                    <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span> Active
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" className="p-10 text-center text-gray-400 italic">No team members found for this organization.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* COMPONENT 3: ADD/EDIT USER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAddUser} className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl transform transition-all">
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Add Team Member</h2>
            <p className="text-sm text-gray-500 mb-6">Create a new login for your organization.</p>
            
            <div className="space-y-4">
              <input required placeholder="Full Name" className="w-full border p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, fullName: e.target.value})} />
              <input required type="email" placeholder="Email Address" className="w-full border p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, email: e.target.value})} />
              <input required type="password" placeholder="Temporary Password" className="w-full border p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, password: e.target.value})} />
              <select className="w-full border p-3 rounded-xl bg-gray-50 font-bold focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, role: e.target.value})}>
                <option value="user">Standard User</option>
                <option value="tenant_admin">Tenant Admin</option>
              </select>
            </div>
            
            <div className="flex justify-end gap-3 mt-8">
              <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2 font-bold text-gray-400 hover:text-gray-600">Cancel</button>
              <button type="submit" className="px-8 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700">Save User</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Users;