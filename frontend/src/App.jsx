

import { useState, useEffect } from 'react';

import { supabase } from './lib/supabaseClient';

import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import DailyTasks from './components/DailyTasks';
import WeeklyProgress from './components/WeeklyProgress';
import StudyPlanner from './components/StudyPlanner';
import FocusRoom from './components/FocusRoom';
import AIStudyPartner from './components/AIStudyPartner';
import StudyTogether from './components/StudyTogether';

import Login from './pages/login';
import Register from './pages/Register';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [darkMode, setDarkMode] = useState(false);

  const [user, setUser] = useState(null);
  const [authView, setAuthView] = useState('login');
  const [authLoading, setAuthLoading] = useState(true);

  const [dashboardStats, setDashboardStats] = useState({
    totalHours: 0,
    todayHours: 0,
    streak: 0,
    tasksCompleted: 0,
    loading: true
  });

  // Check existing login session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    // Listen for login and logout changes
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load dashboard statistics from Supabase
  useEffect(() => {
    if (!user || activePage !== 'Dashboard') return;

    const loadDashboardStats = async () => {
      const getLocalDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
      };

      const today = new Date();
      const todayString = getLocalDate(today);

      // Fetch completed focus sessions
      const { data: sessions, error: sessionError } = await supabase
        .from('focus_sessions')
        .select('duration_minutes, completed_at')
        .eq('user_id', user.id);

      if (sessionError) {
        console.error('Dashboard sessions error:', sessionError);
        setDashboardStats(previous => ({
          ...previous,
          loading: false
        }));
        return;
      }

      const totalMinutes = sessions.reduce(
        (total, session) => total + session.duration_minutes,
        0
      );

      const todaySessions = sessions.filter(
        session =>
          getLocalDate(new Date(session.completed_at)) === todayString
      );

      const todayMinutes = todaySessions.reduce(
        (total, session) => total + session.duration_minutes,
        0
      );

      // Calculate current streak
      const studiedDates = new Set(
        sessions.map(session =>
          getLocalDate(new Date(session.completed_at))
        )
      );

      let streak = 0;
      const checkDate = new Date(today);

      // Continue from yesterday if no session was completed today
      if (!studiedDates.has(getLocalDate(checkDate))) {
        checkDate.setDate(checkDate.getDate() - 1);
      }

      while (studiedDates.has(getLocalDate(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }

      // Fetch today's completed tasks
      const { data: tasks, error: taskError } = await supabase
        .from('daily_tasks')
        .select('id')
        .eq('user_id', user.id)
        .eq('task_date', todayString)
        .eq('completed', true);

      if (taskError) {
        console.error('Dashboard tasks error:', taskError);
      }

      setDashboardStats({
        totalHours: totalMinutes / 60,
        todayHours: todayMinutes / 60,
        streak,
        tasksCompleted: tasks?.length || 0,
        loading: false
      });
    };

    loadDashboardStats();
  }, [user, activePage]);

  // Logout function
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    }
  };

  // Show loading screen while checking session
  if (authLoading) {
    return <div>Loading Study With Me...</div>;
  }

  // Show Login or Register if user is not logged in
  if (!user) {
    return authView === 'login' ? (
      <Login
        onLogin={(loggedInUser) => setUser(loggedInUser)}
        onSwitchToRegister={() => setAuthView('register')}
      />
    ) : (
      <Register
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  // Main application
  return (
    <div className={`app-layout ${darkMode ? 'dark-mode' : ''}`}>

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        <header className="top-header">

          <div>
            <h1>{activePage}</h1>
            <p>Welcome back! Ready to make today productive?</p>
          </div>

          <div className="header-profile">

            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀ Light Mode' : '☾ Dark Mode'}
            </button>

            <div className="profile-avatar">
              {user.user_metadata?.full_name?.charAt(0)?.toUpperCase() || 'M'}
            </div>

            <button
              className="theme-toggle"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        </header>

        {activePage === 'Dashboard' ? (

          <section className="dashboard-content">

            <div className="welcome-section">
              <h2>Welcome to your workspace!</h2>
              <p>Here's an overview of your learning progress.</p>
            </div>

            <div className="stats-grid">

              <StatCard
                title="Total Study Hours"
                value={
                  dashboardStats.loading
                    ? '...'
                    : dashboardStats.totalHours * 60 < 60
                      ? `${Math.round(dashboardStats.totalHours * 60)}m`
                      : `${dashboardStats.totalHours.toFixed(1)}h`
                }
                icon="◷"
                color="#2563EB"
                subtitle="All completed focus sessions"
              />

              <StatCard
                title="Daily Goal"
                value={
                  dashboardStats.loading
                    ? '...'
                    : dashboardStats.todayHours * 60 < 60
                      ? `${Math.round(dashboardStats.todayHours * 60)}m / 10h`
                      : `${dashboardStats.todayHours.toFixed(1)}h / 10h`
                }
                icon="◎"
                color="#8B5CF6"
                subtitle={dashboardStats.loading
                  ? 'Loading...'
                  : dashboardStats.todayHours >= 10
                    ? 'Daily goal completed!'
                    : `${(10 - dashboardStats.todayHours).toFixed(1)} hours remaining`}
              />

              <StatCard
                title="Current Streak"
                value={dashboardStats.loading
                  ? '...'
                  : `${dashboardStats.streak} days`}
                icon="♨"
                color="#EA580C"
                subtitle="Consecutive days studied"
              />

              <StatCard
                title="Tasks Completed"
                value={dashboardStats.loading
                  ? '...'
                  : dashboardStats.tasksCompleted}
                icon="✓"
                color="#16A34A"
                subtitle="Completed today"
              />

            </div>

            <div className="dashboard-lower">
              <DailyTasks />
              <WeeklyProgress />
            </div>

          </section>

        ) : activePage === 'Study Planner' ? (

          <StudyPlanner />

        ) : activePage === 'Focus Room' ? (

          null

        ) : activePage === 'AI Study Partner' ? (

          <AIStudyPartner />

        ) : activePage === 'Study Together' ? (

          <StudyTogether />

        ) : (

          <h2>{activePage} page coming soon!</h2>

        )}

        {/* Keep Focus Room mounted so its timer doesn't reset */}
        <div
          style={{
            display: activePage === 'Focus Room' ? 'block' : 'none'
          }}
        >
          <FocusRoom />
        </div>

      </main>

    </div>
  );
}

export default App;
