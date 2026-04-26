const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const { env } = require('../config/env');
const { User } = require('../models/User');

async function run() {
  await connectDB(env.mongoUri);

  const email = env.seedAdminEmail;
  const password = env.seedAdminPassword;

  const exists = await User.findOne({ email });
  if (exists) {
    // eslint-disable-next-line no-console
    console.log('Admin already exists:', email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name: 'Admin', email, passwordHash, role: 'admin' });

  // eslint-disable-next-line no-console
  console.log('Seeded admin:', email);
}

run()
  .then(() => process.exit(0))
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  });

