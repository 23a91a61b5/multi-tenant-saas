import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

const ProjectDetails = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium', status: 'todo' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await api.get(`/projects/${projectId}`);
        setProject(pRes.data.data);
        const tRes = await api.get(`/projects/${projectId}/tasks`);
        setTasks(tRes.data.data);
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [projectId]);

  const addTask = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${projectId}/tasks`, newTask);
      window.location.reload(); // Quick refresh
    } catch (err) { alert("Error adding task"); }
  };

  if (!project) return <div className="p-10 text-center">Loading Project Details...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 pb-4 border-b">
        <h1 className="text-4xl font-black text-gray-900">{project.name}</h1>
        <p className="text-gray-500 mt-2">{project.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-4">Add Task</h2>
          <form onSubmit={addTask} className="space-y-4">
            <input required placeholder="Task Title" className="w-full border p-2 rounded" onChange={e => setNewTask({...newTask, title: e.target.value})} />
            <select className="w-full border p-2 rounded" onChange={e => setNewTask({...newTask, priority: e.target.value})}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <button className="w-full bg-green-600 text-white p-2 rounded font-bold">Add Task</button>
          </form>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">Tasks</h2>
          <div className="space-y-3">
            {tasks.map(t => (
              <div key={t._id} className="bg-white p-4 rounded border flex justify-between items-center">
                <div>
                  <p className="font-bold">{t.title}</p>
                  <span className={`text-xs uppercase font-black ${t.priority === 'high' ? 'text-red-500' : 'text-gray-400'}`}>{t.priority}</span>
                </div>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;