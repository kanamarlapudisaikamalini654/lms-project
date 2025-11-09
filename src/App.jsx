import React, { useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import './App.css'; 

// --- 1. CONTEXT (Authentication State) ---
const AuthContext = createContext(null);

// --- 2. MOCK DATA (Consolidated) ---

const MOCK_COURSES = [
    { id: '101', title: 'Web Development Basics', instructor: 'Dr. Smith', progress: 40, modules: 4 },
    { id: '205', title: 'Advanced Python Programming', instructor: 'Prof. Jones', progress: 15, modules: 6 },
    { id: '310', title: 'Digital Marketing Fundamentals', instructor: 'Ms. Lee', progress: 85, modules: 5 },
];

const MOCK_COURSE_CONTENT = {
    '101': {
        title: 'Web Development Basics',
        content: [
            { type: 'video', id: 'v1', title: 'Module 1: HTML Fundamentals' },
            { type: 'assignment', id: 'a1', title: 'Assignment: Build a Static Page', status: 'Pending' },
            { type: 'video', id: 'v2', title: 'Module 2: CSS Styling and Layout' },
            { type: 'test', id: 't1', title: 'Quiz: HTML & CSS Basics', status: 'Due Tomorrow' },
        ]
    }
};

const MOCK_DASHBOARD_DATA = {
    totalCourses: 3,
    pendingAssignments: 2,
    upcomingTests: 1,
    recentActivity: [
        { type: 'Assignment', title: 'Build a Static Page', date: 'Oct 30', status: 'Due' },
        { type: 'Video', title: 'CSS Styling and Layout', date: 'Oct 25', status: 'Completed' },
        { type: 'Test', title: 'Python Basics Quiz', date: 'Nov 5', status: 'Upcoming' },
    ]
};

const MOCK_ASSIGNMENTS = [
    { id: 1, title: 'Build a Static Page', course: 'Web Development Basics', dueDate: 'Oct 30, 2025', status: 'Pending', score: null },
    { id: 2, title: 'Python Loop Exercise', course: 'Advanced Python Programming', dueDate: 'Oct 20, 2025', status: 'Graded', score: 92 },
    { id: 3, title: 'Digital Ad Campaign Draft', course: 'Digital Marketing Fundamentals', dueDate: 'Nov 15, 2025', status: 'Submitted', score: null },
];

const MOCK_TESTS = [
    { id: 101, title: 'HTML & CSS Basics Quiz', course: 'Web Development Basics', date: 'Nov 5, 2025', status: 'Upcoming', duration: '30 min' },
    { id: 102, title: 'Python Fundamentals Midterm', course: 'Advanced Python Programming', date: 'Oct 15, 2025', status: 'Completed', score: 88 },
];

const MOCK_TICKETS = [
    { id: 201, subject: 'Issue with Module 2 Video', status: 'Open', date: 'Oct 27, 2025' },
    { id: 202, subject: 'Question about Assignment 3', status: 'Closed', date: 'Oct 20, 2025' },
];

const MOCK_SINGLE_ASSIGNMENT = {
    title: 'Build a Static Page',
    course: 'Web Development Basics',
    dueDate: 'Oct 30, 2025',
    instructions: "Create a simple one-page website using only HTML and CSS. The page must include a header, a navigation bar, an image, and a footer. Zip all files (index.html, style.css) and submit below.",
    maxScore: 100,
    submissionStatus: 'Pending', // Can be 'Pending', 'Submitted', or 'Graded'
    submittedFile: null,
};

const MOCK_TEST_QUESTIONS = [
    { id: 1, text: "What does HTML stand for?", type: 'multiple-choice', options: ["HyperText Markup Language", "High-Tech Modern Language", "Hyperlink and Text Management"], answer: null },
    { id: 2, text: "Which CSS property is used to change the text color of an element?", type: 'fill-in', answer: null },
    { id: 3, text: "The use of flexbox is primarily for creating complex 3D animations.", type: 'true-false', answer: null },
];


// --- 3. LAYOUT & AUTH COMPONENTS ---

const DashboardLayout = ({ role }) => {
  const { logout } = useContext(AuthContext);

  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>LMS - {role.toUpperCase()} Portal</h1>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </header>
      <div className="app-content-wrapper">
        <Sidebar role={role} />
        <main className="app-main">
          <Outlet /> 
        </main>
      </div>
      <footer className="app-footer">
        © 2025 LMS Platform | Role: {role}
      </footer>
    </div>
  );
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { role } = useContext(AuthContext);

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <div className="unauthorized">Unauthorized Access!</div>;
  }

  return <DashboardLayout role={role} />;
};


// --- 4. LOGIN & PASSWORD RECOVERY COMPONENTS ---

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    login(selectedRole);
    navigate(`/${selectedRole}`, { replace: true });
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>LMS Login</h2>
        <form onSubmit={handleLogin}>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="input-field"
          >
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>
          <input type="email" placeholder="Email (e.g., student@lms.com)" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" required />
          <button type="submit" className="login-button">Login</button>
        </form>
        <div className="forgot-password-link-container">
            <Link to="/forgot-password" className="forgot-password-link">Forgot Password?</Link>
        </div>
      </div>
    </div>
  );
};

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Password reset link mocked to be sent to ${email}.`);
    navigate('/login');
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Reset Password</h2>
        <p className="forgot-text">Enter your email to receive a password reset link.</p>
        <form onSubmit={handleSubmit}>
          <input type="email" placeholder="Registered Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required />
          <button type="submit" className="login-button">Send Reset Link</button>
        </form>
        <div className="return-link-container">
            <Link to="/login" className="return-link">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

// --- 5. SIDEBAR NAVIGATION ---

const Sidebar = ({ role }) => {
  const getNavLinks = (role) => {
    switch (role) {
      case 'student':
        return [
          { name: 'Dashboard', path: '' },
          { name: 'My Courses', path: 'courses' },
          { name: 'Assignments', path: 'assignments' },
          { name: 'Tests & Quizzes', path: 'tests' },
          { name: 'Support Tickets', path: 'tickets' },
        ];
      case 'instructor':
        return [
          { name: 'Dashboard', path: '' },
          { name: 'Manage Courses', path: 'manage-courses' },
          { name: 'Grade Assignments', path: 'grading' },
          { name: 'View Tickets', path: 'tickets' },
        ];
      case 'admin':
        return [
          { name: 'Dashboard', path: '' },
          { name: 'User Management', path: 'users' },
          { name: 'System Settings', path: 'settings' },
        ];
      default:
        return [];
    }
  };
  
  const location = useLocation();
  const links = getNavLinks(role);

  return (
    <nav className="app-sidebar">
      <h3>{role.toUpperCase()} Menu</h3>
      <ul>
        {links.map((link) => (
          <li key={link.name}>
            <Link 
              to={link.path} 
              className={location.pathname.endsWith(`/${link.path}`) || (link.path === '' && location.pathname.endsWith(`/${role}`)) ? 'active' : ''}
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

// --- 6. HELPER COMPONENTS ---

const DashboardCard = ({ title, value, icon, linkTo, color }) => (
    <Link to={linkTo} className="dashboard-kpi-card" style={{ borderLeftColor: color }}>
        <span className="kpi-icon" style={{ backgroundColor: color }}>{icon}</span>
        <div className="kpi-details">
            <p className="kpi-title">{title}</p>
            <span className="kpi-value">{value}</span>
        </div>
    </Link>
);


// --- 7. PAGE COMPONENTS (Content) ---

// --- Professional Student Dashboard ---
const StudentDashboard = () => (
    <div className="dashboard-content">
        <h3>Welcome Back! 👋</h3>
        <p className="dashboard-greeting">You have <strong>{MOCK_DASHBOARD_DATA.pendingAssignments} tasks</strong> and <strong>{MOCK_DASHBOARD_DATA.upcomingTests} upcoming exam</strong>. Let's get learning!</p>

        {/* KPI Cards (Key Stats) */}
        <div className="kpi-cards-container">
            <DashboardCard 
                title="Courses Enrolled" 
                value={MOCK_DASHBOARD_DATA.totalCourses} 
                icon="📚" 
                linkTo="/student/courses"
                color="#4f46e5"
            />
            <DashboardCard 
                title="Pending Assignments" 
                value={MOCK_DASHBOARD_DATA.pendingAssignments} 
                icon="📝" 
                linkTo="/student/assignments"
                color="#f97316"
            />
            <DashboardCard 
                title="Upcoming Tests" 
                value={MOCK_DASHBOARD_DATA.upcomingTests} 
                icon="⏰" 
                linkTo="/student/tests"
                color="#ef4444"
            />
        </div>

        {/* Recent Activity List */}
        <h4 className="section-title">Recent Activity & Deadlines</h4>
        <div className="activity-list-container">
            {MOCK_DASHBOARD_DATA.recentActivity.map((activity, index) => (
                <div key={index} className={`activity-item activity-item-${activity.status.toLowerCase().replace(' ', '-')}`}>
                    <span className="activity-icon">{activity.icon}</span>
                    <div className="activity-details">
                        <p className="activity-title">{activity.title}</p>
                        <span className="activity-type">{activity.type}</span>
                    </div>
                    <div className="activity-meta">
                        <span className="activity-date">{activity.date}</span>
                        <span className="activity-status">{activity.status}</span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// --- Other Dashboards (Simplified) ---
const InstructorDashboard = () => ( <div className="dashboard-content"> <h3>Hello, Instructor! 🧑‍🏫</h3> <p>Manage courses, grade submissions, and respond to student tickets.</p> </div> );
const AdminDashboard = () => ( <div className="dashboard-content"> <h3>Hello, Administrator! ⚙️</h3> <p>System overview: User management, site settings, and analytics.</p> </div> );

// --- Course List Page ---
const CoursesPage = () => (
    <div className="page-content">
        <h3>📚 My Enrolled Courses</h3>
        <p>Your learning journey starts here. Click a course to view modules and assignments.</p>
        
        <div className="course-list-container">
            {MOCK_COURSES.map(course => (
                <div key={course.id} className="course-card">
                    <h4>{course.title}</h4>
                    <p>Instructor: {course.instructor}</p>
                    <div className="progress-bar-container">
                        <div className="progress-bar-fill" style={{ width: `${course.progress}%` }}></div>
                    </div>
                    <span>Progress: {course.progress}%</span>
                    <Link to={`/student/courses/${course.id}`} className="view-course-button">
                        View Course
                    </Link>
                </div>
            ))}
        </div>
    </div>
);

// --- Course Detail Page ---
const CourseDetailPage = () => {
    const { courseId } = useParams();
    const courseData = MOCK_COURSE_CONTENT[courseId] || { title: 'Course Not Found', content: [] };
    const navigate = useNavigate();
    
    return (
        <div className="page-content">
            <button onClick={() => navigate(-1)} className="back-button">← Back to All Courses</button>
            <h3 style={{marginTop: '15px'}}>📖 {courseData.title} ({courseId})</h3>
            
            {/* Image Placeholder for Professional Look */}
            <div className="image-placeholder">
                [Placeholder: Replace this with your actual Course Banner Image]
            </div>
            
            <p>Here is your structured course content:</p>
            
            <div className="module-list">
                {courseData.content.map((item, index) => (
                    <div key={item.id} className={`module-item module-item-${item.type}`}>
                        <span>{index + 1}.</span>
                        <span className="module-type-tag">{item.type.toUpperCase()}</span>
                        <span className="module-title">{item.title}</span>
                        {item.status && <span className="module-status">({item.status})</span>}
                        <Link to={`#${item.id}`} className="module-action-link">
                            {item.type === 'video' ? 'Watch' : 'Start'}
                        </Link>
                    </div>
                ))}
            </div>
            
        </div>
    );
};

// --- Assignments Page (Detailed List) ---
const AssignmentsPage = () => (
    <div className="page-content">
        <h3>📝 Assignments</h3>
        <p>View the status of your assignments, submit new work, and check your grades.</p>
        
        <div className="feature-list-container">
            {MOCK_ASSIGNMENTS.map(assignment => (
                <div key={assignment.id} className="feature-item">
                    <div className="item-details">
                        <h4>{assignment.title}</h4>
                        <p className="item-meta">Course: {assignment.course} | Due: {assignment.dueDate}</p>
                    </div>
                    <div className="item-status-action">
                        <span className={`status-tag status-${assignment.status.toLowerCase()}`}>
                            {assignment.score ? `Score: ${assignment.score}` : assignment.status}
                        </span>
                        {/* LINK to the new detail page */}
                        <Link 
                            to={`/student/assignments/${assignment.id}`} 
                            className={`action-button action-${assignment.status.toLowerCase()}`}
                        >
                            {assignment.status === 'Pending' ? 'Submit Work' : 'View Details'}
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// --- Assignment Submission Detail Page ---
const AssignmentDetailPage = () => {
    const navigate = useNavigate();
    const [submission, setSubmission] = useState(MOCK_SINGLE_ASSIGNMENT.submissionStatus);
    const [file, setFile] = useState(null);

    const handleFileUpload = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (file) {
            setSubmission('Submitted');
            alert(`File "${file.name}" submitted successfully!`);
        } else {
            alert('Please select a file to submit.');
        }
    };

    return (
        <div className="page-content">
            <button onClick={() => navigate('/student/assignments')} className="back-button">
                ← Back to Assignments List
            </button>
            <h3 style={{ marginTop: '15px' }}>{MOCK_SINGLE_ASSIGNMENT.title}</h3>
            
            <div className="assignment-details-grid">
                <div className="detail-item">
                    <strong>Course:</strong> <span>{MOCK_SINGLE_ASSIGNMENT.course}</span>
                </div>
                <div className="detail-item">
                    <strong>Due Date:</strong> <span>{MOCK_SINGLE_ASSIGNMENT.dueDate}</span>
                </div>
                <div className="detail-item">
                    <strong>Max Score:</strong> <span>{MOCK_SINGLE_ASSIGNMENT.maxScore} points</span>
                </div>
                <div className="detail-item">
                    <strong>Your Status:</strong> 
                    <span className={`status-tag status-${submission.toLowerCase()}`}>{submission}</span>
                </div>
            </div>

            <div className="assignment-instructions">
                <h4>Instructions</h4>
                <p>{MOCK_SINGLE_ASSIGNMENT.instructions}</p>
            </div>

            {/* Submission Form Area */}
            {submission === 'Pending' && (
                <div className="submission-box">
                    <h4>Submit Your Work</h4>
                    <form onSubmit={handleSubmit}>
                        <input
                            type="file"
                            onChange={handleFileUpload}
                            className="file-input"
                            required
                        />
                        <button type="submit" className="submission-button" disabled={!file}>
                            {file ? `Submit: ${file.name}` : 'Select File'}
                        </button>
                    </form>
                </div>
            )}
            
            {(submission === 'Submitted' || submission === 'Graded') && (
                <div className="submission-review">
                    <h4>Submission History</h4>
                    <p>Your work was successfully submitted. Thank you!</p>
                </div>
            )}
        </div>
    );
};


// --- Tests & Quizzes Page (Detailed List) ---
const TestsPage = () => (
    <div className="page-content">
        <h3>✅ Tests & Quizzes</h3>
        <p>Prepare for upcoming exams or review scores from past assessments.</p>
        
        <div className="feature-list-container">
            {MOCK_TESTS.map(test => (
                <div key={test.id} className="feature-item">
                    <div className="item-details">
                        <h4>{test.title}</h4>
                        <p className="item-meta">Course: {test.course} | Duration: {test.duration}</p>
                    </div>
                    <div className="item-status-action">
                        <span className={`status-tag status-${test.status.toLowerCase()}`}>
                            {test.score ? `Score: ${test.score}` : test.status}
                        </span>
                        {/* LINK to the new test taking page for Upcoming tests */}
                        <Link 
                            to={test.status === 'Upcoming' ? `/student/tests/${test.id}` : '#'} 
                            className={`action-button action-${test.status.toLowerCase()}`}
                            style={test.status === 'Completed' ? { pointerEvents: 'none' } : {}} 
                        >
                            {test.status === 'Upcoming' ? 'Start Test' : 'Review'}
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// --- Test Taking Interface ---
const TestTakingPage = () => {
    const navigate = useNavigate();
    const [answers, setAnswers] = useState(MOCK_TEST_QUESTIONS.map(q => ({ id: q.id, type: q.type, value: q.answer })));
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
    const activeQuestion = MOCK_TEST_QUESTIONS[activeQuestionIndex];
    const totalQuestions = MOCK_TEST_QUESTIONS.length;

    const handleAnswerChange = (e) => {
        const newAnswers = [...answers];
        newAnswers[activeQuestionIndex].value = e.target.value;
        setAnswers(newAnswers);
    };

    const handleNavigation = (index) => {
        if (index >= 0 && index < totalQuestions) {
            setActiveQuestionIndex(index);
        }
    };

    const handleSubmitTest = () => {
        if (window.confirm("Are you sure you want to submit your test? This action cannot be undone.")) {
            alert("Test submitted successfully! Results will be available soon.");
            navigate('/student/tests', { replace: true });
        }
    };

    const renderQuestionInput = (question) => {
        const currentValue = answers[activeQuestionIndex].value || '';
        switch (question.type) {
            case 'multiple-choice':
                return (
                    <div className="question-options">
                        {question.options.map((option, index) => (
                            <label key={index} className="option-label">
                                <input
                                    type="radio"
                                    name={`question-${question.id}`}
                                    value={option}
                                    checked={currentValue === option}
                                    onChange={handleAnswerChange}
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );
            case 'fill-in':
                return (
                    <input
                        type="text"
                        value={currentValue}
                        onChange={handleAnswerChange}
                        placeholder="Type your answer here..."
                        className="fill-in-input"
                    />
                );
            case 'true-false':
                return (
                    <div className="question-options">
                        <label className="option-label">
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                value="True"
                                checked={currentValue === "True"}
                                onChange={handleAnswerChange}
                            />
                            True
                        </label>
                        <label className="option-label">
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                value="False"
                                checked={currentValue === "False"}
                                onChange={handleAnswerChange}
                            />
                            False
                        </label>
                    </div>
                );
            default:
                return <p>Unsupported question type.</p>;
        }
    };

    return (
        <div className="test-interface">
            <div className="test-header">
                <h3>Quiz: HTML & CSS Basics</h3>
                <div className="timer-display">
                    ⏰ Time Remaining: **28:45** (Mock Timer)
                </div>
            </div>

            <div className="question-content-area">
                <div className="question-navigation-panel">
                    <h4>Questions</h4>
                    <div className="question-pills">
                        {MOCK_TEST_QUESTIONS.map((q, index) => (
                            <button
                                key={q.id}
                                className={`question-pill ${index === activeQuestionIndex ? 'active' : ''} ${answers[index].value ? 'answered' : ''}`}
                                onClick={() => handleNavigation(index)}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="question-card">
                    <p className="question-number">Question {activeQuestionIndex + 1} of {totalQuestions}</p>
                    <h4 className="question-text">{activeQuestion.text}</h4>
                    
                    <div className="question-input-area">
                        {renderQuestionInput(activeQuestion)}
                    </div>

                    <div className="question-controls">
                        <button 
                            onClick={() => handleNavigation(activeQuestionIndex - 1)} 
                            disabled={activeQuestionIndex === 0}
                            className="nav-button prev-button"
                        >
                            ← Previous
                        </button>
                        {activeQuestionIndex < totalQuestions - 1 ? (
                            <button 
                                onClick={() => handleNavigation(activeQuestionIndex + 1)} 
                                className="nav-button next-button"
                            >
                                Next →
                            </button>
                        ) : (
                            <button 
                                onClick={handleSubmitTest} 
                                className="nav-button submit-button"
                            >
                                Submit Test
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Support Tickets Page (Detailed) ---
const TicketsPage = () => (
    <div className="page-content">
        <h3>💬 Support Tickets</h3>
        <p>Need help? Submit a new ticket or check the status of your existing requests.</p>

        <button className="new-ticket-button">+ New Support Ticket</button>
        
        <div className="feature-list-container" style={{ marginTop: '20px' }}>
            {MOCK_TICKETS.map(ticket => (
                <div key={ticket.id} className="feature-item">
                    <div className="item-details">
                        <h4>Ticket #{ticket.id}: {ticket.subject}</h4>
                        <p className="item-meta">Opened: {ticket.date}</p>
                    </div>
                    <div className="item-status-action">
                        <span className={`status-tag status-${ticket.status.toLowerCase()}`}>
                            {ticket.status}
                        </span>
                        <button className="action-button action-view">
                            View Details
                        </button>
                    </div>
                </div>
            ))}
        </div>
    </div>
);


// --- 8. MAIN APP COMPONENT (Routing Logic) ---

const App = () => {
  const [role, setRole] = useState(null); 

  const handleLogin = (newRole) => {
    setRole(newRole);
  };

  const handleLogout = () => {
    setRole(null);
  };

  const authContextValue = { 
    role, 
    login: handleLogin, 
    logout: handleLogout 
  };

  return (
    <BrowserRouter>
      <AuthContext.Provider value={authContextValue}>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          
          {/* -------------------- Protected Routes (Student) -------------------- */}
          <Route path="/student" element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<CoursesPage />} /> 
            <Route path="courses/:courseId" element={<CourseDetailPage />} /> 
            <Route path="assignments" element={<AssignmentsPage />} /> 
            <Route path="assignments/:assignmentId" element={<AssignmentDetailPage />} /> 
            <Route path="tests" element={<TestsPage />} />
            <Route path="tests/:testId" element={<TestTakingPage />} /> {/* NEW TEST ROUTE */}
            <Route path="tickets" element={<TicketsPage />} />
          </Route>

          {/* -------------------- Protected Routes (Instructor) -------------------- */}
          <Route path="/instructor" element={<ProtectedRoute allowedRoles={['instructor']} />}>
            <Route index element={<InstructorDashboard />} /> 
            <Route path="manage-courses" element={<CoursesPage />} />
            <Route path="grading" element={<AssignmentsPage />} />
            <Route path="tickets" element={<TicketsPage />} />
          </Route>

          {/* -------------------- Protected Routes (Admin) -------------------- */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AssignmentsPage />} /> 
            <Route path="settings" element={<TestsPage />} /> 
          </Route>

          {/* Root Route: Redirect to dashboard if logged in, or to login page */}
          <Route path="/" element={
            role ? <Navigate to={`/${role}`} replace /> : <Navigate to="/login" replace />
          } />

          {/* 404 Fallback */}
          <Route path="*" element={<div className="not-found">404 Not Found</div>} />
        </Routes>
      </AuthContext.Provider>
    </BrowserRouter>
  );
};

export default App;