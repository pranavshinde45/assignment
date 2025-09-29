import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const StoreOwnerDashboard = () => {
  const [store, setStore] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [passwordError, setPasswordError] = useState('');
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get('http://localhost:5000/api/store-owner/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStore(res.data);
      } catch (error) {
        setPasswordError(error.response?.data?.message || 'Error fetching dashboard');
      }
    };
    fetchDashboard();
  }, []);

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
        <h2 className="text-2xl font-bold">Store Owner Dashboard</h2>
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
      {store && (
        <div>
          <h3 className="text-lg font-bold">{store.name}</h3>
          <p>Average Rating: {store.averageRating ? parseFloat(store.averageRating).toFixed(1) : 'N/A'}</p>
          <h4 className="text-lg font-bold mt-4">Ratings</h4>
          <table className="w-full border">
            <thead>
              <tr>
                <th className="border p-2">User Name</th>
                <th className="border p-2">User Email</th>
                <th className="border p-2">Rating</th>
              </tr>
            </thead>
            <tbody>
              {store.Ratings.map((rating) => (
                <tr key={rating.id}>
                  <td className="border p-2">{rating.User.name}</td>
                  <td className="border p-2">{rating.User.email}</td>
                  <td className="border p-2">{rating.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StoreOwnerDashboard;