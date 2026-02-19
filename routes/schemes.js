const express = require('express');
const router = express.Router();
const schemesData = require('../data/schemes.json');

router.get('/', (req, res) => {
    const { state, crop, category } = req.query;

    let filtered = [...schemesData];

    if (state) {
        filtered = filtered.filter(s =>
            s.states.includes('all') || s.states.some(st => st.toLowerCase() === state.toLowerCase())
        );
    }

    if (crop) {
        filtered = filtered.filter(s =>
            s.crops.includes('all') || s.crops.some(c => c.toLowerCase() === crop.toLowerCase())
        );
    }

    if (category) {
        filtered = filtered.filter(s => s.category === category);
    }

    res.json({ success: true, schemes: filtered, total: filtered.length });
});

router.get('/:id', (req, res) => {
    const scheme = schemesData.find(s => s.id === req.params.id);
    if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found' });
    res.json({ success: true, scheme });
});

module.exports = router;
