
import { useState } from 'react';
import './DailyTasks.css';

const initialTasks = [
    { id: 1, title: 'Complete AI assignment', completed: false },
    { id: 2, title: 'Revise Operating Systems', completed: true },
    { id: 3, title: 'Practice React components', completed: false },
];

function DailyTasks() {
    const [tasks, setTasks] = useState(initialTasks);
    const [newTask, setNewTask] = useState('');

    // Add a new task
    const addTask = (e) => {
        e.preventDefault();

        if (newTask.trim() === '') return;

        const task = {
            id: Date.now(),
            title: newTask,
            completed: false,
        };

        setTasks([...tasks, task]);
        setNewTask('');
    };

    // Mark a task as completed or incomplete
    const toggleTask = (id) => {
        setTasks(
            tasks.map((task) =>
                task.id === id
                    ? { ...task, completed: !task.completed }
                    : task
            )
        );
    };

    // Delete a task
    const deleteTask = (id) => {
        setTasks(tasks.filter((task) => task.id !== id));
    };

    // Calculate progress
    const completedTasks = tasks.filter(
        (task) => task.completed
    ).length;

    const totalTasks = tasks.length;

    const progress =
        totalTasks === 0
            ? 0
            : (completedTasks / totalTasks) * 100;

    return (
        <div className="daily-tasks">

            <div className="tasks-header">
                <div>
                    <h3>Today's Tasks</h3>
                    <p>Stay organized and keep moving forward.</p>
                </div>

                <span className="task-count">
                    {completedTasks}/{totalTasks} Completed
                </span>
            </div>

            <div className="task-progress">
                <div
                    className="task-progress-fill"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>

            <form className="add-task-form" onSubmit={addTask}>
                <input
                    type="text"
                    placeholder="Add a new task..."
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                />

                <button type="submit">+ Add Task</button>
            </form>

            <div className="task-list">
                {tasks.length === 0 ? (
                    <p className="empty-tasks">
                        No tasks yet. Add your first task!
                    </p>
                ) : (
                    tasks.map((task) => (
                        <div className="task-item" key={task.id}>

                            <label className="task-label">
                                <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => toggleTask(task.id)}
                                />

                                <span
                                    className={
                                        task.completed ? 'completed' : ''
                                    }
                                >
                                    {task.title}
                                </span>
                            </label>

                            <button
                                className="delete-task"
                                onClick={() => deleteTask(task.id)}
                                type="button"
                                aria-label={`Delete ${task.title}`}
                            >
                                ×
                            </button>

                        </div>
                    ))
                )}
            </div>

        </div>
    );
}

export default DailyTasks;
