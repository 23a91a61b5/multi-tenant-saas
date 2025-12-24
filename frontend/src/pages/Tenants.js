import React from 'react';

const Tenants = () => {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">System Tenants</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700">
          + ADD NEW TENANT
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b">
              <th className="p-4 font-bold text-slate-600">ID</th>
              <th className="p-4 font-bold text-slate-600">Organization Name</th>
              <th className="p-4 font-bold text-slate-600">Subdomain</th>
              <th className="p-4 font-bold text-slate-600">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b hover:bg-slate-50 transition-colors">
              <td className="p-4">1</td>
              <td className="p-4 font-medium">Demo Organization</td>
              <td className="p-4">demo</td>
              <td className="p-4">
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">ACTIVE</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Tenants;