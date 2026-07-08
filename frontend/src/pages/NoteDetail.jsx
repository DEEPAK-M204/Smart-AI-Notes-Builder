import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    FileText,
    Brain,
    Sparkles
} from "lucide-react";

import API from "../api/axios";
import "../styles/note.css";

export default function NoteDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [note, setNote] = useState(null);
    const [quiz, setQuiz] = useState([]);
    const [loadingQuiz, setLoadingQuiz] = useState(false);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [currentQuizSet, setCurrentQuizSet] = useState(1);
    const QUESTIONS_PER_SET = 5;
    const [activeTab, setActiveTab] = useState("summary");

    useEffect(() => {
        API.get(`/notes/${id}`).then(({ data }) => {
            setNote(data);

            if (data.quiz?.length > 0) {
                setQuiz(data.quiz);
            }
        });
    }, [id]);

    const handleGenerateQuiz = async () => {
        setLoadingQuiz(true);

        try {
            const { data } = await API.post(`/notes/${id}/quiz`);

            setQuiz(data.quiz);

            setCurrentQuizSet(1);

            setSelectedAnswers({});

            setSubmitted(false);

            setActiveTab("quiz");
        } catch {
            alert("Failed to generate quiz.");
        } finally {
            setLoadingQuiz(false);
        }
    };

    const handleSelect = (index, option) => {
        if (submitted) return;

        setSelectedAnswers({
            ...selectedAnswers,
            [index]: option,
        });
    };

    const visibleQuiz = quiz.slice(
        (currentQuizSet - 1) * QUESTIONS_PER_SET,
        currentQuizSet * QUESTIONS_PER_SET
    );

    const handleNextQuiz = async () => {

        const totalSets = Math.ceil(
            quiz.length / QUESTIONS_PER_SET
        );

        // Still have stored questions
        if (currentQuizSet < totalSets) {

            setCurrentQuizSet(prev => prev + 1);
            setSelectedAnswers({});
            setSubmitted(false);
            return;

        }

        // Need another batch
        setLoadingQuiz(true);

        try {

            const { data } = await API.post(
                `/notes/${id}/quiz`,
                {
                    forceNew: true
                }
            );

            if (data.noMoreQuestions) {

                alert("No more questions available.");
                return;

            }

            setQuiz(data.quiz);

            setCurrentQuizSet(prev => prev + 1);

            setSelectedAnswers({});
            setSubmitted(false);

        }

        catch {

            alert("Failed to generate more questions.");

        }

        finally {

            setLoadingQuiz(false);

        }

    };

    const handlePreviousQuiz = () => {

        if (currentQuizSet === 1)
            return;

        setCurrentQuizSet(prev => prev - 1);

        setSelectedAnswers({});

        setSubmitted(false);

    };

    const getScore = () => {
        return visibleQuiz.filter(
            (q, i) => selectedAnswers[i] === q.answer
        ).length;
    };

    if (!note)
        return (
            <div className="note-page">
                <div className="note-container">
                    <h2>Loading...</h2>
                </div>
            </div>
        );

    return (
        <div className="note-page">

            <div className="note-container">

                {/* HEADER */}

                <div className="note-header">

                    <button
                        className="back-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={18} />
                        {" "}Dashboard
                    </button>

                    <div className="note-title">

                        <h1>{note.title}</h1>

                        <small>

                            Created on{" "}
                            {new Date(note.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                }
                            )}

                        </small>

                    </div>

                </div>

                {/* IMAGE */}

                {note.imagePath && (

                    <div className="note-image">

                        <img
                            src={`http://localhost:5000/${note.imagePath}`}
                            alt="Uploaded Note"
                        />

                    </div>

                )}

                {/* TABS */}

                <div className="tabs">

                    <div
                        className={`tab ${activeTab === "summary" ? "active-tab" : ""
                            }`}
                        onClick={() => setActiveTab("summary")}
                    >
                        <BookOpen size={18} />
                        {" "}Summary
                    </div>

                    <div
                        className={`tab ${activeTab === "full" ? "active-tab" : ""
                            }`}
                        onClick={() => setActiveTab("full")}
                    >
                        <FileText size={18} />
                        {" "}Full Text
                    </div>

                    <div
                        className={`tab ${activeTab === "quiz" ? "active-tab" : ""
                            }`}
                        onClick={() => setActiveTab("quiz")}
                    >
                        <Brain size={18} />
                        {" "}Quiz
                    </div>

                </div>

                {/* SUMMARY */}

                {activeTab === "summary" && (

                    <div className="content-card">

                        <h2>
                            <Sparkles size={22} />
                            {" "}AI Study Summary
                        </h2>

                        <p>{note.summary}</p>

                    </div>

                )}

                {/* FULL TEXT */}

                {activeTab === "full" && (

                    <div className="content-card">

                        <h2>Extracted Text</h2>

                        <div className="full-text">

                            {note.rawText}

                        </div>

                    </div>

                )}

                {/* QUIZ */}

                {activeTab === "quiz" && (

                    <>
                        {quiz.length === 0 ? (
                            <>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "20px"
                                    }}
                                >
                                    <h2>📚 Quiz Set {currentQuizSet}</h2>

                                    <span>
                                        {visibleQuiz.length} Questions
                                    </span>
                                </div>

                                <div className="content-card quiz-empty">

                                    <Brain size={60} />

                                    <h2>No Quiz Generated Yet</h2>

                                    <p>
                                        Generate AI-powered MCQs from your notes.
                                    </p>

                                    <br />

                                    <button
                                        className="generate-btn"
                                        disabled={loadingQuiz}
                                        onClick={handleGenerateQuiz}
                                    >
                                        {loadingQuiz
                                            ? "Generating..."
                                            : "Generate Quiz"}
                                    </button>

                                </div></>

                        ) : (

                            <>
                                {submitted && (

                                    <div className="score-box">

                                        🎉 Your Score: {getScore()} / {visibleQuiz.length}

                                    </div>

                                )}
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "20px"
                                    }}
                                >

                                    <h2>

                                        Quiz Set {currentQuizSet}

                                    </h2>

                                    <span>

                                        Questions {(currentQuizSet - 1) * 5 + 1}
                                        -
                                        {Math.min(currentQuizSet * 5, quiz.length)}

                                    </span>

                                </div>

                                {visibleQuiz.map((q, i) => (

                                    <div
                                        className="question-card"
                                        key={i}
                                    >

                                        <h3>

                                            {i + 1}. {q.question}

                                        </h3>

                                        {q.options.map((opt, j) => {

                                            let className = "option";

                                            if (!submitted) {

                                                if (selectedAnswers[i] === opt)
                                                    className += " selected";

                                            } else {

                                                if (opt === q.answer)
                                                    className += " correct";

                                                else if (
                                                    selectedAnswers[i] === opt
                                                )
                                                    className += " wrong";

                                            }

                                            return (

                                                <div
                                                    key={j}
                                                    className={className}
                                                    onClick={() =>
                                                        handleSelect(i, opt)
                                                    }
                                                >

                                                    {opt}

                                                </div>

                                            );

                                        })}

                                    </div>

                                ))}

                                {!submitted ? (

                                    <button
                                        className="action-btn"
                                        onClick={() => setSubmitted(true)}
                                    >
                                        Submit Quiz
                                    </button>

                                ) : (

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "center",
                                            gap: "15px",
                                            flexWrap: "wrap",
                                            marginTop: "25px"
                                        }}
                                    >

                                        <button
                                            className="action-btn retry-btn"
                                            onClick={() => {

                                                setSubmitted(false);
                                                setSelectedAnswers({});

                                            }}
                                        >
                                            🔄 Retake Quiz
                                        </button>

                                        <button
                                            className="action-btn"
                                            onClick={handlePreviousQuiz}
                                            disabled={currentQuizSet === 1}
                                        >
                                            ⬅ Previous Set
                                        </button>

                                        <button
                                            className="action-btn"
                                            onClick={handleNextQuiz}
                                            disabled={loadingQuiz}
                                        >
                                            {
                                                loadingQuiz
                                                    ? "Generating..."
                                                    : "➡ More Quiz"
                                            }
                                        </button>

                                    </div>

                                )}
                            </>
                        )}
                    </>
                )}

            </div>

        </div>
    );
}