import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'active' });
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data?.data || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', formData);
      setShowModal(false);
      fetchProjects();
    } catch (err) { alert("Error creating project"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this project?")) {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Projects</h1>
        <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">+ Create New Project</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {projects.length === 0 ? <p className="italic text-gray-500">No projects found.</p> : 
          projects.map(p => (
            <div key={p._id} className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-blue-600 truncate">{p.name}</h2>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded uppercase">{p.status}</span>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{p.description || "No description provided."}</p>
              <div className="flex gap-2">
                <button onClick={() => navigate(`/projects/${p._id}`)} className="text-blue-500 text-sm font-bold">View</button>
                <button onClick={() => handleDelete(p._id)} className="text-red-500 text-sm font-bold ml-auto">Delete</button>
              </div>
            </div>
          ))
        }
      </div>

      {/* CREATE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white p-8 rounded-xl max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">New Project</h2>
            <input required placeholder="Project Name" className="w-full border p-2 mb-4 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
            <textarea placeholder="Description" className="w-full border p-2 mb-4 rounded" onChange={e => setFormData({...formData, description: e.target.value})} />
            <select className="w-full border p-2 mb-6 rounded" onChange={e => setFormData({...formData, status: e.target.value})}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
              <option value="completed">Completed</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded font-bold">Save Project</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Projects;