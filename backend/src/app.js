const express = require('express');
const cors = require('cors');

const authMiddleware = require('./middlewares/authMiddleware');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const locationRoutes = require('./routes/locationRoutes');
const goodsRoutes = require('./routes/goodsRoutes');
const stockRoutes = require('./routes/stockRoutes');
const movementRoutes = require('./routes/movementRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const auditRoutes = require('./routes/auditRoutes');
const roleRoutes = require('./routes/roleRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);

app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/locations', authMiddleware, locationRoutes);
app.use('/api/goods', authMiddleware, goodsRoutes);
app.use('/api/stocks', authMiddleware, stockRoutes);
app.use('/api/movements', authMiddleware, movementRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/audit-logs', authMiddleware, auditRoutes);
app.use('/api/roles', authMiddleware, roleRoutes);

app.use(errorHandler);

module.exports = app;
