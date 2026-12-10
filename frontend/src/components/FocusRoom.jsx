
import { useEffect, useState } from 'react';
import './FocusRoom.css';
import { supabase } from '../lib/supabaseClient';

function FocusRoom() {
    const [minutes, setMinutes] = useState(25);
    const [customMinutes, setCustomMinutes] = useState('25');
    const [secondsLeft, setSecondsLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [completedSessions, setCompletedSessions] = useState(0);

    useEffect(() => {
        if (!isRunning) return;

        if (secondsLeft === 0) {
            setIsRunning(false);
            setCompletedSessions(previous => previous + 1);

            const saveCompletedSession = async () => {
                const { data: { user }, error: userError } =
                    await supabase.auth.getUser();

                if (userError || !user) {
                    console.error('User not found:', userError);
                    return;
                }

                const { error } = await supabase
                    .from('focus_sessions')
                    .insert({
                        user_id: user.id,
                        duration_minutes: minutes
                    });

                if (error) {
                    console.error('Error saving focus session:', error);
                }
            };

            saveCompletedSession();
            return;
        }

        const timer = setTimeout(() => {
            setSecondsLeft(previous => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [isRunning, secondsLeft]);

    useEffect(() => {
        const loadTodaySessions = async () => {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) return;

            const today = new Date().toLocaleDateString('en-CA');

            const { data, error } = await supabase
                .from('focus_sessions')
                .select('id')
                .eq('user_id', user.id)
                .gte('completed_at', `${today}T00:00:00`)
                .lt('completed_at', `${today}T23:59:59.999`);

            if (error) {
                console.error('Error loading focus sessions:', error);
                return;
            }

            setCompletedSessions(data.length);
        };

        loadTodaySessions();
    }, []);
    const selectDuration = (value) => {
        setIsRunning(false);
        setMinutes(value);
        setCustomMinutes(String(value));
        setSecondsLeft(value * 60);
    };

    const handleCustomDuration = (value) => {
        setCustomMinutes(value);

        const parsed = Number(value);

        if (
            value !== '' &&
            Number.isInteger(parsed) &&
            parsed >= 1 &&
            parsed <= 180
        ) {
            selectDuration(parsed);
        }
    };

    const resetTimer = () => {
        setIsRunning(false);
        setSecondsLeft(minutes * 60);
    };

    const formatTime = () => {
        const mins = Math.floor(secondsLeft / 60);
        const secs = secondsLeft % 60;

        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const progress = ((minutes * 60 - secondsLeft) / (minutes * 60)) * 100;

    return (
        <div className="focus-room">

            <div className="focus-room-header">
                <h2>Focus Room</h2>
                <p>Your personal space to concentrate and get things done.</p>
            </div>

            <div className="focus-room-content">

                <div className="timer-card">

                    <h3>Focus Timer</h3>
                    <p className="timer-description">
                        Choose your study duration and begin!
                    </p>

                    <div
                        className="timer-circle"
                        style={{
                            background: `conic-gradient(#8b5cf6 ${progress}%, #ede9fe ${progress}%)`
                        }}
                    >
                        <div className="timer-inner">

                            <span className="timer-mode-label">
                                FOCUS TIME
                            </span>

                            <h1>{formatTime()}</h1>

                            <p>
                                {isRunning ? 'Stay focused!' : 'Ready when you are'}
                            </p>

                            <div className="duration-presets">
                                {[15, 25, 30, 45, 60].map(value => (
                                    <button
                                        key={value}
                                        className={minutes === value ? 'active' : ''}
                                        disabled={isRunning}
                                        onClick={() => selectDuration(value)}
                                    >
                                        {value}
                                    </button>
                                ))}
                            </div>

                            <input
                                className="circle-custom-input"
                                type="number"
                                min="1"
                                max="180"
                                placeholder="Custom minutes"
                                value={customMinutes}
                                disabled={isRunning}
                                onChange={e => handleCustomDuration(e.target.value)}
                            />

                        </div>
                    </div>

                    <div className="timer-controls">

                        <button
                            className="timer-start-btn"
                            onClick={() => setIsRunning(!isRunning)}
                            disabled={secondsLeft === 0}
                        >
                            {isRunning ? 'Pause' : 'Start'}
                        </button>

                        <button
                            className="timer-reset-btn"
                            onClick={resetTimer}
                        >
                            Reset
                        </button>

                    </div>

                </div>

                <div className="focus-stats">
                    <div className="focus-stat-card">
                        <span>Completed Focus Sessions</span>
                        <h3>{completedSessions}</h3>
                        <p>Keep building consistency!</p>
                    </div>

                    <div className="focus-stat-card">
                        <span>Selected Duration</span>
                        <h3>{minutes} min</h3>
                        <p>Your current focus goal</p>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default FocusRoom;
