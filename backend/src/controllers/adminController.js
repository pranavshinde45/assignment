const { User, Store, Rating, sequelize } = require('../models');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');

const addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword, address, role });
    res.status(201).json({ message: 'User added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding user', error });
  }
};

const addStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  try {
    await Store.create({ name, email, address, ownerId });
    res.status(201).json({ message: 'Store added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding store', error });
  }
};

const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard data', error });
  }
};

const getUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  if (role) where.role = role;

  try {
    const users = await User.findAll({
      where,
      order: [[sortBy, order]],
      attributes: ['id', 'name', 'email', 'address', 'role'],
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
};

const getStores = async (req, res) => {
  const { name, email, address, sortBy = "name", order = "ASC" } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };

  try {
    const stores = await Store.findAll({
      where,
      attributes: [
        "id",
        "name",
        "email",
        "address",
        "ownerId",
        "createdAt",
        "updatedAt",
        [sequelize.fn("AVG", sequelize.col("Ratings.rating")), "averageRating"], // move aggregate here
      ],
      include: [
        {
          model: Rating,
          attributes: [], // ✅ no extra columns from Ratings
        },
      ],
      group: ["Store.id"],
      order: [[sortBy, order]],
    });

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching stores", error });
  }
};


module.exports = { addUser, addStore, getDashboard, getUsers, getStores };