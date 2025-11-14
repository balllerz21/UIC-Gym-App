import { Dumbbell, Home, Mic, Brain, LayoutDashboard, Activity } from 'lucide-react';

export default function Navigation() {
  return (
    <nav className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{ color: '#D50032' }}>UIC Gym Tracker</span>
          </div>
          
          <div className="flex gap-1">
            <a
              href="/"
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: '#0033A0' }}
            >
              <Home className="w-5 h-5" />
              <span className="hidden sm:inline">Home</span>
            </a>
            
            <a
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: '#0033A0' }}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden sm:inline">Dashboard</span>
            </a>
            
            <a
              href="/exercises"
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: '#0033A0' }}
            >
              <Dumbbell className="w-5 h-5" />
              <span className="hidden sm:inline">Exercises</span>
            </a>
            
            <a
              href="/log-workout"
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: '#0033A0' }}
            >
              <Mic className="w-5 h-5" />
              <span className="hidden sm:inline">Log Workout</span>
            </a>
            
            <a
              href="/ai-recommendations"
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              style={{ color: '#0033A0' }}
            >
              <Brain className="w-5 h-5" />
              <span className="hidden sm:inline">AI Coach</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
