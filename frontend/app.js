// Important: DO NOT remove this `ErrorBoundary` component.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Something went wrong</h1>
            <p className="text-gray-600 dark:text-slate-400 mb-4">We're sorry, but something unexpected happened.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  try {
    return (
      <div className="min-h-screen" data-name="app" data-file="app.js">
        <Navbar transparent={true} />
        
        {/* Hero Section */}
        <section className="relative h-[650px] flex items-center justify-center text-center px-4 overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <img 
                    src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1600&auto=format&fit=crop" 
                    alt="University Campus" 
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/95 via-indigo-900/80 to-blue-900/90 dark:from-slate-950/95 dark:via-slate-900/90 dark:to-slate-950/95"></div>
            </div>

            <div className="relative z-10 max-w-4xl mx-auto text-white mt-16 animate-fade-in-up">
                <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/30 backdrop-blur-md border border-indigo-400/30 text-indigo-100 font-medium text-sm mb-6 shadow-lg">
                    ✨ Digital Campus Initiative
                </div>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
                    Streamline Your <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-blue-200">Transfer Certificate</span> Process
                </h1>
                <p className="text-lg md:text-xl text-indigo-100/90 mb-10 max-w-2xl mx-auto leading-relaxed">
                    A unified portal for students and faculty to manage, track, and approve TC requests efficiently. No more paperwork, no more waiting in lines.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a href="login.html" className="btn bg-white text-indigo-900 hover:bg-indigo-50 px-8 py-3.5 text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto font-bold border-0">
                        Student Login
                    </a>
                    <a href="login.html" className="btn bg-white/10 backdrop-blur-md text-white hover:bg-white/20 px-8 py-3.5 text-lg shadow-lg w-full sm:w-auto border border-white/20">
                        Faculty Login
                    </a>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Why use the Digital TC System?</h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Our platform simplifies the administrative workflow, making certificate issuance faster and more transparent for everyone.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="card hover:shadow-lg transition-all dark:bg-slate-800 dark:border-slate-700">
                        <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6">
                            <div className="icon-file-text text-2xl text-indigo-600 dark:text-indigo-400"></div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Digital Applications</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            Submit your TC request from anywhere. Upload necessary documents directly through the secure student portal.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="card hover:shadow-lg transition-all dark:bg-slate-800 dark:border-slate-700">
                        <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-6">
                            <div className="icon-chart-bar text-2xl text-blue-600 dark:text-blue-400"></div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Real-time Tracking</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            Track your application status at every step. Know exactly which department is reviewing your request.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="card hover:shadow-lg transition-all dark:bg-slate-800 dark:border-slate-700">
                        <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-6">
                            <div className="icon-shield-check text-2xl text-green-600 dark:text-green-400"></div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Secure Verification</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            Faculty members can securely view and verify documents with a single click, ensuring authenticity.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        {/* Role Overview Section */}
        <section className="py-24 bg-white dark:bg-slate-800 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <div className="order-2 md:order-1 relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                        <img 
                            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop" 
                            alt="Student studying" 
                            className="relative rounded-2xl shadow-2xl w-full"
                        />
                    </div>
                    <div className="order-1 md:order-2">
                        <div className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-sm font-medium mb-4">For Students</div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Seamless Experience for Students</h2>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="mt-1 icon-circle-check text-green-500"></div>
                                <span className="text-slate-600 dark:text-slate-300">Easy profile management and editing</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 icon-circle-check text-green-500"></div>
                                <span className="text-slate-600 dark:text-slate-300">Direct document upload (ID, No-Dues, etc.)</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 icon-circle-check text-green-500"></div>
                                <span className="text-slate-600 dark:text-slate-300">Visual progress bar for approval status</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 icon-circle-check text-green-500"></div>
                                <span className="text-slate-600 dark:text-slate-300">Instant notifications on approval or rejection</span>
                            </li>
                        </ul>
                        <a href="login.html" className="mt-8 btn btn-outline inline-flex dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                            Go to Student Portal
                            <div className="icon-arrow-right"></div>
                        </a>
                    </div>
                </div>
            </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 py-12 border-t border-slate-800 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-6 md:mb-0">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="icon-graduation-cap text-2xl text-white"></div>
                            <span className="text-xl font-bold text-white">CampusTC</span>
                        </div>
                        <p className="text-sm text-slate-400">Simplifying academic administration.</p>
                    </div>
                    <div className="flex flex-col md:flex-row gap-8 items-center">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Contact Support</a>
                    </div>
                </div>
                <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm text-slate-500">
                    &copy; 2026 Campus TC Approval System. All rights reserved.
                </div>
            </div>
        </footer>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <ThemeProvider>
        <App />
    </ThemeProvider>
  </ErrorBoundary>
);