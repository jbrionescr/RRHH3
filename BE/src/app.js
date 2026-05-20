const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const apiRoutes = require('./routes');
app.use('/api', apiRoutes);

app.get('/health', (req, res) => res.send('OK'));

module.exports = app;
