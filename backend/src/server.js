const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('mongo-sanitize');
const hpp = require('hpp');
const compression = require('compression');
const morgan = require('morgan');

const { env } = require('./config/env');
const { connectDB } = require('./config/db');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { authRouter } = require('./routes/auth.routes');
const { catalogRouter } = require('./routes/catalog.routes');
const { purchaseRouter } = require('./routes/purchase.routes');
const { saleRouter } = require('./routes/sale.routes');
const { reportsRouter } = require('./routes/reports.routes');

function buildApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 200,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    })
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        // allow non-browser clients (no Origin header)
        if (!origin) return cb(null, true);
        if (env.corsOrigin.includes(origin)) return cb(null, true);
        return cb(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(hpp());
  app.use(compression());
  if (env.nodeEnv !== 'production') app.use(morgan('dev'));

  // Basic sanitize for query/body objects
  app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object') req.body = mongoSanitize(req.body);
    if (req.query && typeof req.query === 'object') req.query = mongoSanitize(req.query);
    next();
  });

  app.get('/api/health', (req, res) => {
    res.json({ success: true, service: 'inventory-backend', status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/catalog', catalogRouter);
  app.use('/api/purchases', purchaseRouter);
  app.use('/api/sales', saleRouter);
  app.use('/api/reports', reportsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

async function start() {
  await connectDB(env.mongoUri);
  const app = buildApp();
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

