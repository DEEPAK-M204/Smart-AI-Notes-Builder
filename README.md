# 📚 Smart AI Notes Builder

An AI-powered MERN Stack application that converts handwritten notes and printed book pages into structured study notes and interactive quizzes using Google's Gemini AI.

Users can upload an image of their notes, and the application automatically extracts text, generates an easy-to-read study summary, and creates multiple-choice quizzes for self-assessment.

---

## 🚀 Features

### 📷 AI Text Extraction
- Upload handwritten notes or printed book pages.
- Extracts text accurately using **Google Gemini Vision**.
- Supports:
  - JPG
  - PNG
  - WEBP

### 📝 Smart Study Notes
- Converts extracted text into organized study notes.
- Generates:
  - Headings
  - Bullet Points
  - Important Definitions
  - Key Concepts
  - Formula Preservation

### 🧠 AI Quiz Generation
- Generates high-quality MCQs automatically.
- Stores generated quizzes for future use.
- Interactive quiz interface with:
  - Score calculation
  - Correct/Wrong answer highlighting
  - Quiz retake

### 👤 Authentication
- Secure user registration
- JWT Authentication
- Protected Routes
- User-specific notes

### 📂 Notes Management
- Upload notes
- View summaries
- View extracted text
- Delete notes
- Access previous notes anytime

---

# 🛠 Tech Stack

## Frontend
- React.js
- React Router DOM
- Axios
- CSS3
- Lucide React Icons

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- JWT Authentication
- bcrypt

## AI
- Google Gemini 2.5 Flash
- Gemini Vision API

---

# 📁 Project Structure

```
Smart-AI-Notes-Builder
│
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── uploads
│   └── server.js
│
├── frontend
│   ├── src
│   │   ├── pages
│   │   ├── styles
│   │   ├── api
│   │   └── components
│
├── README.md
├── .gitignore
└── LICENSE
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Smart-AI-Notes-Builder.git

cd Smart-AI-Notes-Builder
```

---

## Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder.

Example:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key
```

Run backend:

```bash
npm run dev
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

---

# 📸 Screenshots

> Add screenshots here after uploading them.

Example:

- Login Page
- Dashboard
- Upload Note
- AI Summary
- Quiz Page

---

# 🔌 API Endpoints

## Authentication

| Method | Endpoint |
|----------|--------------------|
| POST | /api/auth/register |
| POST | /api/auth/login |

---

## Notes

| Method | Endpoint |
|----------|---------------------|
| POST | /api/notes |
| GET | /api/notes |
| GET | /api/notes/:id |
| DELETE | /api/notes/:id |

---

## Quiz

| Method | Endpoint |
|----------|--------------------------|
| POST | /api/notes/:id/quiz |

---

# ✨ Future Enhancements

- PDF Upload Support
- OCR Confidence Score
- Flashcards Generation
- AI Chat with Notes
- Multi-language Support
- Voice Notes
- Dark Mode
- Export Summary as PDF
- Difficulty Levels for Quiz

---

# 🤝 Contributing

Contributions are welcome.

Fork the repository and create a pull request for any improvements.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Deepak M**

GitHub:
https://github.com/DEEPAK-M204

