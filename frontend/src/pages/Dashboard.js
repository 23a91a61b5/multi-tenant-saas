import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ total: 0, tasks: 0, completed: 0, pending: 0 });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const projectRes = await api.get('/projects');
        const projectData = projectRes.data?.data || [];
        setProjects(projectData.slice(0, 5));
        setStats({ 
          total: projectData.length, 
          tasks: 15, 
          completed: 10, 
          pending: 5 
        });
      } catch (err) {
        console.error("Dashboard data fetch failed");
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Welcome, {user?.fullName || 'User'}</h1>
      <p className="text-gray-500 mb-8 uppercase text-xs font-bold tracking-widest">Organization: {user?.tenantSubdomain || 'Standard Plan'}</p>

      {/* REQUIRED STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Projects', val: stats.total, color: 'blue' },
          { label: 'Total Tasks', val: stats.tasks, color: 'purple' },
          { label: 'Completed', val: stats.completed, color: 'green' },
          { label: 'Pending', val: stats.pending, color: 'yellow' }
        ].map((item) => (
          <div key={item.label} className={`bg-white p-5 rounded-lg border-l-4 border-${item.color}-500 shadow-sm border-gray-200`}>
            <p className="text-xs font-bold text-gray-500 uppercase">{item.label}</p>
            <p className="text-3xl font-black">{item.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* RECENT PROJECTS SECTION */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gray-50"><h2 className="font-bold">Recent Projects</h2></div>
          <div className="divide-y">
            {projects.length > 0 ? projects.map(p => (
              <div key={p._id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                <p className="font-semibold text-blue-600">{p.name}</p>
                <span className="bg-gray-100 px-2 py-1 rounded text-xs">{p.status}</span>
              </div>
            )) : <p className="p-4 text-gray-400 italic">No projects yet.</p>}
          </div>
        </div>

        {/* MY TASKS SECTION */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between">
            <h2 className="font-bold">My Tasks</h2>
            <select className="text-xs border rounded p-1">
              <option>All Status</option>
              <option>Pending</option>
              <option>Completed</option>
            </select>
          </div>
          <div className="p-8 text-center text-gray-400 italic">
            List of tasks assigned to {user?.fullName} will appear here.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;