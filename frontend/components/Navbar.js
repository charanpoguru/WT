function Navbar({ transparent = false }) {
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [isScrolled, setIsScrolled] = React.useState(false);

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`sticky top-0 w-full z-50 transition-all duration-300 ${
            isScrolled || !transparent
            ? 'bg-white backdrop-blur-md border-b border-slate-200 shadow-md' 
            : 'bg-transparent'
        } py-4`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                            <div className="icon-graduation-cap text-xl"></div>
                        </div>
                        <span className={`text-xl font-bold ${transparent ? 'text-lavender' : 'text-slate-900'}`}>CampusTC</span>
                    </div>
                    
                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-8">
                        <a href="index.html" className={`${transparent ? 'text-purple/90 hover:text-purple' : 'text-purple-500 hover:text-purple-600'} font-medium transition-colors`}>Home</a>
                        <a href="#features" className={`${transparent ? 'text-purple/90 hover:text-purple' : 'text-purple-500 hover:text-purple-600'} font-medium transition-colors`}>Features</a>
                        
                        {/* Theme Toggle in Navbar */}
                         <div className={`${transparent ? 'text-white' : 'text-slate-900'}`}>
                             <ThemeToggle />
                         </div>

                        <a href="login.html" className={`btn ${transparent ? 'bg-white text-indigo-600 hover:bg-slate-100 border-0' : 'btn-primary'}`}>
                            Login Portal
                        </a>
                    </div>

                    {/* Mobile Menu Button */}
                    <button 
                        className={`md:hidden ${transparent ? 'text-white' : 'text-slate-900'}`}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <div className={isMenuOpen ? "icon-x text-2xl" : "icon-menu text-2xl"}></div>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-xl p-4 flex flex-col gap-4 animate-fade-in">
                    <a href="index.html" className="text-purple-500 font-medium p-2 hover:bg-purple-50 rounded-lg">Home</a>
                    <a href="#features" className="text-purple-500 font-medium p-2 hover:bg-purple-50 rounded-lg">Features</a>
                    <div className="flex items-center justify-between p-2">
                        <span className="text-purple-500 font-medium">Theme</span>
                        <ThemeToggle />
                    </div>
                    <a href="login.html" className="btn btn-primary w-full justify-center">Login Portal</a>
                </div>
            )}
        </nav>
    );
}