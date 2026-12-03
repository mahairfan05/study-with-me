
import { useState } from 'react';
import './StudyPlanner.css';

function StudyPlanner() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const [showForm, setShowForm] = useState(false);
    const [sessions, setSessions] = useState([]);

    const [subject, setSubject] = useState('');
    const [sessionDate, setSessionDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    // Stores the ID of the session currently being edited
    const [editingSessionId, setEditingSessionId] = useState(null);

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const today = new Date();

    const firstDay = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();

    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    const monthName = currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    const calendarDays = [
        ...Array(firstDay).fill(null),
        ...Array.from(
            { length: daysInMonth },
            (_, index) => index + 1
        ),
    ];

    const goToPreviousMonth = () => {
        setCurrentDate(
            new Date(currentYear, currentMonth - 1, 1)
        );
    };

    const goToNextMonth = () => {
        setCurrentDate(
            new Date(currentYear, currentMonth + 1, 1)
        );
    };

    const goToToday = () => {
        const todayDate = new Date();

        setCurrentDate(todayDate);
        setSelectedDate(todayDate);
    };

    const resetForm = () => {
        setSubject('');
        setSessionDate('');
        setStartTime('');
        setEndTime('');
        setEditingSessionId(null);
        setShowForm(false);
    };

    const openSessionForm = () => {
        const formattedDate = [
            selectedDate.getFullYear(),
            String(selectedDate.getMonth() + 1).padStart(2, '0'),
            String(selectedDate.getDate()).padStart(2, '0'),
        ].join('-');

        setSubject('');
        setSessionDate(formattedDate);
        setStartTime('');
        setEndTime('');
        setEditingSessionId(null);
        setShowForm(true);
    };

    // Open the form with the existing session details
    const editSession = (session) => {
        setSubject(session.subject);
        setSessionDate(session.date);
        setStartTime(session.startTime);
        setEndTime(session.endTime);
        setEditingSessionId(session.id);
        setShowForm(true);
    };

    // Delete an existing session
    const deleteSession = (sessionId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this study session?'
        );

        if (confirmDelete) {
            setSessions((previousSessions) =>
                previousSessions.filter(
                    (session) => session.id !== sessionId
                )
            );
        }
    };

    const saveSession = () => {
        if (!subject.trim() || !sessionDate || !startTime || !endTime) {
            alert('Please fill in all fields.');
            return;
        }

        if (endTime <= startTime) {
            alert('End time must be later than start time.');
            return;
        }

        if (editingSessionId !== null) {
            // Update the existing session
            setSessions((previousSessions) =>
                previousSessions.map((session) =>
                    session.id === editingSessionId
                        ? {
                            ...session,
                            subject: subject.trim(),
                            date: sessionDate,
                            startTime,
                            endTime,
                        }
                        : session
                )
            );
        } else {
            // Add a new session
            const newSession = {
                id: Date.now(),
                subject: subject.trim(),
                date: sessionDate,
                startTime,
                endTime,
            };

            setSessions((previousSessions) => [
                ...previousSessions,
                newSession,
            ]);
        }

        resetForm();
    };

    const formatTime = (time) => {
        return new Date(`2000-01-01T${time}`).toLocaleTimeString(
            'en-US',
            {
                hour: 'numeric',
                minute: '2-digit',
            }
        );
    };

    return (
        <div className="study-planner">

            <div className="planner-welcome">
                <div>
                    <h2>Your Study Schedule</h2>
                    <p>
                        Plan your sessions, manage your time,
                        and stay on track for the week.
                    </p>
                </div>

                <button
                    className="add-session-btn"
                    onClick={openSessionForm}
                >
                    + Add Study Session
                </button>
            </div>

            <div className="planner-overview">

                <div className="planner-card">
                    <span>Total Sessions</span>
                    <h3>{sessions.length}</h3>
                    <p>Scheduled sessions</p>
                </div>

                <div className="planner-card">
                    <span>Study Hours</span>
                    <h3>
                        {(
                            sessions.reduce((total, session) => {
                                const start = session.startTime.split(':').map(Number);
                                const end = session.endTime.split(':').map(Number);

                                const startMinutes = start[0] * 60 + start[1];
                                const endMinutes = end[0] * 60 + end[1];

                                return total + (endMinutes - startMinutes);
                            }, 0) / 60
                        ).toFixed(1)}h
                    </h3>
                    <p>Planned study time</p>
                </div>

                <div className="planner-card">
                    <span>Upcoming Deadlines</span>
                    <h3>4</h3>
                    <p>Assignments and exams</p>
                </div>

            </div>

            {showForm && (
                <div className="session-form">

                    <h3>
                        {editingSessionId !== null
                            ? 'Edit Study Session'
                            : 'Add Study Session'}
                    </h3>

                    <div className="session-form-grid">

                        <div className="session-form-group">
                            <label>Subject Name</label>

                            <input
                                type="text"
                                placeholder="e.g. Artificial Intelligence"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            />
                        </div>

                        <div className="session-form-group">
                            <label>Study Date</label>

                            <input
                                type="date"
                                value={sessionDate}
                                onChange={(e) => setSessionDate(e.target.value)}
                            />
                        </div>

                        <div className="session-form-group">
                            <label>Start Time</label>

                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                            />
                        </div>

                        <div className="session-form-group">
                            <label>End Time</label>

                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                            />
                        </div>

                    </div>

                    <div className="session-form-actions">

                        <button
                            className="cancel-session-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>

                        <button
                            className="save-session-btn"
                            onClick={saveSession}
                        >
                            {editingSessionId !== null
                                ? 'Update Session'
                                : 'Save Session'}
                        </button>

                    </div>

                </div>
            )}

            <div className="calendar-section">

                <div className="calendar-header">
                    <div>
                        <h3>Study Calendar</h3>
                        <p>{monthName}</p>
                    </div>

                    <div className="calendar-controls">

                        <button onClick={goToToday}>
                            Today
                        </button>

                        <button onClick={goToPreviousMonth}>
                            ‹
                        </button>

                        <button onClick={goToNextMonth}>
                            ›
                        </button>

                    </div>
                </div>

                <div className="calendar-grid">

                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                        (day) => (
                            <div
                                className="calendar-weekday"
                                key={day}
                            >
                                {day}
                            </div>
                        )
                    )}

                    {calendarDays.map((day, index) => {

                        const isToday =
                            day === today.getDate() &&
                            currentMonth === today.getMonth() &&
                            currentYear === today.getFullYear();

                        const isSelected =
                            day !== null &&
                            selectedDate.getDate() === day &&
                            selectedDate.getMonth() === currentMonth &&
                            selectedDate.getFullYear() === currentYear;

                        const daySessions = sessions.filter((session) => {
                            const [year, month, date] = session.date
                                .split('-')
                                .map(Number);

                            return (
                                date === day &&
                                month - 1 === currentMonth &&
                                year === currentYear
                            );
                        });

                        return (
                            <div
                                className={`calendar-day ${isToday ? 'today' : ''
                                    } ${isSelected ? 'selected' : ''}`}
                                key={index}
                                onClick={() => {
                                    if (day !== null) {
                                        setSelectedDate(
                                            new Date(
                                                currentYear,
                                                currentMonth,
                                                day
                                            )
                                        );
                                    }
                                }}
                            >

                                {day}

                                {daySessions.map((session) => (
                                    <div
                                        className="calendar-session"
                                        key={session.id}
                                    >
                                        <strong>
                                            {session.subject}
                                        </strong>

                                        <span>
                                            {formatTime(session.startTime)} - {formatTime(session.endTime)}
                                        </span>

                                        <div className="session-actions">
                                            <button
                                                className="edit-session-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    editSession(session);
                                                }}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-session-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteSession(session.id);
                                                }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        );
                    })}

                </div>

            </div>

        </div>
    );
}

export default StudyPlanner;
