const router = require('express').Router();
const path   = require('path');
const multer = require('multer');
const { getAll, getOne, create, update, remove, toggleActive, validatePublic, createPublic } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE } = require('../Constant');
const { compressSingle } = require('../middleware/compressImage');

const DEST = path.join(__dirname, '../../uploads/reviews');

const fileFilter = (_req, file, cb) => {
  const extOk  = ALLOWED_IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = ALLOWED_IMAGE_TYPES.test(file.mimetype);
  extOk && mimeOk ? cb(null, true) : cb(new Error('Only jpeg/jpg/png/webp images are allowed'), false);
};

const upload = multer({ storage: multer.memoryStorage(), fileFilter, limits: { fileSize: MAX_FILE_SIZE } });

// Public submissions: photos only (no SVG), max 5 per IP per hour.
const PUBLIC_TYPES = /jpeg|jpg|png|webp/;
const publicUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => (PUBLIC_TYPES.test(path.extname(file.originalname).toLowerCase()) && PUBLIC_TYPES.test(file.mimetype)
    ? cb(null, true) : cb(new Error('Only jpeg/jpg/png/webp images are allowed'), false)),
});
const hits = new Map();
const publicRateLimit = (req, res, next) => {
  const now = Date.now(); const key = req.ip;
  const recent = (hits.get(key) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ success: false, message: 'Too many submissions. Please try again later.' });
  hits.set(key, [...recent, now]);
  next();
};
const handleUpload = (req, res, next) => publicUpload.single('image')(req, res, (err) => (
  err ? res.status(400).json({ success: false, message: err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be 5 MB or smaller.' : err.message }) : next()
));

router.post('/public', publicRateLimit, handleUpload, validatePublic, compressSingle(DEST), createPublic);
router.get('/',                        getAll);
router.get('/:id',                     getOne);
router.post('/',    protect, upload.single('image'), compressSingle(DEST), create);
router.put('/:id',  protect,           update);
router.delete('/:id', protect,         remove);
router.patch('/:id/toggle', protect,   toggleActive);

module.exports = router;
