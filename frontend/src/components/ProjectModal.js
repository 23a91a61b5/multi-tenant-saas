import React, { useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import ProjectModal from '../components/ProjectModal'; // Import your existing Modal

const Projects = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false); // State to control Modal visibility

  const fetchProjects = useCallback(async () => {
    if (!user?.tenantId) return;
    try {
      setLoading(true);
      // API 14: List Projects for the tenant
      const res = await api.get(`/tenants/${user.tenantId}/projects`);
      setProjects(res.data.data.projects || []);
    } catch (err) {
      setError('Failed to load projects');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?.tenantId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  if (loading) return <div className="p-10 text-center">Loading Projects...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Projects</h1>
        <button 
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          onClick={() => setShowModal(true)} // Open the modal instead of an alert
        >
          + New Project
        </button>
      </div>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? (
          projects.map((project) => (
            <div key={project.id} className="bg-white p-5 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-bold mb-2">{project.name}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {project.description || "No description provided."}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded capitalize">
                  {project.status || 'Active'}
                </span>
                <button className="text-blue-600 text-sm hover:underline">View Details</button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10 bg-gray-50 rounded-lg border-2 border-dashed">
            <p className="text-gray-500">No projects found. Create your first one!</p>
          </div>
        )}
      </div>

      {/* Render the Modal */}
      {showModal && (
        <ProjectModal 
          onClose={() => setShowModal(false)} 
          onSuccess={() => {
            setShowModal(false);
            fetchProjects(); // Refresh the list after creation
          }} 
        />
      )}
    </div>
  );
};

export default Projects;