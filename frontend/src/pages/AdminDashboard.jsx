import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState({});
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', address: '', role: 'USER' });
  const [storeForm, setStoreForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [error, setError] = useState('');
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  //   useEffect(() => {
  //   const fetchData = async () => {
  //     const token = localStorage.getItem('token');
  //     if (!token) {
  //       setError('No authentication token found');
  //       console.error('No token in localStorage');
  //       navigate('/login');
  //       return;
  //     }
  //     try {
  //       const [dashboardRes, usersRes, storesRes] = await Promise.all([
  //         axios.get('http://localhost:5000/api/admin/dashboard', {
  //           headers: { Authorization: `Bearer ${token}` },
  //         }).catch(err => {
  //           console.error('Dashboard Error:', err.response?.data || err.message);
  //           throw err;
  //         }),
  //         axios.get('http://localhost:5000/api/admin/users', {
  //           headers: { Authorization: `Bearer ${token}` },
  //           params: { ...filters, sortBy, order },
  //         }).catch(err => {
  //           console.error('Users Error:', err.response?.data || err.message);
  //           throw err;
  //         }),
  //         axios.get('http://localhost:5000/api/admin/stores', {
  //           headers: { Authorization: `Bearer ${token}` },
  //           params: { ...filters, sortBy, order },
  //         }).catch(err => {
  //           console.error('Stores Error:', err.response?.data || err.message);
  //           throw err;
  //         }),
  //       ]);
  //       console.log('Dashboard Response:', dashboardRes.data);
  //       console.log('Users Response:', usersRes.data);
  //       console.log('Stores Response:', storesRes.data);
  //       setDashboard(dashboardRes.data);
  //       setUsers(usersRes.data);
  //       setStores(storesRes.data);
  //       setError('');
  //     } catch (error) {
  //       console.error('Fetch Data Error:', error.response?.data || error.message);
  //       setError(error.response?.data?.message || 'Error fetching data');
  //     }
  //   };
  //   fetchData();
  // }, [filters, sortBy, order, navigate]);

  useEffect(() => {
    try{
      const getdata = async () => {
      const token = localStorage.getItem('token');
      const data = await axios.get("http://localhost:5000/api/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const dashboardData=await axios.get("http://localhost:5000/api/admin/dashboard",{
        headers:{Authorization:`Bearer ${token}`}
      })
      const storeData=await axios.get("http://localhost:5000/api/admin/stores",{
        headers:{Authorization:`Bearer ${token}`}
      })
      console.log(data);
      setUsers(data.data)
      setDashboard(dashboardData.data)
      setStores(storeData.data)
    }
    getdata();
    }catch(err){
      setError(error.response?.data?.message || 'Error fetching data');
    }
  },[filters, sortBy, order, navigate])
  const handleAddUser = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/api/admin/users', userForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserForm({ name: '', email: '', password: '', address: '', role: 'USER' });
      setError('');
      const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
        params: { ...filters, sortBy, order },
      });
      setUsers(usersRes.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Error adding user');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/api/admin/stores', storeForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStoreForm({ name: '', email: '', address: '', ownerId: '' });
      setError('');
      const storesRes = await axios.get('http://localhost:5000/api/admin/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params: { ...filters, sortBy, order },
      });
      setStores(storesRes.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Error adding store');
    }
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <button onClick={() => { logout(); navigate('/login'); }} className="p-2 bg-red-500 text-white rounded hover:bg-red-600">
          Logout
        </button>
      </div>
      <div className="mb-4 p-4 border rounded">
        <h3 className="text-lg font-bold">Dashboard Stats</h3>
        <p>Total Users: {dashboard.totalUsers || 0}</p>
        <p>Total Stores: {dashboard.totalStores || 0}</p>
        <p>Total Ratings: {dashboard.totalRatings || 0}</p>
      </div>
      {error && <p className="text-red-500 mb-4">{error}</p>}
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
          placeholder="Search by email"
          value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })}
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
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="name">Name</option>
          <option value="email">Email</option>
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
      <div className="mb-4">
        <h3 className="text-lg font-bold">Add User</h3>
        <form onSubmit={handleAddUser} className="space-y-2 max-w-md">
          <input
            name="name"
            type="text"
            placeholder="Name (20-60 characters)"
            value={userForm.name}
            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password (8-16 chars, 1 uppercase, 1 special char)"
            value={userForm.password}
            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <textarea
            name="address"
            placeholder="Address (max 400 characters)"
            value={userForm.address}
            onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <select
            name="role"
            value={userForm.role}
            onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
          <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Add User
          </button>
        </form>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-bold">Add Store</h3>
        <form onSubmit={handleAddStore} className="space-y-2 max-w-md">
          <input
            name="name"
            type="text"
            placeholder="Name (20-60 characters)"
            value={storeForm.name}
            onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={storeForm.email}
            onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <textarea
            name="address"
            placeholder="Address (max 400 characters)"
            value={storeForm.address}
            onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="ownerId"
            type="number"
            placeholder="Owner ID"
            value={storeForm.ownerId}
            onChange={(e) => setStoreForm({ ...storeForm, ownerId: e.target.value })}
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Add Store
          </button>
        </form>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-bold">Users</h3>
        <table className="w-full border">
          <thead>
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Address</th>
              <th className="border p-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td className="border p-2">{user.name}</td>
                <td className="border p-2">{user.email}</td>
                <td className="border p-2">{user.address}</td>
                <td className="border p-2">{user.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <h3 className="text-lg font-bold">Stores</h3>
        <table className="w-full border">
          <thead>
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Address</th>
              <th className="border p-2">Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td className="border p-2">{store.name}</td>
                <td className="border p-2">{store.email}</td>
                <td className="border p-2">{store.address}</td>
                <td className="border p-2">{store.averageRating ? parseFloat(store.averageRating).toFixed(1) : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;