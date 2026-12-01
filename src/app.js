// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const path = require('path');

const app = express();

// Middleware runs in this order for every request.
app.set('trust proxy', 1);                            // 0. Render sits behind a proxy
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));  // 1. security headers
app.use(cors({                                        // 2. CORS allow-list only
  origin: (origin, done) => {
    const allowed = env.corsOrigins;
    done(null, !origin || allowed.includes(origin));
  },
}));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));   // 3. one log line per request
app.use(express.json());                              // 4. turn the JSON body into req.body

// Uploaded pictures are public files: /uploads/covers/<name>.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);                           // 5. the routes

app.use(notFound);                                    // 6. no route matched
app.use(errorHandler);                                // 7. something was thrown

module.exports = app;
