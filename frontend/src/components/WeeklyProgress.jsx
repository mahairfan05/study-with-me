
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

import './WeeklyProgress.css';

const weeklyData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3 },
    { day: 'Wed', hours: 1.5 },
    { day: 'Thu', hours: 4 },
    { day: 'Fri', hours: 3.5 },
    { day: 'Sat', hours: 5 },
    { day: 'Sun', hours: 2 },
];

function WeeklyProgress() {

    const totalHours = weeklyData.reduce(
        (total, day) => total + day.hours,
        0
    );

    const averageHours = (
        totalHours / weeklyData.length
    ).toFixed(1);

    const mostProductiveDay = weeklyData.reduce(
        (bestDay, currentDay) =>
            currentDay.hours > bestDay.hours
                ? currentDay
                : bestDay
    );

    return (
        <div className="weekly-progress">

            <div className="weekly-header">
                <div>
                    <h3>Weekly Progress</h3>
                    <p>Your study activity this week</p>
                </div>

                <span className="weekly-label">
                    Last 7 days
                </span>
            </div>

            <div className="weekly-stats">

                <div className="weekly-stat">
                    <h2>{totalHours}h</h2>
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
                            tick={{ fill: 'var(--muted)', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            tick={{ fill: 'var(--muted)', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                            unit="h"
                        />

                        <Tooltip
                            cursor={{ fill: 'var(--border)', opacity: 0.3 }}
                            contentStyle={{
                                backgroundColor: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                color: 'var(--text)',
                            }}
                            formatter={(value) => [`${value} hours`, 'Study Time']}
                        />

                        <Bar
                            dataKey="hours"
                            fill="#2563EB"
                            radius={[6, 6, 0, 0]}
                            barSize={32}
                        />

                    </BarChart>
                </ResponsiveContainer>

            </div>

        </div>
    );
}

export default WeeklyProgress;
