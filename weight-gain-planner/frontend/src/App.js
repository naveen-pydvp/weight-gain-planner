import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api/profiles/';

const emptyForm = {
  user: 1,
  age: 22,
  height_cm: 175,
  current_weight_kg: 60,
  target_weight_kg: 70,
  activity_level: 'moderate',
  surplus_pace: 500,
};

function App() {
  const [profiles, setProfiles] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const res = await axios.get(API);
      setProfiles(Array.isArray(res.data) ? res.data : res.data.results || []);
      setError('');
    } catch (err) {
      setError('Cannot reach the server. Make sure Django is running on port 8000.');
    }
  };

  const handleChange = (field) => (e) =>
    setFormData({ ...formData, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Send numbers, not strings
    const payload = {
      ...formData,
      user: Number(formData.user),
      age: Number(formData.age),
      height_cm: Number(formData.height_cm),
      current_weight_kg: Number(formData.current_weight_kg),
      target_weight_kg: Number(formData.target_weight_kg),
      surplus_pace: Number(formData.surplus_pace),
    };
    try {
      // One profile per user (OneToOneField): update if it exists, otherwise create
      const existing = profiles.find((p) => p.user === payload.user);
      if (existing) {
        await axios.put(`${API}${existing.id}/`, payload);
      } else {
        await axios.post(API, payload);
      }
      setError('');
      fetchProfiles();
    } catch (err) {
      const data = err.response && err.response.data;
      setError(data ? JSON.stringify(data) : 'Could not save the plan.');
    }
  };

  const field = (label, name, type = 'number', col = 'col-md-3') => (
    <div className={col}>
      <label className="form-label">{label}</label>
      <input
        type={type}
        className="form-control"
        value={formData[name]}
        onChange={handleChange(name)}
        required
      />
    </div>
  );

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Weight Gain Planner Dashboard</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 mb-4 shadow-sm">
        <h4>Set Weight Gain Target</h4>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            {field('User ID', 'user')}
            {field('Age', 'age')}
            {field('Height (cm)', 'height_cm')}
            <div className="col-md-3">
              <label className="form-label">Activity Level</label>
              <select
                className="form-select"
                value={formData.activity_level}
                onChange={handleChange('activity_level')}
              >
                <option value="sedentary">Sedentary</option>
                <option value="moderate">Moderate (3-4 days/week)</option>
                <option value="active">Active (5-7 days/week)</option>
              </select>
            </div>
            {field('Current Weight (kg)', 'current_weight_kg')}
            {field('Target Weight (kg)', 'target_weight_kg')}
            {field('Daily Surplus (kcal)', 'surplus_pace')}
            <div className="col-md-3 d-flex align-items-end">
              <button type="submit" className="btn btn-primary w-100">Save Plan</button>
            </div>
          </div>
        </form>
      </div>

      <h4>Active Profiles</h4>
      <ul className="list-group">
        {profiles.map((p) => (
          <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
            User #{p.user} - Current: {p.current_weight_kg} kg ➔ Target: {p.target_weight_kg} kg
            <span className="badge bg-success rounded-pill">+{p.surplus_pace} kcal Surplus</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;