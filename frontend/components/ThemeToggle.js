function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-colors duration-200 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Toggle Theme"
        >
            {theme === 'dark' ? (
                <div className="icon-sun text-xl text-amber-400"></div>
            ) : (
                <div className="icon-moon text-xl text-indigo-600"></div>
            )}
        </button>
    );
}