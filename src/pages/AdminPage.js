import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

function AdminPage() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchInstructors = async () => {
      try {
        const res = await API.get('/admin/instructors', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInstructors(res.data);
      } catch (err) {
        console.error('Error fetching instructors:', err);
        setError('Failed to load instructors');
      } finally {
        setLoading(false);
      }
    };

    fetchInstructors();
  }, [token]);

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await API.patch(`/admin/instructor/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInstructors(prev =>
        prev.map(inst => inst._id === id ? { ...inst, approved: true } : inst)
      );
    } catch (err) {
      console.error('Error approving instructor:', err.response?.data || err.message);
      alert('Approval failed. Try again.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this instructor?");
    if (!confirm) return;

    setProcessingId(id);
    try {
      await API.delete(`/admin/instructor/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setInstructors(prev => prev.filter(inst => inst._id !== id));
    } catch (err) {
      console.error('Error deleting instructor:', err.response?.data || err.message);
      alert('Delete failed.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div 
      className="container-fluid mt-4 px-3"
      style={{ maxWidth: '950px', marginLeft: 'auto', marginRight: 'auto' }}
    >
      <h2 className="text-primary">Admin Dashboard</h2>

      {loading && <p>Loading instructors...</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <table className="table table-bordered mt-3">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Approved</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {instructors.map((instructor) => (
              <tr key={instructor._id}>
                <td>{instructor.name}</td>
                <td>{instructor.email}</td>
                <td>{instructor.approved ? 'Yes' : 'No'}</td>
                <td>
                  {instructor.approved ? (
                    <button className="btn btn-secondary btn-sm me-2" disabled>
                      Approved
                    </button>
                  ) : (
                    <button
                      className="btn btn-success btn-sm me-2"
                      onClick={() => handleApprove(instructor._id)}
                      disabled={processingId === instructor._id}
                    >
                      {processingId === instructor._id ? 'Approving...' : 'Approve'}
                    </button>
                  )}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(instructor._id)}
                    disabled={processingId === instructor._id}
                  >
                    {processingId === instructor._id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminPage;
