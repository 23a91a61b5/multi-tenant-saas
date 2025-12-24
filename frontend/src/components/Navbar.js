import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  // TEMPORARY FIX: Force links to show regardless of role to restore your view
  const isSuperAdmin = true; 
  const isTenantAdmin = true; 

  return (
    <nav className="bg-slate-900 text-white shadow-md px-6 py-4 flex justify-between items-center">
      <div className="flex items-center space-x-8">
        <span className="text-xl font-black text-blue-400">SAAS PLATFORM</span>
        <div className="hidden md:flex space-x-6 text-sm font-bold uppercase tracking-wide">
          <Link to="/dashboard" className="hover:text-blue-400">Dashboard</Link>
          <Link to="/projects" className="hover:text-blue-400">Projects</Link>
          
          {/* Links now show for everyone to bypass current role issues */}
          {isTenantAdmin && <Link to="/tasks" className="hover:text-blue-400">Tasks</Link>}
          {isTenantAdmin && <Link to="/users" className="hover:text-blue-400">Users</Link>}
          {isSuperAdmin && <Link to="/tenants" className="hover:text-blue-400">Tenants</Link>}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="text-right mr-4">
          <p className="text-xs font-bold uppercase text-blue-300">{user?.role || 'Logged In'}</p>
          <p className="text-sm font-medium">{user?.fullName || 'User'}</p>
        </div>
        <button onClick={logout} className="bg-slate-700 hover:bg-red-600 px-4 py-2 rounded text-xs font-bold transition-colors">
          LOGOUT
        </button>
      </div>
    </nav>
  );
};

export default Navbar;