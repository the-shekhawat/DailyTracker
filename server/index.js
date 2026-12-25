import app from './app.js';

// Local development only. On Vercel, api/index.js serves the app.
const { PORT = 5000 } = process.env;
app.listen(PORT, () => console.log(`API on ${PORT}`));
