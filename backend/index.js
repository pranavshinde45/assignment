// backend/hashPassword.js
const bcrypt = require('bcrypt');

async function hashPassword(password) {
  const hash = await bcrypt.hash(password, 10);
  console.log(hash);
}

hashPassword('Admin@123'); // Must meet requirements: 8-16 chars, 1 uppercase, 1 special char