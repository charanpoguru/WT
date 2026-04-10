function LoginApp() {
    const [activeTab, setActiveTab] = React.useState('student');
    const [isLoading, setIsLoading] = React.useState(false);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [showPassword, setShowPassword] = React.useState(false);
    const [googleAuthError, setGoogleAuthError] = React.useState(null);
    const GOOGLE_CLIENT_ID = window.GOOGLE_CLIENT_ID || "590962739855-vb0mq487khqe96nriqkqd31tk2cv22lq.apps.googleusercontent.com";

    React.useEffect(() => {
        // Google OAuth initialization - gracefully fails in demo mode
        const initializeGoogle = () => {
            const google = window.google;
            if (!google || !GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID") {
                console.log('Google OAuth not available - using demo email/password login');
                return false;
            }

            try {
                google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: async (response) => {
                        try {
                            setGoogleAuthError(null);
                            const credential = response.credential;
                            const payload = JSON.parse(atob(credential.split('.')[1] || ''));
                            const emailFromGoogle = payload.email;
                            if (!emailFromGoogle) {
                                setGoogleAuthError('Google login failed: no email found.');
                                return;
                            }
                            setIsLoading(true);
                            const user = await loginUser(activeTab, emailFromGoogle, 'password');
                            // Redirect based on the user's actual role from the backend, not the activeTab
                            if (user.role === 'faculty') {
                                window.location.href = 'faculty-dashboard.html';
                            } else {
                                window.location.href = 'student-dashboard.html';
                            }
                        } catch (err) {
                            console.error('Google login failed', err);
                            setGoogleAuthError('Google login failed. Please try again.');
                        } finally {
                            setIsLoading(false);
                        }
                    },
                });

                // Render the button
                const container = document.getElementById('googleSignInDiv');
                if (container) {
                    // Clear the container first
                    container.innerHTML = '';
                    google.accounts.id.renderButton(container, {
                        theme: 'outline',
                        size: 'large',
                        width: '100%',
                        text: 'signin_with',
                        locale: 'en'
                    });
                }
                return true;
            } catch (err) {
                console.error('Failed to initialize Google Auth:', err);
                return false;
            }
        };

        // Try to initialize immediately
        if (!initializeGoogle()) {
            // If Google isn't ready, retry with a delay
            let retries = 0;
            const maxRetries = 10;
            const retryInterval = setInterval(() => {
                if (initializeGoogle() || retries >= maxRetries) {
                    clearInterval(retryInterval);
                }
                retries++;
            }, 200);

            return () => clearInterval(retryInterval);
        }
    }, [activeTab]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const user = await loginUser(
                activeTab,
                email || (activeTab === 'student' ? 'r220xxx@rguktrkv.ac.in' : 'alan.t@univ.edu'),
                password || 'password'
            );
            // Redirect based on the user's actual role from the backend, not the activeTab
            if (user.role === 'faculty') {
                window.location.href = 'faculty-dashboard.html';
            } else {
                window.location.href = 'student-dashboard.html';
            }
        } catch (error) {
            console.error('Login failed', error);
            alert(error?.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLoginFallback = async () => {
        setIsLoading(true);
        try {
            if (!email) {
                alert('Please enter your Gmail address first.');
                return;
            }
            const domain = email.split('@')[1];
            if (domain !== 'gmail.com') {
                alert('Google login requires a gmail.com address.');
                return;
            }
            const user = await loginUser(activeTab, email, 'password');
            // Redirect based on the user's actual role from the backend, not the activeTab
            if (user.role === 'faculty') {
                window.location.href = 'faculty-dashboard.html';
            } else {
                window.location.href = 'student-dashboard.html';
            }
        } catch (error) {
            console.error('Google login failed', error);
            alert(error?.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300" data-name="login-page">
            
            {/* Ambient Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[700px] h-[700px] bg-indigo-500/20 rounded-full blur-[120px] opacity-40 dark:opacity-20"></div>
                <div className="absolute -bottom-[20%] -right-[10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[100px] opacity-40 dark:opacity-20"></div>
            </div>

            {/* Top Right Theme Toggle */}
            <div className="absolute top-6 right-6 z-20">
                <ThemeToggle />
            </div>

            {/* Main Card */}
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 relative z-10 overflow-hidden animate-fade-in-up">
                
                {/* Header Section */}
                <div className="text-center pt-8 pb-6 px-8">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 mx-auto mb-6 transform rotate-3 hover:rotate-6 transition-transform duration-300">
                        <div className="icon-graduation-cap text-3xl"></div>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        Sign in to the <span className="text-indigo-600 dark:text-indigo-400 font-semibold">CampusTC</span> Portal
                    </p>
                </div>

                {/* Role Toggles */}
                <div className="px-8 mb-6">
                    <div className="relative bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex">
                        {/* Animated slider background could be implemented here, but simple toggle is safer for React-only without external libs */}
                        <button 
                            type="button"
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                                activeTab === 'student' 
                                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-600' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                            onClick={() => setActiveTab('student')}
                        >
                            <div className="icon-user text-base"></div>
                            Student
                        </button>
                        <button 
                            type="button"
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                                activeTab === 'faculty' 
                                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-600' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                            onClick={() => setActiveTab('faculty')}
                        >
                            <div className="icon-briefcase text-base"></div>
                            Faculty
                        </button>
                    </div>
                </div>

                {/* Form Section */}
                <div className="px-8 pb-8">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                                {activeTab === 'student' ? 'Student Email' : 'Faculty Email'}
                            </label>
                            <div className="relative group">
                                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                    <div className="icon-mail text-lg"></div>
                                </div>
                                <input 
                                    type="text" 
                                    className="input-field pl-10 py-3 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800" 
                                    placeholder={activeTab === 'student' ? "e.g. r220xxx@rguktrkv.ac.in" : "e.g. alan.t@univ.edu"}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required 
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center pl-1 pr-1">
                                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
                                {email && email.trim() ? (
                                    <a href="change-password.html" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer transition-colors">Forgot?</a>
                                ) : (
                                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 cursor-not-allowed">Forgot?</span>
                                )}
                            </div>
                            <div className="relative group">
                                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                    <div className="icon-lock text-lg"></div>
                                </div>
                                <input 
                                    type={showPassword ? "text" : "password"}
                                    className="input-field pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800" 
                                    placeholder="••••••••" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required 
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none"
                                >
                                    <div className={showPassword ? "icon-eye-off text-lg" : "icon-eye text-lg"}></div>
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className={`w-full py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 ${isLoading ? 'opacity-80 cursor-wait' : ''}`}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <div className="icon-loader animate-spin text-xl"></div>
                                    <span>Signing In...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign In</span>
                                    <div className="icon-arrow-right text-lg"></div>
                                </>
                            )}
                        </button>

                        {/* Forgot Password Link */}
                        <div className="text-center mt-4">
                            {email && email.trim() ? (
                                <a href="change-password.html" className="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium cursor-pointer">
                                    Forgot Password?
                                </a>
                            ) : (
                                <span className="text-sm text-slate-400 dark:text-slate-500 cursor-not-allowed">
                                    Forgot Password?
                                </span>
                            )}
                        </div>
                    </form>

                    {googleAuthError && (
                        <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                            <p className="text-xs text-amber-700 dark:text-amber-300 text-center">{googleAuthError}</p>
                        </div>
                    )}

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 font-medium">Or continue with</span>
                        </div>
                    </div>

                    <div id="googleSignInDiv" className="w-full flex justify-center mb-3"></div>
                </div>
                
                {/* Footer of Card */}
                <div className="bg-slate-50 dark:bg-slate-950/50 py-4 text-center border-t border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Don't have an account? <a href="register.html" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Register Now</a>
                    </p>
                </div>
            </div>

            {/* Simple Footer Links */}
            <div className="absolute bottom-6 left-0 w-full text-center">
                <div className="flex justify-center gap-6 text-xs text-slate-400 dark:text-slate-500">
                    <a href="#" className="hover:text-indigo-500 transition-colors">Help Center</a>
                    <a href="#" className="hover:text-indigo-500 transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-indigo-500 transition-colors">Terms of Service</a>
                </div>
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <ThemeProvider>
        <LoginApp />
    </ThemeProvider>
);