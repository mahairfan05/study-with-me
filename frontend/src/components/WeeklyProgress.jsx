
import { useEffect, useState } from 'react';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

import { supabase } from '../lib/supabaseClient';
import './WeeklyProgress.css';

function WeeklyProgress() {
    const [weeklyData, setWeeklyData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadWeeklyProgress = async () => {
            const { data: { user }, error: userError } =
                await supabase.auth.getUser();

            if (userError || !user) {
                setLoading(false);
                return;
            }

            const today = new Date();
            const startDate = new Date(today);
            startDate.setDate(today.getDate() - 6);

            const formatDate = (date) => {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');

                return `${year}-${month}-${day}`;
            };

            const start = formatDate(startDate);
            const end = formatDate(today);

            const { data, error } = await supabase
                .from('focus_sessions')
                .select('duration_minutes, completed_at')
                .eq('user_id', user.id)
                .gte('completed_at', `${start}T00:00:00`)
                .lte('completed_at', `${end}T23:59:59.999`);

            if (error) {
                console.error('Weekly progress error:', error);
                setLoading(false);
                return;
            }

            const days = [];

            for (let i = 0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + i);

                const dateString = formatDate(date);

                const dailySessions = data.filter(session =>
                    formatDate(new Date(session.completed_at)) === dateString
                );

                const actualHours = dailySessions.reduce(
                    (total, session) =>
                        total + session.duration_minutes / 60,
                    0
                );

                days.push({
                    date: dateString,
                    day: date.toLocaleDateString('en-US', {
                        weekday: 'short',
                    }),
                    actual: Number(actualHours.toFixed(2)),
                    sessions: dailySessions.length,
                });
            }

            setWeeklyData(days);
            setLoading(false);
        };

        loadWeeklyProgress();
    }, []);

    const totalHours = weeklyData.reduce(
        (total, day) => total + day.actual,
        0
    );

    const averageHours = (totalHours / 7).toFixed(1);

    const mostProductiveDay = weeklyData.reduce(
        (best, current) =>
            current.actual > best.actual ? current : best,
        { day: '—', actual: 0 }
    );

    if (loading) {
        return (
            <div className="weekly-progress">
                Loading weekly progress...
            </div>
        );
    }

    return (
        <div className="weekly-progress">

            <div className="weekly-header">
                <div>
                    <h3>Weekly Progress</h3>
                    <p>Your actual study activity this week</p>
                </div>

                <span className="weekly-label">
                    Last 7 days
                </span>
            </div>

            <div className="weekly-stats">

                <div className="weekly-stat">
                    <h2>{totalHours.toFixed(1)}h</h2>
                    <p>Total Study Hours</p>
                </div>

                <div className="weekly-stat">
                    <h2>{averageHours}h</h2>
                    <p>Daily Average</p>
                </div>

                <div className="weekly-stat">
                    <h2>{mostProductiveDay.day}</h2>
                    <p>Most Productive Day</p>
                </div>

            </div>

            <div className="weekly-chart">

                <ResponsiveContainer width="100%" height={250}>
                    <BarChart
                        data={weeklyData}
                        margin={{
                            top: 10,
                            right: 10,
                            left: -15,
                            bottom: 5,
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="var(--border)"
                        />

                        <XAxis
                            dataKey="day"
                            tick={{
                                fill: 'var(--muted)',
                                fontSize: 12,
                            }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            tick={{
                                fill: 'var(--muted)',
                                fontSize: 12,
                            }}
                            axisLine={false}
                            tickLine={false}
                            unit="h"
                        />

                        <Tooltip
                            cursor={{
                                fill: 'var(--border)',
                                opacity: 0.3,
                            }}
                            contentStyle={{
                                backgroundColor: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                color: 'var(--text)',
                            }}
                            formatter={(value) => [
                                `${value} hours`,
                                'Actual Study Time',
                            ]}
                        />

                        <Bar
                            dataKey="actual"
                            name="Actual Hours"
                            fill="#2563EB"
                            radius={[6, 6, 0, 0]}
                            barSize={32}
                        />

                    </BarChart>
                </ResponsiveContainer>

                <div className="weekly-session-counts">
                    {weeklyData.map(day => (
                        <div
                            key={day.date}
                            className="weekly-session-day"
                        >
                            <span>{day.day}</span>
                            <strong>
                                {day.sessions} sessions
                            </strong>
                        </div>
                    ))}
                </div>

            </div>

        </div>
    );
}

export default WeeklyProgress;
