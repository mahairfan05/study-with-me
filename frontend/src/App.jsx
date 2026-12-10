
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
                value="24.5h"
                icon="◷"
                color="#2563EB"
                subtitle="12% more than last week"
              />

              <StatCard
                title="Daily Goal"
                value="8/10"
                icon="◎"
                color="#8B5CF6"
                subtitle="2 hours remaining"
              />

              <StatCard
                title="Current Streak"
                value="7 days"
                icon="♨"
                color="#EA580C"
                subtitle="Keep the consistency!"
              />

              <StatCard
                title="Tasks Completed"
                value="18"
                icon="✓"
                color="#16A34A"
                subtitle="This week"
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
