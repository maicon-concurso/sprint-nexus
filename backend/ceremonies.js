const express = require('express');
const router = express.Router();
const ceremonyService = require('./services/ceremonyService');
const { protectedRoute } = require('./middleware/authMiddleware');

// Get all ceremonies for a sprint
router.get('/sprints/:sprintId/ceremonies', protectedRoute, async (req, res) => {
    try {
        const { sprintId } = req.params;
        const ceremonies = await ceremonyService.getCeremoniesBySprintId(sprintId);
        res.json(ceremonies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new ceremony for a sprint
router.post('/sprints/:sprintId/ceremonies', protectedRoute, async (req, res) => {
    try {
        const { sprintId } = req.params;
        const ceremony = await ceremonyService.createCeremony(sprintId, req.body);
        res.status(201).json(ceremony);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/ceremonies/:ceremonyId/complete', protectedRoute, async (req, res) => {
    try {
        const { ceremonyId } = req.params;
        await ceremonyService.completeCeremony(ceremonyId);
        res.status(200).json({ message: 'Ceremony completed successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
