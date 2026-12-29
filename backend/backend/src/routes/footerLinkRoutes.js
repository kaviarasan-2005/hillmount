const router = require('express').Router();
const path   = require('path');
const multer = require('multer');
const { list, listAll, getBySlug, create, update, remove, importLinks } = require('../controllers/footerLinkController');
const { protect } = require('../middleware/authMiddleware');
const { MAX_FILE_SIZE } = require('../Constant');
const { compressSingle } = require('../middleware/compressImage');

const DEST = path.join(__dirname, '../../uploads/footer-links');
const IMAGE_TYPES = /jpeg|jpg|png|webp/;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => (IMAGE_TYPES.test(path.extname(file.originalname).toLowerCase()) && IMAGE_TYPES.test(file.mimetype)
    ? cb(null, true) : cb(new Error('Only jpeg/jpg/png/webp images are allowed'), false)),
});
const image = (req, res, next) => upload.single('image')(req, res, (err) => (
  err ? res.status(400).json({ success: false, message: err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : err.message }) : next()
));

router.get('/',            list);
router.get('/admin',       protect, listAll);
router.get('/slug/:slug',  getBySlug);
router.post('/import',     protect, importLinks);
router.post('/',           protect, image, compressSingle(DEST), create);
router.put('/:id',         protect, image, compressSingle(DEST), update);
router.delete('/:id',      protect, remove);

module.exports = router;
