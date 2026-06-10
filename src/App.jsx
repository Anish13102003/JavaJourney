import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Code2, 
  Trophy, 
  LayoutDashboard, 
  LogOut, 
  Terminal, 
  CheckCircle, 
  XCircle, 
  Award, 
  Play, 
  Check, 
  ChevronRight, 
  BookOpenCheck,
  User,
  Shield,
  Sparkles,
  Lock,
  ArrowRight,
  RefreshCw,
  Info,
  Mail,
  Eye,
  EyeOff,
  ChevronDown,
  Settings,
  KeyRound,
  BarChart3,
  X
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { lessonsData } from './data/lessonsData';
import { challengesData } from './data/challengesData';
import { runJavaCode } from './utils/JavaInterpreter';

export default function App() {
  const { 
    user, 
    progress, 
    login, 
    register, 
    logout, 
    updateProfile,
    changePassword,
    completeLesson, 
    completeChallenge, 
    getLeaderboard 
  } = useAuth();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [authMode, setAuthMode] = useState('login');
  
  // Auth Form State
  const [usernameInput, setUsernameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Profile Dropdown State
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Profile Modal State
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState('profile'); // 'profile', 'password', 'progress'
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Change Password Modal State
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  // Lesson State
  const [selectedLesson, setSelectedLesson] = useState(lessonsData[0]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [lessonFeedback, setLessonFeedback] = useState('');

  // Compiler State
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [code, setCode] = useState(challengesData[0].starterCode);
  const [customInput, setCustomInput] = useState('');
  const [consoleTab, setConsoleTab] = useState('output');
  const [isRunning, setIsRunning] = useState(false);
  const [outputResult, setOutputResult] = useState({ success: true, stdout: [], stderr: [] });
  const [testResults, setTestResults] = useState([]);
  const [hasTested, setHasTested] = useState(false);

  // Sync editor code when challenge selection changes
  useEffect(() => {
    if (selectedChallenge) {
      setCode(selectedChallenge.starterCode);
    } else {
      setCode(`public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Custom Sandbox!");\n    }\n}`);
    }
    setOutputResult({ success: true, stdout: [], stderr: [] });
    setTestResults([]);
    setHasTested(false);
  }, [selectedChallenge]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Populate edit fields when modal opens
  useEffect(() => {
    if (profileModalOpen && user) {
      setEditUsername(user.username);
      setEditEmail(user.email || '');
      setProfileMsg({ type: '', text: '' });
      setCurrentPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
      setPwdMsg({ type: '', text: '' });
    }
  }, [profileModalOpen, user]);

  // Handle Auth submission
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'login') {
      if (!emailInput.trim()) {
        setAuthError('Please enter your email or username');
        return;
      }
      if (!passwordInput) {
        setAuthError('Please enter your password');
        return;
      }
      const res = login(emailInput.trim(), passwordInput);
      if (res.success) {
        setEmailInput('');
        setPasswordInput('');
      } else {
        setAuthError(res.message);
      }
    } else {
      // Register
      if (!usernameInput.trim()) {
        setAuthError('Please enter a username');
        return;
      }
      if (usernameInput.trim().length < 3) {
        setAuthError('Username must be at least 3 characters');
        return;
      }
      if (!emailInput.trim()) {
        setAuthError('Please enter your email');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
        setAuthError('Please enter a valid email address');
        return;
      }
      if (!passwordInput) {
        setAuthError('Please enter a password');
        return;
      }
      if (passwordInput.length < 6) {
        setAuthError('Password must be at least 6 characters');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match');
        return;
      }
      const res = register(usernameInput.trim(), emailInput.trim(), passwordInput);
      if (res.success) {
        setUsernameInput('');
        setEmailInput('');
        setPasswordInput('');
        setConfirmPasswordInput('');
      } else {
        setAuthError(res.message);
      }
    }
  };

  // Handle Profile Update
  const handleProfileUpdate = (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    if (!editUsername.trim() || editUsername.trim().length < 3) {
      setProfileMsg({ type: 'error', text: 'Username must be at least 3 characters.' });
      return;
    }
    if (!editEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      setProfileMsg({ type: 'error', text: 'Please enter a valid email.' });
      return;
    }

    const res = updateProfile(editUsername.trim(), editEmail.trim());
    setProfileMsg({ type: res.success ? 'success' : 'error', text: res.message });
  };

  // Handle Password Change
  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });

    if (!currentPwd) {
      setPwdMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPwd.length < 6) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    const res = changePassword(currentPwd, newPwd);
    if (res.success) {
      setPwdMsg({ type: 'success', text: res.message });
      setCurrentPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
    } else {
      setPwdMsg({ type: 'error', text: res.message });
    }
  };

  // Handle Quiz Submission
  const handleQuizSubmit = () => {
    let score = 0;
    selectedLesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    if (score === selectedLesson.quiz.length) {
      completeLesson(selectedLesson.id);
      setLessonFeedback('Perfect! You answered all questions correctly and earned 50 XP!');
    } else {
      setLessonFeedback(`You scored ${score}/${selectedLesson.quiz.length}. Try checking the lessons and refine your answers!`);
    }
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setLessonFeedback('');
  };

  // Compiler: Run Code
  const handleRunCode = () => {
    setIsRunning(true);
    setConsoleTab('output');
    const inputLines = customInput.split('\n').map(l => l.trim()).filter(l => l !== '');
    setTimeout(() => {
      const result = runJavaCode(code, inputLines);
      setOutputResult(result);
      setIsRunning(false);
    }, 300);
  };

  // Compiler: Run Tests & Submit
  const handleSubmitCode = () => {
    if (!selectedChallenge) {
      handleRunCode();
      return;
    }
    setIsRunning(true);
    setConsoleTab('tests');
    setHasTested(true);

    setTimeout(() => {
      const results = [];
      let allPassed = true;

      selectedChallenge.testCases.forEach((tc) => {
        const result = runJavaCode(code, tc.inputs);
        const cleanStdout = result.stdout.map(l => l.trim()).filter(l => l !== '');
        const cleanExpected = tc.expectedStdout.map(l => l.trim()).filter(l => l !== '');
        const passed = result.success && 
                       cleanStdout.length === cleanExpected.length && 
                       cleanStdout.every((val, idx) => val === cleanExpected[idx]);

        if (!passed) allPassed = false;
        results.push({
          passed,
          description: tc.description,
          got: cleanStdout.join('\n'),
          expected: cleanExpected.join('\n'),
          errors: result.stderr.join('\n')
        });
      });

      setTestResults(results);
      setIsRunning(false);
      if (allPassed) {
        completeChallenge(selectedChallenge.id, selectedChallenge.xp);
      }
    }, 400);
  };

  const calculateLevel = (xp) => Math.floor(xp / 100) + 1;

  // Input field component for consistency
  const InputField = ({ icon: Icon, type = "text", placeholder, value, onChange, showToggle, onToggle, showValue }) => (
    <div className="relative">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
      <input 
        type={showToggle ? (showValue ? "text" : "password") : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
      />
      {showToggle && (
        <button type="button" onClick={onToggle} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
          {showValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  );

  // ─────────────────────────────────────────
  //  AUTH SCREEN (Not Logged In)
  // ─────────────────────────────────────────
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#070b15] text-slate-100 font-sans relative overflow-hidden selection:bg-indigo-500 selection:text-white">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-purple-900/10 blur-[100px] pointer-events-none" />

        <header className="max-w-7xl mx-auto w-full px-6 py-8 flex items-center justify-between border-b border-slate-900 z-10">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <Terminal className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
              JavaJourney
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 bg-slate-900/40 px-4 py-2 rounded-full border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Interactive Sandboxing Active
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full px-6 grid lg:grid-cols-12 gap-12 items-center flex-grow py-12 z-10">
          {/* Pitch Panel */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-4 py-1.5 rounded-full border border-indigo-500/20 text-sm font-semibold tracking-wide">
              <Sparkles className="w-4 h-4" /> Build, Compile, and Learn Java Offline
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
              Master Java Programming <br/>
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
                Right in Your Browser.
              </span>
            </h1>
            <p className="text-slate-400 text-lg max-w-xl leading-relaxed">
              Accelerate your Java learning curve. Dive into interactive modules, test your skills with live coding challenges, and run compiler tests client-side instantly.
            </p>
            <div className="grid sm:grid-cols-3 gap-6 pt-4">
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
                <BookOpen className="w-6 h-6 text-indigo-400 mb-2" />
                <h3 className="font-bold text-white text-sm">Rich Curriculum</h3>
                <p className="text-xs text-slate-400 mt-1">Foundational rules, OOP classes, & patterns.</p>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
                <Code2 className="w-6 h-6 text-purple-400 mb-2" />
                <h3 className="font-bold text-white text-sm">Java Interpreter</h3>
                <p className="text-xs text-slate-400 mt-1">Compile classes and handle user scanner inputs.</p>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
                <Trophy className="w-6 h-6 text-pink-400 mb-2" />
                <h3 className="font-bold text-white text-sm">Earn Achievements</h3>
                <p className="text-xs text-slate-400 mt-1">Track XP, unlock rare badges, and rank high.</p>
              </div>
            </div>
          </div>

          {/* Auth Card */}
          <div className="lg:col-span-5">
            <div className="glass p-8 rounded-2xl shadow-2xl relative">
              <div className="absolute top-0 right-0 p-3 text-xs text-indigo-400 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Secured
              </div>
              
              {/* Tab toggles */}
              <div className="flex border-b border-slate-800/60 pb-4 mb-6">
                <button 
                  onClick={() => { setAuthMode('login'); setAuthError(''); }}
                  className={`flex-1 text-center font-bold pb-2 transition-all ${authMode === 'login' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setAuthMode('register'); setAuthError(''); }}
                  className={`flex-1 text-center font-bold pb-2 transition-all ${authMode === 'register' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {/* Register: Username */}
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Username</label>
                    <InputField 
                      icon={User}
                      placeholder="e.g. james_gosling"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                    />
                  </div>
                )}

                {/* Email / Username */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    {authMode === 'login' ? 'Email or Username' : 'Email Address'}
                  </label>
                  <InputField 
                    icon={Mail}
                    type="text"
                    placeholder={authMode === 'login' ? "email@example.com or username" : "email@example.com"}
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Password</label>
                  <InputField 
                    icon={Lock}
                    type="password"
                    placeholder="Enter your password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    showToggle={true}
                    onToggle={() => setShowPassword(!showPassword)}
                    showValue={showPassword}
                  />
                </div>

                {/* Confirm Password (Register only) */}
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Confirm Password</label>
                    <InputField 
                      icon={Lock}
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      showToggle={true}
                      onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                      showValue={showConfirmPassword}
                    />
                  </div>
                )}

                {authError && (
                  <div className="text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-xs flex items-center gap-2">
                    <XCircle className="w-4 h-4 shrink-0" /> {authError}
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  {authMode === 'login' ? 'Sign In to Account' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="text-center mt-5 text-xs text-slate-500">
                {authMode === 'login' ? (
                  <span>Don't have an account? <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className="text-indigo-400 font-semibold hover:underline">Sign up free</button></span>
                ) : (
                  <span>Already registered? <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className="text-indigo-400 font-semibold hover:underline">Sign in</button></span>
                )}
              </div>
            </div>
          </div>
        </main>

        <footer className="text-center py-6 text-xs text-slate-600 border-t border-slate-900">
          © {new Date().getFullYear()} JavaJourney Inc. Powered by client-side browser technology.
        </footer>
      </div>
    );
  }

  // ─────────────────────────────────────────
  //  LOGGED IN VIEW
  // ─────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#070b15] text-slate-100 flex flex-col font-sans">
      
      {/* ── NAVBAR ── */}
      <header className="glass border-b border-slate-900 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-1.5 rounded-lg">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            JavaJourney
          </span>
        </div>

        {/* User Profile Widget with Dropdown */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <div className="text-sm font-bold text-slate-200 flex items-center gap-1.5 justify-end">
              {user.username}
              <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {user.role}
              </span>
            </div>
            <div className="text-xs text-slate-400">Level {calculateLevel(progress.xp)} • {progress.xp} XP</div>
          </div>

          {/* Profile Avatar + Dropdown Trigger */}
          <div className="relative" ref={profileDropdownRef}>
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-900/50 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-slate-800 flex items-center justify-center font-bold text-indigo-400 group-hover:border-indigo-500/30 transition-all">
                {user.username.slice(0,2).toUpperCase()}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {profileDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 glass rounded-2xl border border-slate-800 shadow-2xl shadow-black/40 overflow-hidden z-50">
                {/* User Info Header */}
                <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500/30 to-purple-500/30 border border-indigo-500/20 flex items-center justify-center font-bold text-lg text-indigo-400">
                      {user.username.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">{user.username}</div>
                      <div className="text-xs text-slate-400">{user.email}</div>
                      <div className="text-[10px] text-indigo-400 font-semibold mt-0.5">Level {calculateLevel(progress.xp)} • {progress.xp} XP</div>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-2 space-y-0.5">
                  <button 
                    onClick={() => { setProfileModalOpen(true); setProfileModalTab('profile'); setProfileDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-900/60 hover:text-white transition-all"
                  >
                    <User className="w-4 h-4 text-indigo-400" />
                    <div className="text-left">
                      <div>Edit Profile</div>
                      <div className="text-[10px] text-slate-500 font-normal">Change username & email</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => { setProfileModalOpen(true); setProfileModalTab('password'); setProfileDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-900/60 hover:text-white transition-all"
                  >
                    <KeyRound className="w-4 h-4 text-purple-400" />
                    <div className="text-left">
                      <div>Change Password</div>
                      <div className="text-[10px] text-slate-500 font-normal">Update your security credentials</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => { setProfileModalOpen(true); setProfileModalTab('progress'); setProfileDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-900/60 hover:text-white transition-all"
                  >
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    <div className="text-left">
                      <div>Progress Tracking</div>
                      <div className="text-[10px] text-slate-500 font-normal">View lessons, challenges & badges</div>
                    </div>
                  </button>
                </div>

                {/* Logout */}
                <div className="p-2 border-t border-slate-800/80">
                  <button 
                    onClick={() => { logout(); setProfileDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── PROFILE MODAL ── */}
      {profileModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="glass rounded-2xl border border-slate-800 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800/80">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-400" /> User Panel
              </h2>
              <button onClick={() => setProfileModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-800/80 px-5">
              <button 
                onClick={() => setProfileModalTab('profile')}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${profileModalTab === 'profile' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
              >
                Profile
              </button>
              <button 
                onClick={() => setProfileModalTab('password')}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${profileModalTab === 'password' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
              >
                Password
              </button>
              <button 
                onClick={() => setProfileModalTab('progress')}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${profileModalTab === 'progress' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
              >
                Progress
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-5">
              
              {/* PROFILE TAB */}
              {profileModalTab === 'profile' && (
                <form onSubmit={handleProfileUpdate} className="space-y-5">
                  {/* Avatar */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/30 to-purple-500/30 border border-indigo-500/20 flex items-center justify-center font-extrabold text-2xl text-indigo-400">
                      {editUsername.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-white">{user.username}</div>
                      <div className="text-xs text-slate-400">{user.email}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Role: {user.role} • Member since today</div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Username</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text"
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {profileMsg.text && (
                    <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${profileMsg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'}`}>
                      {profileMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                      {profileMsg.text}
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all text-sm"
                  >
                    <Check className="w-4 h-4" /> Save Changes
                  </button>
                </form>
              )}

              {/* PASSWORD TAB */}
              {profileModalTab === 'password' && (
                <form onSubmit={handlePasswordChange} className="space-y-5">
                  <div className="bg-indigo-500/5 border border-indigo-500/15 p-3 rounded-xl text-xs text-indigo-300 flex items-center gap-2">
                    <Shield className="w-4 h-4 shrink-0" />
                    Passwords are stored locally in your browser's LocalStorage.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Current Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type={showCurrentPwd ? "text" : "password"}
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        placeholder="Enter current password"
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                      />
                      <button type="button" onClick={() => setShowCurrentPwd(!showCurrentPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                        {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">New Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type={showNewPwd ? "text" : "password"}
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                      />
                      <button type="button" onClick={() => setShowNewPwd(!showNewPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                        {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Confirm New Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="password"
                        value={confirmNewPwd}
                        onChange={(e) => setConfirmNewPwd(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {pwdMsg.text && (
                    <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${pwdMsg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'}`}>
                      {pwdMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                      {pwdMsg.text}
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all text-sm"
                  >
                    <KeyRound className="w-4 h-4" /> Update Password
                  </button>
                </form>
              )}

              {/* PROGRESS TAB */}
              {profileModalTab === 'progress' && (
                <div className="space-y-5">
                  {/* XP Progress Bar */}
                  <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-300">Level {calculateLevel(progress.xp)}</span>
                      <span className="text-[10px] text-indigo-400 font-extrabold">{progress.xp % 100} / 100 XP to next level</span>
                    </div>
                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800/60">
                      <div 
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${progress.xp % 100}%` }}
                      />
                    </div>
                    <div className="text-center text-2xl font-black text-white">{progress.xp} <span className="text-sm text-slate-400 font-semibold">Total XP</span></div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800/80 text-center">
                      <div className="text-xl font-black text-indigo-400">{progress.completedLessons.length}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Lessons</div>
                    </div>
                    <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800/80 text-center">
                      <div className="text-xl font-black text-purple-400">{progress.completedChallenges.length}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Challenges</div>
                    </div>
                    <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800/80 text-center">
                      <div className="text-xl font-black text-pink-400">{progress.badges.length}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Badges</div>
                    </div>
                  </div>

                  {/* Lessons Progress */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Lesson Completion</h4>
                    <div className="space-y-1.5">
                      {lessonsData.map(l => (
                        <div key={l.id} className="flex items-center justify-between bg-slate-900/30 border border-slate-900 p-2.5 rounded-lg text-xs">
                          <div className="flex items-center gap-2 text-slate-300 truncate pr-2">
                            {progress.completedLessons.includes(l.id) ? (
                              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                            )}
                            <span className="truncate">{l.title}</span>
                          </div>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${progress.completedLessons.includes(l.id) ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-950 text-slate-600'}`}>
                            {progress.completedLessons.includes(l.id) ? 'Done' : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Challenges Progress */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Challenge Completion</h4>
                    <div className="space-y-1.5">
                      {challengesData.map(c => (
                        <div key={c.id} className="flex items-center justify-between bg-slate-900/30 border border-slate-900 p-2.5 rounded-lg text-xs">
                          <div className="flex items-center gap-2 text-slate-300 truncate pr-2">
                            {progress.completedChallenges.includes(c.id) ? (
                              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                            )}
                            <span className="truncate">{c.title}</span>
                          </div>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${progress.completedChallenges.includes(c.id) ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-950 text-slate-600'}`}>
                            {progress.completedChallenges.includes(c.id) ? 'Solved' : 'Unsolved'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Badges */}
                  {progress.badges.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Earned Badges</h4>
                      <div className="flex flex-wrap gap-2">
                        {progress.badges.map((badge, idx) => (
                          <div key={idx} className="bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5" /> {badge}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN LAYOUT ── */}
      <div className="flex-grow flex flex-col md:flex-row">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-[#080d1b] border-r border-slate-900 p-4 shrink-0 space-y-6 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="text-slate-500 text-[10px] font-bold tracking-wider uppercase px-3 mb-2">Main Navigation</div>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>

            <button
              onClick={() => setActiveTab('learn')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'learn' ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
            >
              <BookOpen className="w-4 h-4" /> Learn Concepts
            </button>

            <button
              onClick={() => setActiveTab('compiler')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'compiler' ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
            >
              <Code2 className="w-4 h-4" /> Practice Compiler
            </button>

            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'leaderboard' ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
            >
              <Trophy className="w-4 h-4" /> Leaderboard
            </button>
          </div>

          {/* XP Widget */}
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300">Progression</span>
              <span className="text-[10px] text-indigo-400 font-extrabold">{progress.xp % 100} / 100 XP</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/60">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${progress.xp % 100}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500 leading-normal">
              Earn {100 - (progress.xp % 100)} more XP to level up.
            </div>
          </div>
        </aside>

        {/* Dynamic Content Panel */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="bg-gradient-to-r from-indigo-950/60 to-purple-950/40 border border-indigo-900/40 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                    Welcome back, {user.username}!
                  </h2>
                  <p className="text-slate-400 text-sm md:text-base max-w-2xl leading-relaxed">
                    You have unlocked {progress.badges.length} badges and earned {progress.xp} XP total. Expand your object-oriented knowledge or jump right into custom Java development!
                  </p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button 
                    onClick={() => setActiveTab('learn')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-[1.01]"
                  >
                    Resume Learning
                  </button>
                  <button 
                    onClick={() => { setSelectedChallenge(null); setActiveTab('compiler'); }}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all"
                  >
                    Open Sandbox
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="glass p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                  <div className="bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20 text-indigo-400 shrink-0">
                    <BookOpenCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wide">Lessons Done</div>
                    <div className="text-2xl font-black text-white">{progress.completedLessons.length} / {lessonsData.length}</div>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                  <div className="bg-purple-500/10 p-3 rounded-xl border border-purple-500/20 text-purple-400 shrink-0">
                    <Code2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wide">Challenges Solved</div>
                    <div className="text-2xl font-black text-white">{progress.completedChallenges.length} / {challengesData.length}</div>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                  <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/20 text-amber-400 shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wide">Total Experience</div>
                    <div className="text-2xl font-black text-white">{progress.xp} XP</div>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                  <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/20 text-pink-400 shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wide">Badges Earned</div>
                    <div className="text-2xl font-black text-white">{progress.badges.length}</div>
                  </div>
                </div>
              </div>

              {/* Badges + Quest */}
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="glass p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" /> Badges Cabinet
                  </h3>
                  
                  {progress.badges.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-slate-800/80 rounded-xl space-y-2">
                      <Award className="w-8 h-8 text-slate-600 mx-auto" />
                      <p className="text-slate-400 text-sm">No badges unlocked yet.</p>
                      <p className="text-xs text-slate-500">Complete your first introduction lesson to earn your starter badge!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {progress.badges.map((badge, idx) => (
                        <div 
                          key={idx} 
                          className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl flex items-center gap-3 hover:border-indigo-500/30 transition-all cursor-default group"
                        >
                          <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400 group-hover:scale-105 transition-all">
                            <Award className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-200">{badge}</div>
                            <div className="text-[10px] text-slate-500">Unlocked</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" /> Current Quest
                    </h3>
                    
                    {(() => {
                      const nextUncompleted = lessonsData.find(l => !progress.completedLessons.includes(l.id));
                      if (nextUncompleted) {
                        return (
                          <div className="space-y-3">
                            <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{nextUncompleted.category}</div>
                            <h4 className="font-extrabold text-white text-base leading-tight">{nextUncompleted.title}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{nextUncompleted.summary}</p>
                            <button
                              onClick={() => { setSelectedLesson(nextUncompleted); setActiveTab('learn'); }}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
                            >
                              Go to Lesson <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      } else {
                        return (
                          <div className="text-center py-6 text-slate-400 space-y-1">
                            <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                            <div className="font-bold text-sm text-slate-200">All Modules Completed!</div>
                            <div className="text-xs text-slate-500">You are a certified Java Journey Graduate!</div>
                          </div>
                        );
                      }
                    })()}
                  </div>

                  <div className="border-t border-slate-800/80 pt-4 mt-4 text-[10px] text-slate-500 flex items-center gap-2">
                    <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                    All records are saved in your browser's LocalStorage.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LEARN MODULES TAB */}
          {activeTab === 'learn' && (
            <div className="grid lg:grid-cols-12 gap-8 items-start animate-fadeIn">
              <div className="lg:col-span-4 space-y-4">
                <div className="glass p-4 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 px-1">Curriculum Chapters</h3>
                  <div className="space-y-1.5">
                    {lessonsData.map((lesson) => {
                      const isCompleted = progress.completedLessons.includes(lesson.id);
                      const isSelected = selectedLesson.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => { setSelectedLesson(lesson); resetQuiz(); }}
                          className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                            isSelected 
                              ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300' 
                              : 'bg-slate-900/30 border-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{lesson.category}</div>
                            <div className="text-sm font-bold truncate max-w-[200px]">{lesson.title}</div>
                          </div>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <div className="glass p-6 md:p-8 rounded-2xl border border-slate-800 space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-800/80 pb-4">
                    <div>
                      <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">{selectedLesson.category}</div>
                      <h2 className="text-2xl md:text-3xl font-extrabold text-white">{selectedLesson.title}</h2>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[10px] font-bold tracking-wider uppercase bg-slate-950 px-3 py-1 rounded-full text-slate-400 border border-slate-800">
                        {selectedLesson.difficulty}
                      </span>
                      <span className="text-[10px] font-extrabold tracking-wider uppercase bg-indigo-500/10 px-3 py-1 rounded-full text-indigo-300 border border-indigo-500/20">
                        +{selectedLesson.xp} XP
                      </span>
                    </div>
                  </div>

                  <div className="prose prose-invert max-w-none text-slate-350 text-sm leading-relaxed space-y-4">
                    {selectedLesson.content.split('\n\n').map((paragraph, pIdx) => {
                      if (paragraph.startsWith('###')) {
                        return <h3 key={pIdx} className="text-lg font-bold text-white mt-6 mb-2 border-l-2 border-indigo-500 pl-2">{paragraph.replace('###', '').trim()}</h3>;
                      }
                      if (paragraph.startsWith('####')) {
                        return <h4 key={pIdx} className="text-sm font-extrabold text-slate-200 mt-4 mb-1">{paragraph.replace('####', '').trim()}</h4>;
                      }
                      if (paragraph.startsWith('1.') || paragraph.startsWith('-')) {
                        return (
                          <ul key={pIdx} className="list-disc list-inside space-y-1.5 pl-2 my-2">
                            {paragraph.split('\n').map((li, lIdx) => (
                              <li key={lIdx} className="text-slate-300">
                                {li.replace(/^(\d+\.|\-)\s*/, '').replace(/\*\*(.*?)\*\*/g, '$1')}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      if (paragraph.startsWith('> [!')) {
                        const type = paragraph.includes('WARNING') ? 'warning' : 'note';
                        const text = paragraph.replace(/>\s*\[!(NOTE|WARNING)\]\n/, '').replace(/>\s*/g, '');
                        return (
                          <div key={pIdx} className={`p-4 rounded-xl border my-4 text-xs ${type === 'warning' ? 'bg-amber-500/5 border-amber-500/20 text-amber-200' : 'bg-indigo-500/5 border-indigo-500/20 text-indigo-200'}`}>
                            <strong>{type.toUpperCase()}:</strong> {text}
                          </div>
                        );
                      }
                      if (paragraph.startsWith('```')) {
                        const rawCode = paragraph.replace(/```(java|javascript)?/g, '').trim();
                        return (
                          <pre key={pIdx} className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl font-mono text-xs overflow-x-auto text-indigo-300 leading-normal my-4">
                            <code>{rawCode}</code>
                          </pre>
                        );
                      }
                      return <p key={pIdx}>{paragraph}</p>;
                    })}
                  </div>

                  {selectedLesson.recommendedChallengeId && (
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Code2 className="w-4 h-4 text-indigo-400" />
                        <span>Recommended Practice: <strong>{challengesData.find(c => c.id === selectedLesson.recommendedChallengeId)?.title}</strong></span>
                      </div>
                      <button
                        onClick={() => {
                          const challengeObj = challengesData.find(c => c.id === selectedLesson.recommendedChallengeId);
                          setSelectedChallenge(challengeObj);
                          setActiveTab('compiler');
                        }}
                        className="text-indigo-400 font-bold hover:text-indigo-300 flex items-center gap-1"
                      >
                        Try Challenge <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Quiz */}
                <div className="glass p-6 md:p-8 rounded-2xl border border-slate-800 space-y-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                    <BookOpenCheck className="w-5 h-5 text-indigo-400" /> Quiz: Validate Understanding
                  </h3>

                  <div className="space-y-6">
                    {selectedLesson.quiz.map((q, qIdx) => (
                      <div key={qIdx} className="space-y-3">
                        <div className="text-sm font-bold text-slate-200">{qIdx + 1}. {q.question}</div>
                        <div className="grid gap-2">
                          {q.options.map((option, oIdx) => {
                            const isSelected = quizAnswers[qIdx] === oIdx;
                            return (
                              <button
                                key={oIdx}
                                disabled={quizSubmitted}
                                onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                                className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                                  isSelected 
                                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300' 
                                    : 'bg-slate-900/30 border-slate-900 text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                                }`}
                              >
                                <span>{option}</span>
                                {isSelected && <Check className="w-4 h-4" />}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div className={`p-3 rounded-lg text-xs leading-relaxed ${quizAnswers[qIdx] === q.correctAnswer ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300' : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'}`}>
                            <div className="font-bold flex items-center gap-1.5 mb-0.5">
                              {quizAnswers[qIdx] === q.correctAnswer ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                              {quizAnswers[qIdx] === q.correctAnswer ? 'Correct!' : 'Incorrect'}
                            </div>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {lessonFeedback && (
                    <div className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2 ${quizScore === selectedLesson.quiz.length ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                      {quizScore === selectedLesson.quiz.length ? <CheckCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                      <div>{lessonFeedback}</div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    {!quizSubmitted ? (
                      <button
                        onClick={handleQuizSubmit}
                        disabled={Object.keys(quizAnswers).length < selectedLesson.quiz.length}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-indigo-500/10"
                      >
                        Submit Answers
                      </button>
                    ) : (
                      <button
                        onClick={resetQuiz}
                        className="bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-900 font-bold px-6 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Try Quiz Again
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COMPILER TAB */}
          {activeTab === 'compiler' && (
            <div className="grid lg:grid-cols-12 gap-8 items-start animate-fadeIn">
              <div className="lg:col-span-3 space-y-4">
                <div className="glass p-4 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 px-1">Practice Challenges</h3>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedChallenge(null)}
                      className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition-all ${
                        selectedChallenge === null 
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300' 
                          : 'bg-slate-900/30 border-slate-900 text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 shrink-0" />
                        <span>Custom Sandbox</span>
                      </div>
                    </button>

                    {challengesData.map((ch) => {
                      const solved = progress.completedChallenges.includes(ch.id);
                      const active = selectedChallenge?.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          onClick={() => setSelectedChallenge(ch)}
                          className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${
                            active 
                              ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300 font-bold' 
                              : 'bg-slate-900/30 border-slate-900 text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
                          }`}
                        >
                          <div className="space-y-0.5 truncate pr-2">
                            <div className="truncate font-semibold">{ch.title}</div>
                            <div className="text-[10px] text-slate-500 uppercase">{ch.difficulty} • {ch.xp} XP</div>
                          </div>
                          {solved && <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-9 space-y-6">
                {selectedChallenge && (
                  <div className="glass p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 mr-2">Challenge</span>
                        <h2 className="text-xl font-black text-white inline-block">{selectedChallenge.title}</h2>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-[9px] uppercase font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-400">{selectedChallenge.difficulty}</span>
                        <span className="text-[9px] uppercase font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 text-indigo-300">+{selectedChallenge.xp} XP</span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 prose prose-invert leading-relaxed max-w-none space-y-2">
                      {selectedChallenge.description.split('\n\n').map((para, idx) => {
                        if (para.startsWith('###')) return <h4 key={idx} className="font-extrabold text-white text-sm mt-3">{para.replace('###', '').trim()}</h4>;
                        if (para.startsWith('1.') || para.startsWith('-')) {
                          return (
                            <ul key={idx} className="list-decimal list-inside space-y-1 text-slate-350">
                              {para.split('\n').map((li, lIdx) => <li key={lIdx}>{li.replace(/^(\d+\.|\-)\s*/, '')}</li>)}
                            </ul>
                          );
                        }
                        if (para.startsWith('**')) return <div key={idx} className="text-slate-300 font-semibold mt-2">{para.replace(/\*\*/g, '')}</div>;
                        if (para.startsWith('`')) return <pre key={idx} className="bg-slate-950 p-2 rounded text-[11px] font-mono text-indigo-300">{para.replace(/`/g, '')}</pre>;
                        return <p key={idx}>{para}</p>;
                      })}
                    </div>
                  </div>
                )}

                {/* Java IDE */}
                <div className="glass rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
                  <div className="bg-slate-950/80 px-5 py-3 border-b border-slate-900 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-mono text-slate-400">
                      <Terminal className="w-4 h-4 text-indigo-400" />
                      <span>Main.java</span>
                    </div>
                    <div className="text-[10px] text-slate-500">JDK 17 simulation</div>
                  </div>

                  <div className="flex bg-[#0b0f19] font-mono text-sm leading-relaxed p-4 min-h-[300px] relative">
                    <div className="select-none text-right pr-4 text-slate-700 border-r border-slate-900/80 w-10">
                      {code.split('\n').map((_, idx) => <div key={idx}>{idx + 1}</div>)}
                    </div>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      spellCheck="false"
                      className="flex-grow bg-transparent pl-4 text-slate-100 placeholder-slate-800 focus:outline-none resize-none font-mono text-sm leading-relaxed min-h-[300px]"
                      style={{ tabSize: 4 }}
                      placeholder="// Enter Java Code here..."
                    />
                  </div>

                  <div className="bg-slate-950/40 p-4 border-t border-slate-900 grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">Standard Input (Stdin)</label>
                      <textarea
                        rows="2"
                        placeholder="Provide mock Scanner inputs here (one per line)..."
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        className="w-full bg-[#05070e] border border-slate-900 rounded-lg p-2 text-xs font-mono focus:outline-none focus:border-indigo-500 text-slate-300 placeholder-slate-700"
                      />
                    </div>
                    <div className="flex items-end justify-end gap-3 pb-1">
                      <button
                        onClick={handleRunCode}
                        disabled={isRunning}
                        className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 text-slate-400" /> Run Program
                      </button>
                      {selectedChallenge && (
                        <button
                          onClick={handleSubmitCode}
                          disabled={isRunning}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-indigo-500/10 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" /> Submit Challenge
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Console */}
                <div className="glass rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
                  <div className="bg-slate-950/80 px-4 flex border-b border-slate-900">
                    <button
                      onClick={() => setConsoleTab('output')}
                      className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${consoleTab === 'output' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
                    >
                      Stdout Console
                    </button>
                    {selectedChallenge && (
                      <button
                        onClick={() => setConsoleTab('tests')}
                        className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${consoleTab === 'tests' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
                      >
                        Automated Tests
                      </button>
                    )}
                  </div>

                  <div className="bg-[#05070e] p-5 font-mono text-xs min-h-[140px] max-h-[250px] overflow-y-auto relative">
                    {isRunning && (
                      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px] flex items-center justify-center text-indigo-400 gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping"></span> Compiling class definitions...
                      </div>
                    )}

                    {consoleTab === 'output' ? (
                      <div className="space-y-1 leading-normal">
                        {outputResult.stderr.length > 0 ? (
                          <div className="text-rose-400 font-semibold space-y-1">
                            {outputResult.stderr.map((err, idx) => <div key={idx}>{err}</div>)}
                          </div>
                        ) : outputResult.stdout.length > 0 ? (
                          <div className="text-emerald-400 space-y-1 font-mono">
                            {outputResult.stdout.map((line, idx) => <div key={idx}>{line}</div>)}
                          </div>
                        ) : (
                          <div className="text-slate-600 flex items-center gap-1.5 py-4">
                            <Info className="w-4 h-4 text-slate-700" />
                            <span>Run your Java code to view output here.</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3 leading-normal">
                        {!hasTested ? (
                          <div className="text-slate-600 flex items-center gap-1.5 py-4">
                            <Info className="w-4 h-4 text-slate-700" />
                            <span>Click 'Submit Challenge' to test your code.</span>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {testResults.map((tc, idx) => (
                              <div key={idx} className={`p-4 rounded-xl border ${tc.passed ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}>
                                <div className="flex items-center justify-between mb-2">
                                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                                    {tc.passed ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                                    <span>Test Case {idx + 1}: {tc.description}</span>
                                  </div>
                                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${tc.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                                    {tc.passed ? 'Passed' : 'Failed'}
                                  </span>
                                </div>
                                {!tc.passed && (
                                  <div className="space-y-1.5 mt-2 pl-6 font-mono text-[10px] text-slate-400">
                                    {tc.errors ? (
                                      <div className="text-rose-400">{tc.errors}</div>
                                    ) : (
                                      <>
                                        <div>Expected: <code className="bg-slate-900 px-1.5 py-0.5 rounded text-indigo-300">{tc.expected}</code></div>
                                        <div>Got: <code className="bg-slate-900 px-1.5 py-0.5 rounded text-rose-300">{tc.got || "(No Output)"}</code></div>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                            {testResults.every(t => t.passed) && (
                              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
                                <Award className="w-6 h-6 animate-bounce" />
                                <div>All tests passed! Challenge completed and XP earned!</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LEADERBOARD TAB */}
          {activeTab === 'leaderboard' && (
            <div className="glass p-6 md:p-8 rounded-2xl border border-slate-800 space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-indigo-400" /> Champions Board
                  </h2>
                  <p className="text-xs text-slate-500 leading-normal">Interactive platform rankings based on aggregate lesson and challenge scores.</p>
                </div>
                <div className="text-xs bg-slate-950 border border-slate-900 text-slate-400 px-3 py-1.5 rounded-xl font-bold">
                  {getLeaderboard().length} Coders Registered
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-900">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-900 text-slate-500 font-bold uppercase tracking-wider">
                      <th className="p-4 w-16 text-center">Rank</th>
                      <th className="p-4">Username</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Unlocked Badges</th>
                      <th className="p-4 text-right pr-6">Aggregate XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 bg-slate-950/30">
                    {getLeaderboard().map((item, idx) => {
                      const isSelf = item.username.toLowerCase() === user.username.toLowerCase();
                      const rank = idx + 1;
                      return (
                        <tr 
                          key={idx} 
                          className={`hover:bg-slate-900/40 transition-all ${isSelf ? 'bg-indigo-600/5 text-white font-bold border-l-2 border-l-indigo-500' : 'text-slate-400'}`}
                        >
                          <td className="p-4 text-center">
                            {rank === 1 ? <span className="text-base">🏆</span> : rank === 2 ? <span className="text-base">🥈</span> : rank === 3 ? <span className="text-base">🥉</span> : <span className="font-mono text-slate-600 font-bold">{rank}</span>}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2 text-slate-200 font-semibold">
                              <span>{item.username}</span>
                              {isSelf && (
                                <span className="text-[9px] uppercase font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30">You</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.role === 'Instructor' ? 'bg-purple-500/10 text-purple-300' : 'bg-slate-900 text-slate-400'}`}>
                              {item.role}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1.5">
                              {item.badges.length === 0 ? (
                                <span className="text-slate-700 italic">None</span>
                              ) : (
                                item.badges.slice(0, 3).map((badge, bIdx) => (
                                  <span key={bIdx} className="text-[9px] font-semibold bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{badge}</span>
                                ))
                              )}
                              {item.badges.length > 3 && (
                                <span className="text-[9px] text-indigo-400 font-bold self-center">+{item.badges.length - 3} more</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right pr-6 font-mono font-bold text-indigo-400">
                            {item.xp} XP
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
