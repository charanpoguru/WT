function Sidebar({ role = 'student', activePage, onNavigate, mobileOpen, onClose, currentUser }) {
    const { theme } = useTheme();
    const user = currentUser || {};

    const menuItems = role === 'student' ? [
        { id: 'dashboard', label: 'Dashboard', icon: 'icon-layout-dashboard' },
        { id: 'profile', label: 'My Profile', icon: 'icon-user' },
        { id: 'documents', label: 'Upload Documents', icon: 'icon-file-text' },
        { id: 'request', label: 'Create Request', icon: 'icon-send' },
        { id: 'history', label: 'Request History', icon: 'icon-history' },
        { id: 'change-password', label: 'Change Password', icon: 'icon-lock', action: 'redirect', url: 'forgot-password.html' }
    ] : [
        { id: 'dashboard', label: 'Dashboard', icon: 'icon-layout-dashboard' },
        { id: 'requests', label: 'Requests', icon: 'icon-inbox' },
        { id: 'students', label: 'Students', icon: 'icon-users' },
        { id: 'profile', label: 'Profile', icon: 'icon-user' },
        { id: 'change-password', label: 'Change Password', icon: 'icon-lock', action: 'redirect', url: 'forgot-password.html' }
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {mobileOpen && (
                <div 
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden animate-fade-in" 
                    onClick={onClose}
                ></div>
            )}
            
            <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 z-50 transform transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 shadow-2xl md:shadow-none flex flex-col`}>
                
                {/* Logo Area */}
                <div className="h-20 px-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href='index.html'}>
                        <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                            <div className="icon-graduation-cap text-lg"></div>
                        </div>
                        <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">CampusTC</span>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <div className="icon-x text-xl"></div>
                    </button>
                </div>

                {/* Navigation Items */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5 custom-scrollbar">
                    {menuItems.map(item => (
                        <button 
                            key={item.id}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium ${
                                activePage === item.id 
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-indigo-600 dark:hover:text-indigo-300'
                            }`}
                            onClick={() => {
                                if (item.action === 'redirect' && item.url) {
                                    window.location.href = item.url;
                                } else {
                                    onNavigate(item.id);
                                    if(mobileOpen) onClose();
                                }
                            }}
                        >
                            <div className={`${item.icon} text-lg ${activePage === item.id ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-300'} transition-colors`}></div>
                            <span className="flex-1 text-left">{item.label}</span>
                            {activePage === item.id && (
                                <div className="icon-chevron-right text-white/50 text-base"></div>
                            )}
                        </button>
                    ))}
                </div>

                {/* User Footer */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 shrink-0">
                    <div className="flex items-center gap-3 mb-4 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-600">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center border-2 border-white dark:border-slate-600 shadow-sm shrink-0">
                            <div className="icon-user text-indigo-600 dark:text-indigo-400"></div>
                        </div>
                        <div className="overflow-hidden">
                            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name || 'User'}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{role === 'student' ? user?.dept || 'Department' : user?.dept || 'Faculty'}</div>
                        </div>
                    </div>
                    <a href="index.html" className="flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors text-sm font-medium w-full justify-center border border-red-100 dark:border-red-900/30 hover:shadow-sm">
                        <div className="icon-log-out text-base"></div>
                        Sign Out
                    </a>
                </div>
            </aside>
        </>
    );
}