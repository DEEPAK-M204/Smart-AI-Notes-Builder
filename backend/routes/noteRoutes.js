const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createNote, getNotes, getNoteById,
  deleteNote, generateQuiz
} = require('../controllers/noteController');

router.use(auth); // all routes below require a valid JWT token

router.post('/',           upload.single('image'), createNote);
router.get('/',            getNotes);
router.get('/:id',         getNoteById);
router.delete('/:id',      deleteNote);
router.post('/:id/quiz',   generateQuiz);

module.exports = router;