const Note = require("../models/Note");
const fs = require("fs");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ======================================================
// HELPER: Detect image mime type
// ======================================================

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

// ======================================================
// STEP 1: Extract ALL text from image using Gemini Vision
// ======================================================

async function extractText(imagePath) {
  try {
    console.log("Starting AI text extraction...");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString("base64");
    const mimeType = getMimeType(imagePath);

    const result = await model.generateContent([
      `Extract every single word of text from this image completely and accurately.
       Do not skip, truncate, shorten, or summarize any part of the content.
       The image may contain handwritten notes, printed text, or a captured book or textbook page.
       Extract all of it exactly as it appears, preserving paragraphs, headings,
       line breaks, bullet points, and numbering.
       Return only the raw extracted text — nothing else, no explanation.`,
      { inlineData: { data: base64Image, mimeType } },
    ]);

    const extracted = result.response.text().trim();
    console.log("AI Extraction Completed");
    return extracted;
  } catch (err) {
    console.error("Gemini Error:", err);

    throw new Error(err.message || "Unable to extract text from image.");
  }
}

// ======================================================
// STEP 2: Summarize extracted text using Gemini
// ======================================================

async function generateSummary(rawText) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
You are an expert study assistant.

Convert the following notes into well-structured study notes.

Rules:
1. Use proper headings.
2. Use bullet points.
3. Preserve important definitions.
4. Preserve formulas.
5. Highlight keywords.
6. Remove unnecessary repetition.
7. Keep the language simple.
8. Never invent information.

TEXT:

${rawText}
`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

// ======================================================
// STEP 3: Generate Quiz from extracted text using Gemini
// ======================================================

async function generateQuizFromText(
  rawText,
  previousQuestions = []
) {

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const previous =
    previousQuestions.length > 0
      ? previousQuestions
          .map((q) => q.question)
          .join("\n")
      : "None";

  const prompt = `
You are an expert teacher.

Generate EXACTLY 20 NEW multiple-choice questions.

Rules:

- Generate exactly 20 questions.
- Cover different concepts from the notes.
- NEVER repeat any question listed below.
- Each question must contain exactly 4 options.
- Only one option is correct.
- Return ONLY valid JSON.
- No markdown.
- No explanations.

PREVIOUS QUESTIONS

${previous}

TEXT

${rawText}

Return JSON like:

[
{
"question":"...",
"options":[
"...",
"...",
"...",
"..."
],
"answer":"..."
}
]
`;

  const result = await model.generateContent(prompt);

  const response = result.response
    .text()
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  try {

    return JSON.parse(response);

  } catch {

    console.log(response);

    return [];

  }

}

// ======================================================
// CREATE NOTE
// Upload image → Extract text → Summarize → Save to DB
// ======================================================

exports.createNote = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please upload an image" });
    }

    console.log("Uploaded File:", req.file);

    const imagePath = req.file.path;

    // STEP 1 — Extract all text from image via Gemini Vision
    const rawText = await extractText(imagePath);

    if (!rawText || rawText.length < 10) {
      return res.status(400).json({
        message: "No readable text found inside the uploaded image.",
      });
    }

    console.log("Text Extraction Completed");

    // STEP 2 — Summarize extracted text into study notes
    const summary = await generateSummary(rawText);

    console.log("Summary Generated");

    // STEP 3 — Save everything to MongoDB
    const note = await Note.create({
      user: req.user.id,
      title,
      rawText,
      summary,
      imagePath,
    });

    res.status(201).json(note);
  } catch (err) {
    console.log("========== ERROR ==========");
    console.error(err);

    if (err.status === 429 || err.message?.includes("429")) {
      return res.status(429).json({
        message: "AI service usage limit reached. Please try again later.",
      });
    }
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// GET ALL NOTES (for current user)
// ======================================================

exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .select("title summary imagePath createdAt")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// GET SINGLE NOTE
// ======================================================

exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// DELETE NOTE
// ======================================================

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // also delete the image file from disk
    if (note.imagePath && fs.existsSync(note.imagePath)) {
      fs.unlinkSync(note.imagePath);
    }

    res.json({ message: "Note deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// GENERATE QUIZ
// ======================================================
//helper function to remove duplicate questions based on question text
function removeDuplicateQuestions(existingQuiz, newQuiz) {

  const existing = new Set();

  existingQuiz.forEach(q => {

    existing.add(
      q.question.trim().toLowerCase()
    );

  });

  return newQuiz.filter(q => {

    const question =
      q.question.trim().toLowerCase();

    if (existing.has(question)) {

      return false;

    }

    existing.add(question);

    return true;

  });

}

exports.generateQuiz = async (req, res) => {

  try {

    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found"
      });
    }

    const forceNew = req.body?.forceNew === true;

    // First generation
    if (note.quiz.length === 0) {

      console.log("Generating first quiz batch...");

      const questions = await generateQuizFromText(
        note.summary || note.rawText
      );

      if (questions.length === 0) {
        return res.status(500).json({
          message: "Failed to generate quiz."
        });
      }

      note.quiz = questions;

      await note.save();

      return res.json({
        quiz: note.quiz,
        cached: false
      });

    }

    // Existing quiz & no request for new batch
    if (!forceNew) {

      return res.json({
        quiz: note.quiz,
        cached: true
      });

    }

    console.log("Generating additional quiz batch...");

    const newQuestions = await generateQuizFromText(
      note.summary || note.rawText,
      note.quiz
    );

    const uniqueQuestions = removeDuplicateQuestions(
      note.quiz,
      newQuestions
    );

    if (uniqueQuestions.length === 0) {

      return res.json({
        quiz: note.quiz,
        noMoreQuestions: true
      });

    }

    note.quiz.push(...uniqueQuestions);

    await note.save();

    return res.json({
      quiz: note.quiz,
      cached: false,
      noMoreQuestions: false
    });

  }

  catch (err) {

    console.log("========== ERROR ==========");

    console.error(err);

    if (
      err.status === 429 ||
      err.message?.includes("429")
    ) {

      return res.status(429).json({
        message:
          "AI service usage limit reached. Please try again later."
      });

    }

    return res.status(500).json({
      message: err.message
    });

  }

};
