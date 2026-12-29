const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { listPeople } = require('../utils/people');

router.get('/', protect, async (_req, res) => {
  try { res.json({ success: true, data: await listPeople() }); }
  catch (err) { res.status(500).json({ success: false, message: err.message }); }
});
module.exports = router;
