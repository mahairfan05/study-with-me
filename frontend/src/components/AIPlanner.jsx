
import { useState } from "react";
import "./AIPlanner.css";

function AIPlanner() {
    const [subjects, setSubjects] = useState("");
    const [hours, setHours] = useState("");
    const [deadline, setDeadline] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");

    const [plan, setPlan] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const today = new Date();

    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    // Update a study session
    const handlePlanChange = (dayIndex, sessionIndex, field, value) => {
        setPlan((prevPlan) => ({
            ...prevPlan,
            days: prevPlan.days.map((day, dIndex) => {
                if (dIndex !== dayIndex) return day;

                return {
                    ...day,
                    sessions: day.sessions.map((session, sIndex) => {
                        if (sIndex !== sessionIndex) return session;

                        return {
                            ...session,
                            [field]: value
                        };
                    })
                };
            })
        }));
    };

    // Update daily information
    const handleDayChange = (dayIndex, field, value) => {
        setPlan((prevPlan) => ({
            ...prevPlan,
            days: prevPlan.days.map((day, index) =>
                index === dayIndex
                    ? { ...day, [field]: value }
                    : day
            )
        }));
    };

    // Update plan title and overview
    const handlePlanDetailsChange = (field, value) => {
        setPlan((prevPlan) => ({
            ...prevPlan,
            [field]: value
        }));
    };

    // Add a new study session
    const handleAddSession = (dayIndex) => {
        setPlan((prevPlan) => ({
            ...prevPlan,
            days: prevPlan.days.map((day, index) =>
                index === dayIndex
                    ? {
                        ...day,
                        sessions: [
                            ...(day.sessions || []),
                            {
                                subject: "",
                                durationMinutes: 30,
                                topic: "",
                                activity: ""
                            }
                        ]
                    }
                    : day
            )
        }));
    };

    // Remove a study session
    const handleRemoveSession = (dayIndex, sessionIndex) => {
        setPlan((prevPlan) => ({
            ...prevPlan,
            days: prevPlan.days.map((day, index) =>
                index === dayIndex
                    ? {
                        ...day,
                        sessions: day.sessions.filter(
                            (_, sIndex) => sIndex !== sessionIndex
                        )
                    }
                    : day
            )
        }));
    };

    // Generate study plan
    const handleGeneratePlan = async (e) => {
        e.preventDefault();

        setError("");
        setPlan(null);
        setIsEditing(false);

        if (!subjects.trim() || !hours || !deadline) {
            setError("Please fill in all the fields.");
            return;
        }

        if (Number(hours) < 1 || Number(hours) > 16) {
            setError("Study hours must be between 1 and 16.");
            return;
        }

        if (deadline < minimumDate) {
            setError("Please select today or a future deadline.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/ai-planner",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        subjects,
                        hours,
                        deadline,
                        difficulty
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Unable to generate your study plan."
                );
            }

            if (
                !data.plan ||
                !data.plan.planTitle ||
                !Array.isArray(data.plan.days)
            ) {
                throw new Error(
                    "The server returned an invalid study plan. Please try again."
                );
            }

            setPlan(data.plan);

        } catch (err) {
            console.error("Frontend AI Planner error:", err);

            setError(
                err.message ||
                "Something went wrong. Please check your backend connection."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-planner">

            <div className="ai-planner-header">
                <div>
                    <h2>AI Study Planner</h2>
                    <p>
                        Let AI create a personalized study schedule
                        based on your goals.
                    </p>
                </div>
            </div>

            <div className="ai-planner-card">

                <h3>Create Your Study Plan</h3>

                <p className="ai-card-description">
                    Enter your study requirements below.
                </p>

                <form onSubmit={handleGeneratePlan}>

                    <div className="ai-form-grid">

                        <div className="ai-form-group">
                            <label htmlFor="subjects">Subjects</label>

                            <textarea
                                id="subjects"
                                placeholder="e.g. Artificial Intelligence, Operating Systems, Mathematics"
                                value={subjects}
                                onChange={(e) => setSubjects(e.target.value)}
                                required
                            />
                        </div>

                        <div className="ai-form-group">
                            <label htmlFor="hours">
                                Available Study Hours Per Day
                            </label>

                            <input
                                id="hours"
                                type="number"
                                min="1"
                                max="16"
                                placeholder="e.g. 4"
                                value={hours}
                                onChange={(e) => setHours(e.target.value)}
                                required
                            />
                        </div>

                        <div className="ai-form-group">
                            <label htmlFor="deadline">Study Deadline</label>

                            <input
                                id="deadline"
                                type="date"
                                min={minimumDate}
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                required
                            />
                        </div>

                        <div className="ai-form-group">
                            <label htmlFor="difficulty">Difficulty Level</label>

                            <select
                                id="difficulty"
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="generate-plan-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Generating Your Plan..."
                            : "Generate My Study Plan"}
                    </button>

                </form>

                {error && (
                    <div className="ai-error">
                        {error}
                    </div>
                )}

                {loading && (
                    <div className="ai-loading">
                        <div className="ai-spinner"></div>
                        <p>
                            AI is preparing your personalized study plan...
                        </p>
                    </div>
                )}

            </div>

            {plan && (
                <div className="generated-plan">

                    {/* Plan Header */}
                    <div className="generated-plan-header">

                        <div className="plan-header-content">

                            {isEditing ? (
                                <>
                                    <input
                                        type="text"
                                        value={plan.planTitle}
                                        onChange={(e) =>
                                            handlePlanDetailsChange(
                                                "planTitle",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Plan title"
                                    />

                                    <textarea
                                        value={plan.overview}
                                        onChange={(e) =>
                                            handlePlanDetailsChange(
                                                "overview",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Plan overview"
                                    />
                                </>
                            ) : (
                                <>
                                    <h3>{plan.planTitle}</h3>
                                    <p>{plan.overview}</p>
                                </>
                            )}

                        </div>

                        <button
                            type="button"
                            className="edit-plan-btn"
                            onClick={() => setIsEditing(!isEditing)}
                        >
                            {isEditing
                                ? "Finish Editing"
                                : "Edit Study Plan"}
                        </button>

                    </div>

                    {/* Daily Plans */}
                    {plan.days.length === 0 ? (
                        <p className="ai-error">
                            No study days were returned. Please try again.
                        </p>
                    ) : (
                        <div className="daily-plan-grid">

                            {plan.days.map((day, index) => (
                                <div
                                    className="daily-plan-card"
                                    key={`${day.date}-${index}`}
                                >

                                    {/* Day Heading */}
                                    <div className="daily-plan-heading">

                                        <div>

                                            {isEditing ? (
                                                <>
                                                    <input
                                                        type="text"
                                                        value={day.day}
                                                        onChange={(e) =>
                                                            handleDayChange(
                                                                index,
                                                                "day",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Day name"
                                                    />

                                                    <input
                                                        type="text"
                                                        value={day.date}
                                                        onChange={(e) =>
                                                            handleDayChange(
                                                                index,
                                                                "date",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Date"
                                                    />
                                                </>
                                            ) : (
                                                <>
                                                    <h4>{day.day}</h4>
                                                    <span>{day.date}</span>
                                                </>
                                            )}

                                        </div>

                                        <span className="session-count">
                                            {day.sessions?.length || 0} Sessions
                                        </span>

                                    </div>

                                    {/* Daily Focus */}
                                    {isEditing ? (
                                        <textarea
                                            value={day.focus}
                                            onChange={(e) =>
                                                handleDayChange(
                                                    index,
                                                    "focus",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Daily focus"
                                        />
                                    ) : (
                                        <p className="daily-focus">
                                            {day.focus}
                                        </p>
                                    )}

                                    {/* Study Sessions */}
                                    <div className="study-sessions">

                                        {(day.sessions || []).map(
                                            (session, sessionIndex) => (
                                                <div
                                                    className="study-session"
                                                    key={sessionIndex}
                                                >

                                                    <div className="session-top">

                                                        {isEditing ? (
                                                            <input
                                                                type="text"
                                                                value={session.subject}
                                                                onChange={(e) =>
                                                                    handlePlanChange(
                                                                        index,
                                                                        sessionIndex,
                                                                        "subject",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Subject"
                                                            />
                                                        ) : (
                                                            <h5>{session.subject}</h5>
                                                        )}

                                                        {isEditing ? (
                                                            <input
                                                                type="number"
                                                                min="1"
                                                                value={session.durationMinutes}
                                                                onChange={(e) =>
                                                                    handlePlanChange(
                                                                        index,
                                                                        sessionIndex,
                                                                        "durationMinutes",
                                                                        Number(e.target.value)
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            <span>
                                                                {session.durationMinutes} min
                                                            </span>
                                                        )}

                                                    </div>

                                                    {isEditing ? (
                                                        <>
                                                            <input
                                                                type="text"
                                                                value={session.topic}
                                                                onChange={(e) =>
                                                                    handlePlanChange(
                                                                        index,
                                                                        sessionIndex,
                                                                        "topic",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Topic"
                                                            />

                                                            <textarea
                                                                value={session.activity}
                                                                onChange={(e) =>
                                                                    handlePlanChange(
                                                                        index,
                                                                        sessionIndex,
                                                                        "activity",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Study activity"
                                                            />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p>{session.topic}</p>
                                                            <small>
                                                                {session.activity}
                                                            </small>
                                                        </>
                                                    )}

                                                    {/* Remove Session */}
                                                    {isEditing && (
                                                        <button
                                                            type="button"
                                                            className="remove-session-btn"
                                                            onClick={() =>
                                                                handleRemoveSession(
                                                                    index,
                                                                    sessionIndex
                                                                )
                                                            }
                                                        >
                                                            Remove Session
                                                        </button>
                                                    )}

                                                </div>
                                            )
                                        )}

                                    </div>

                                    {/* Add Session */}
                                    {isEditing && (
                                        <button
                                            type="button"
                                            className="add-session-btn"
                                            onClick={() =>
                                                handleAddSession(index)
                                            }
                                        >
                                            + Add Study Session
                                        </button>
                                    )}

                                </div>
                            ))}

                        </div>
                    )}

                </div>
            )}

        </div>
    );
}

export default AIPlanner;
