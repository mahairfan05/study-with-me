
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import './DailyTasks.css';

function DailyTasks() {
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState('');
    const [loading, setLoading] = useState(true);

    // Get today's date in local time
    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Load today's tasks from Supabase
    useEffect(() => {
        const fetchTasks = async () => {
            const { data: { user }, error: userError } =
                await supabase.auth.getUser();

            if (userError || !user) {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('daily_tasks')
                .select('*')
                .eq('user_id', user.id)
                .eq('task_date', getToday())
                .order('created_at', { ascending: true });

            if (error) {
                console.error('Error loading tasks:', error.message);
            } else {
                setTasks(data || []);
            }

            setLoading(false);
        };

        fetchTasks();
    }, []);

    // Add a new task
    const addTask = async (e) => {
        e.preventDefault();

        if (newTask.trim() === '') return;

        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            alert('Please login first.');
            return;
        }

        const { data, error } = await supabase
            .from('daily_tasks')
            .insert({
                user_id: user.id,
                title: newTask.trim(),
                completed: false,
                task_date: getToday()
            })
            .select()
            .single();

        if (error) {
            alert(error.message);
            return;
        }

        setTasks([...tasks, data]);
        setNewTask('');
    };

    // Mark a task as completed or incomplete
    const toggleTask = async (id, completed) => {
        const { error } = await supabase
            .from('daily_tasks')
            .update({ completed: !completed })
            .eq('id', id);

        if (error) {
            alert(error.message);
            return;
        }

        setTasks(tasks.map((task) =>
            task.id === id
                ? { ...task, completed: !completed }
                : task
        ));
    };

    // Delete a task
    const deleteTask = async (id) => {
        const { error } = await supabase
            .from('daily_tasks')
            .delete()
            .eq('id', id);

        if (error) {
            alert(error.message);
            return;
        }

        setTasks(tasks.filter((task) => task.id !== id));
    };

    // Calculate progress
    const completedTasks = tasks.filter(
        (task) => task.completed
    ).length;

    const totalTasks = tasks.length;

    const progress = totalTasks === 0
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
                {loading ? (
                    <p>Loading tasks...</p>
                ) : tasks.length === 0 ? (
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
                                    onChange={() =>
                                        toggleTask(task.id, task.completed)
                                    }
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
