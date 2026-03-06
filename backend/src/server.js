const app = require('./app');
const { port } = require('./config/env');
const sequelize = require('./config/database');

async function bootstrap() {
  try {
    await sequelize.authenticate();
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

bootstrap();
