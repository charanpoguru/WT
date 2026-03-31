function StatCard({ title, value, icon, color, subtext }) {
    // Map color names to Tailwind classes dynamically-ish
    const colorClasses = {
        indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
        green: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
        amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
        red: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
        blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    };

    const iconBgClass = colorClasses[color] || colorClasses.indigo;

    return (
        <div className="card p-6 flex items-start justify-between hover:shadow-md transition-shadow dark:bg-slate-800 dark:border-slate-700">
            <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
                {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
            </div>
            <div className={`p-3 rounded-xl ${iconBgClass}`}>
                <div className={`${icon} text-xl`}></div>
            </div>
        </div>
    );
}