const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  rawText:   { type: String, default: '' },   // full text extracted from image
  summary:   { type: String, default: '' },   // AI-generated bullet point summary
  imagePath: { type: String, default: null }, // path to uploaded image
  quiz:      { type: Array,  default: [] }    // AI-generated MCQ questions
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);