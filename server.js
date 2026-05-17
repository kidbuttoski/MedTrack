const express             = require('express');
const authRoutes          = require('./routes/auth.routes');
const beneficiariesRoutes = require('./routes/beneficiaries.routes');
const tagsRoutes          = require('./routes/tags.routes');
const recordsRoutes       = require('./routes/records.routes');

const PORT = 5000;
const api  = express();

api.use(express.json({ limit: '10mb' }));
api.use(express.static('public'));

api.use('/auth', authRoutes);
api.use('/api',  beneficiariesRoutes);
api.use('/api',  recordsRoutes);  
api.use('/tags', tagsRoutes);

api.listen(PORT, () => {
    console.log(`Server running in http://localhost:${PORT}`);
});
