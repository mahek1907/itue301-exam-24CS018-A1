require('dotenv').config();
require('./listeners/reminderListener');
const app = require('./app');
const connectDB = require('./config/db');
const PORT = process.env.PORT || 5000;
(async function start() {
  try { await connectDB(); app.listen(PORT, () => console.log(`MediSlot API running on http://localhost:${PORT}`)); }
  catch (err) { console.error('Server startup failed:', err.message); process.exit(1); }
})();
