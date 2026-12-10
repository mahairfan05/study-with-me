
import { useState, useEffect } from 'react';
import './StudyPlanner.css';
import { supabase } from '../lib/supabaseClient';

function StudyPlanner() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const [showForm, setShowForm] = useState(false);
    const [sessions, setSessions] = useState([]);

    const [subject, setSubject] = useState('');
    const [sessionDate, setSessionDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    const [editingSessionId, setEditingSessionId] = useState(null);
    const [loadingSessions, setLoadingSessions] = useState(true);

    useEffect(() => {
        const fetchSessions = async () => {
            const { data, error } = await supabase
                .from('study_sessions')
                .select('*')
                .order('session_date')
                .order('start_time');

            if (error) {
                console.error('Error loading sessions:', error.message);
                setLoadingSessions(false);
                return;
            }

            const formattedSessions = data.map((session) => ({
                id: session.id,
                subject: session.subject,
                date: session.session_date,
                startTime: session.start_time.slice(0, 5),
                endTime: session.end_time.slice(0, 5),
            }));

            setSessions(formattedSessions);
            setLoadingSessions(false);
        };

        fetchSessions();
    }, []);

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const upcomingDeadlines = sessions.filter(
        (session) => session.date >= todayString
    ).length;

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

    const editSession = (session) => {
        setSubject(session.subject);
        setSessionDate(session.date);
        setStartTime(session.startTime);
        setEndTime(session.endTime);
        setEditingSessionId(session.id);
        setShowForm(true);
    };

    const deleteSession = async (sessionId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this study session?'
        );

        if (!confirmDelete) return;

        const { error } = await supabase
            .from('study_sessions')
            .delete()
            .eq('id', sessionId);

        if (error) {
            console.error('Error deleting session:', error.message);
            alert('Could not delete session: ' + error.message);
            return;
        }

        setSessions((previousSessions) =>
            previousSessions.filter(
                (session) => session.id !== sessionId
            )
        );
    };

    const saveSession = async () => {
        if (!subject.trim() || !sessionDate || !startTime || !endTime) {
            alert('Please fill in all fields.');
            return;
        }

        if (endTime <= startTime) {
            alert('End time must be later than start time.');
            return;
        }

        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            alert('Please log in again.');
            return;
        }

        let error;

        if (editingSessionId !== null) {
            const result = await supabase
                .from('study_sessions')
                .update({
                    subject: subject.trim(),
                    session_date: sessionDate,
                    start_time: startTime,
                    end_time: endTime,
                })
                .eq('id', editingSessionId);

            error = result.error;

        } else {
            const result = await supabase
                .from('study_sessions')
                .insert({
                    user_id: user.id,
                    subject: subject.trim(),
                    session_date: sessionDate,
                    start_time: startTime,
                    end_time: endTime,
                })
                .select()
                .single();

            error = result.error;
        }

        if (error) {
            console.error('Error saving session:', error.message);
            alert('Could not save session: ' + error.message);
            return;
        }

        const { data, error: fetchError } = await supabase
            .from('study_sessions')
            .select('*')
            .order('session_date')
            .order('start_time');

        if (fetchError) {
            alert('Session saved, but refreshing the calendar failed.');
            console.error(fetchError.message);
            return;
        }

        setSessions(data.map((session) => ({
            id: session.id,
            subject: session.subject,
            date: session.session_date,
            startTime: session.start_time.slice(0, 5),
            endTime: session.end_time.slice(0, 5),
        })));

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
                    <h3>
                        {loadingSessions ? '...' : upcomingDeadlines}
                    </h3>
                    <p>Upcoming scheduled sessions</p>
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
