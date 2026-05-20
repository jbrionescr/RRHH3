require('dotenv').config();
const app = require('./app');
const { syncDB } = require('./models');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await syncDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
