const { Store, Rating, sequelize } = require('../models');
const { Op } = require('sequelize');

const getStores = async (req, res) => {
  const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };

  try {
    const stores = await Store.findAll({
      where,
      order: [[sortBy, order]],
      include: [
        {
          model: Rating,
          where: { userId: req.user.id },
          required: false,
          attributes: ['rating'],
        },
        {
          model: Rating,
          attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'averageRating']],
        },
      ],
      group: ['Store.id'],
    });
    res.json(stores);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stores', error });
  }
};

const submitRating = async (req, res) => {
  const { storeId, rating } = req.body;
  try {
    const existingRating = await Rating.findOne({
      where: { userId: req.user.id, storeId },
    });
    if (existingRating) {
      existingRating.rating = rating;
      await existingRating.save();
      res.json({ message: 'Rating updated successfully' });
    } else {
      await Rating.create({ userId: req.user.id, storeId, rating });
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error submitting rating', error });
  }
};

const getStoreOwnerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({
      where: { ownerId: req.user.id },
      include: [
        { model: Rating, include: [{ model: User, attributes: ['name', 'email'] }] },
        { model: Rating, attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'averageRating']] },
      ],
      group: ['Store.id'],
    });
    if (!store) return res.status(404).json({ message: 'Store not found' });
    res.json(store);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard', error });
  }
};

module.exports = { getStores, submitRating, getStoreOwnerDashboard };