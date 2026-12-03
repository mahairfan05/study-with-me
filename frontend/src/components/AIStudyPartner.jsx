
import React, { useState, useEffect } from 'react';
import './AIStudyPartner.css';

function AIStudyPartner() {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    // File Upload
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Student Profile
    const [studentProfile, setStudentProfile] = useState(() => {
        const savedProfile = localStorage.getItem('studentProfile');

        return savedProfile
            ? JSON.parse(savedProfile)
            : {
                name: '',
                subjects: '',
                academicLevel: '',
                learningStyle: '',
                difficultTopics: ''
            };
    });

    const [showProfile, setShowProfile] = useState(false);

    useEffect(() => {
        localStorage.setItem(
            'studentProfile',
            JSON.stringify(studentProfile)
        );
    }, [studentProfile]);

    // SEND MESSAGE OR UPLOAD FILE
    const handleSend = async () => {
        if (loading || uploading) return;

        // FILE UPLOAD
        if (selectedFile) {
            setUploading(true);

            const formData = new FormData();
            formData.append('file', selectedFile);

            try {
                const response = await fetch(
                    'http://localhost:5000/api/ai-study-partner/summarize',
                    {
                        method: 'POST',
                        body: formData
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || 'Unable to process file.'
                    );
                }

                setMessages((prev) => [
                    ...prev,
                    {
                        text: `📚 Summary of ${selectedFile.name}\n\n${data.response}`,
                        sender: 'assistant'
                    }
                ]);

                setSelectedFile(null);

            } catch (error) {
                setMessages((prev) => [
                    ...prev,
                    {
                        text: error.message,
                        sender: 'assistant'
                    }
                ]);
            } finally {
                setUploading(false);
            }

            return;
        }

        // NORMAL CHAT MESSAGE
        if (!message.trim()) return;

        const userMessage = message.trim();

        setMessages((prev) => [
            ...prev,
            {
                text: userMessage,
                sender: 'user'
            }
        ]);

        setMessage('');
        setLoading(true);

        try {
            // Prepare Gemini conversation history
            const history = [];

            messages.forEach((msg) => {
                const role =
                    msg.sender === 'user' ? 'user' : 'model';

                // Gemini history must start with user
                if (history.length === 0 && role !== 'user') {
                    return;
                }

                // Gemini expects alternating user/model messages
                if (
                    history.length > 0 &&
                    history[history.length - 1].role === role
                ) {
                    return;
                }

                history.push({
                    role,
                    parts: [{ text: msg.text }]
                });
            });

            const response = await fetch(
                'http://localhost:5000/api/ai-study-partner',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        message: userMessage,
                        history,
                        studentProfile
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Something went wrong.'
                );
            }

            setMessages((prev) => [
                ...prev,
                {
                    text: data.response,
                    sender: 'assistant'
                }
            ]);

        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    text: error.message || 'Unable to connect to AI.',
                    sender: 'assistant'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-study-partner">

            {/* HEADER */}
            <div className="ai-partner-header">
                <div>
                    <h2>AI Study Partner ✨</h2>
                    <p>
                        Your personal AI companion for learning and studying.
                    </p>
                </div>

                <button
                    className="student-profile-btn"
                    onClick={() => setShowProfile(!showProfile)}
                >
                    {showProfile
                        ? 'Close Profile'
                        : 'My Learning Profile'}
                </button>
            </div>

            {/* STUDENT PROFILE */}
            {showProfile && (
                <div className="student-profile-form">

                    <h3>My Learning Profile</h3>
                    <p>
                        Tell me a little about your learning preferences.
                    </p>

                    <input
                        type="text"
                        placeholder="Your name"
                        value={studentProfile.name}
                        onChange={(e) =>
                            setStudentProfile({
                                ...studentProfile,
                                name: e.target.value
                            })
                        }
                    />

                    <input
                        type="text"
                        placeholder="Subjects you're studying"
                        value={studentProfile.subjects}
                        onChange={(e) =>
                            setStudentProfile({
                                ...studentProfile,
                                subjects: e.target.value
                            })
                        }
                    />

                    <select
                        value={studentProfile.academicLevel}
                        onChange={(e) =>
                            setStudentProfile({
                                ...studentProfile,
                                academicLevel: e.target.value
                            })
                        }
                    >
                        <option value="">Select academic level</option>
                        <option value="School">School</option>
                        <option value="College">College</option>
                        <option value="University">University</option>
                        <option value="Graduate">Graduate</option>
                    </select>

                    <select
                        value={studentProfile.learningStyle}
                        onChange={(e) =>
                            setStudentProfile({
                                ...studentProfile,
                                learningStyle: e.target.value
                            })
                        }
                    >
                        <option value="">Preferred learning style</option>
                        <option value="Simple explanations">
                            Simple explanations
                        </option>
                        <option value="Step-by-step examples">
                            Step-by-step examples
                        </option>
                        <option value="Visual explanations">
                            Visual explanations
                        </option>
                        <option value="Practice questions">
                            Practice questions
                        </option>
                    </select>

                    <textarea
                        placeholder="Topics you find difficult"
                        value={studentProfile.difficultTopics}
                        onChange={(e) =>
                            setStudentProfile({
                                ...studentProfile,
                                difficultTopics: e.target.value
                            })
                        }
                    />

                </div>
            )}

            {/* CHAT */}
            <div className="ai-chat-container">

                {messages.length === 0 && (
                    <div className="ai-chat-welcome">
                        <h3>Hey there! 👋</h3>
                        <p>
                            I'm your AI Study Partner. Ask me anything,
                            understand difficult concepts, or prepare for exams!
                        </p>
                    </div>
                )}

                <div className="ai-chat-messages">

                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`chat-message ${msg.sender}`}
                        >
                            {msg.text}
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-message assistant">
                            Thinking... ✨
                        </div>
                    )}

                    {uploading && (
                        <div className="chat-message assistant">
                            Analyzing your study material... ✨
                        </div>
                    )}

                </div>

                {/* CHAT INPUT AREA */}
                <div className="ai-chat-input-area">

                    {/* FILE SELECTOR */}
                    <input
                        type="file"
                        accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                        onChange={(e) =>
                            setSelectedFile(e.target.files[0] || null)
                        }
                        disabled={loading || uploading}
                    />

                    {/* SELECTED FILE */}
                    {selectedFile && (
                        <div className="selected-file">
                            <span>📎 {selectedFile.name}</span>

                            <button
                                onClick={() => setSelectedFile(null)}
                                disabled={uploading}
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    {/* MESSAGE INPUT */}
                    <input
                        type="text"
                        placeholder="Ask me anything about your studies..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleSend();
                            }
                        }}
                        disabled={loading || uploading}
                    />

                    {/* ORIGINAL SEND BUTTON */}
                    <button
                        onClick={handleSend}
                        disabled={loading || uploading}
                    >
                        {uploading
                            ? 'Analyzing...'
                            : loading
                                ? 'Thinking...'
                                : 'Send ✨'}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default AIStudyPartner;
