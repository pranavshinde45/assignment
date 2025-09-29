import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [passwordError, setPasswordError] = useState('');
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStores = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get('http://localhost:5000/api/stores', {
          headers: { Authorization: `Bearer ${token}` },
          params: { ...filters, sortBy, order },
        });
        setStores(res.data);
      } catch (error) {
        console.error('Error fetching stores:', error);
      }
    };
    fetchStores();
  }, [filters, sortBy, order]);

  const handleRating = async (storeId, rating) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(
        'http://localhost:5000/api/stores/rating',
        { storeId, rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const res = await axios.get('http://localhost:5000/api/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params: { ...filters, sortBy, order },
      });
      setStores(res.data);
    } catch (error) {
      console.error('Error submitting rating:', error);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.put(
        'http://localhost:5000/api/password',
        passwordForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPasswordForm({ oldPassword: '', newPassword: '' });
      setPasswordError('');
      alert('Password updated successfully');
    } catch (error) {
      setPasswordError(error.response?.data?.message || 'Error updating password');
    }
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">User Dashboard</h2>
        <button onClick={() => { logout(); navigate('/login'); }} className="p-2 bg-red-500 text-white rounded hover:bg-red-600">
          Logout
        </button>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-bold">Update Password</h3>
        {passwordError && <p className="text-red-500">{passwordError}</p>}
        <form onSubmit={handlePasswordUpdate} className="space-y-2 max-w-md">
          <input
            type="password"
            placeholder="Old Password"
            value={passwordForm.oldPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="password"
            placeholder="New Password (8-16 chars, 1 uppercase, 1 special char)"
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Update Password
          </button>
        </form>
      </div>
      <div className="mb-4 flex space-x-2">
        <input
          type="text"
          placeholder="Search by name"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          placeholder="Search by address"
          value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="name">Name</option>
          <option value="address">Address</option>
        </select>
        <select
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ASC">Ascending</option>
          <option value="DESC">Descending</option>
        </select>
      </div>
      <div className="grid gap-4">
        {stores.map((store) => (
          <div key={store.id} className="p-4 border rounded">
            <h3 className="text-lg font-bold">{store.name}</h3>
            <p>{store.address}</p>
            <p>Average Rating: {store.averageRating ? parseFloat(store.averageRating).toFixed(1) : 'N/A'}</p>
            <p>Your Rating: {store.Ratings[0]?.rating || 'Not rated'}</p>
            <div className="flex space-x-2 mt-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleRating(store.id, rating)}
                  className="p-1 px-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  {rating}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserDashboard;