const router = require('express').Router();
const { getService, saveService } = require('../controllers/servicePageController');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

router.get('/:slug', getService);
router.put('/:slug', protect, superAdminOnly, saveService);

module.exports = router;
