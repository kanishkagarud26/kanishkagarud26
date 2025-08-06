import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'instructor',
  });

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuthData } = useAuth();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
  
    const { name, email, password, role } = formData;
  
    if (!name || !email || !password) {
      setError('All fields are required');
      setLoading(false);
      return;
    }
  
    if (!email.includes('@')) {
      setError('Enter a valid email');
      setLoading(false);
      return;
    }
  
    try {
      // Signup request
      const res = await API.post('/auth/signup', formData);
  
      // ✅ If admin → login and redirect
      if (role === 'admin') {
        try {
          const loginRes = await API.post('/auth/login', { email, password });
          const { token, user } = loginRes.data;
  
          setAuthData({ token, user });
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
  
          navigate('/admin');
        } catch (loginErr) {
          console.error("🔴 Admin auto-login failed:", loginErr);
          setError(loginErr.response?.data?.message || 'Admin login failed.');
        }
      } else {
        // Instructor: show success & redirect
        setSuccessMsg(res.data.message || 'Signup successful. Wait for admin approval.');
        setTimeout(() => navigate('/login'), 2500);
      }
    } catch (err) {
      console.error("🔴 Signup error:", err);
      setError(err.response?.data?.message || 'Signup failed');
    }
  
    setLoading(false);
  };
  
  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="bg-white p-5 rounded shadow" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="text-center mb-4 text-primary">Create Your Account</h2>

        {error && <div className="alert alert-danger">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Role</label>
            <select
              name="role"
              className="form-select"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SignupPage;
