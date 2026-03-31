function RequestCard({ request, onClick, isCompact = false }) {
    const statusColors = {
        'Pending': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        'Approved': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        'Rejected': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    };

    const statusIcon = {
        'Pending': 'icon-clock',
        'Approved': 'icon-circle-check',
        'Rejected': 'icon-x-circle',
        'In Progress': 'icon-loader'
    };

    if (isCompact) {
        return (
            <div 
                className="card p-4 hover:shadow-md hover:border-indigo-400/50 dark:hover:border-indigo-500/50 transition-all cursor-pointer group"
                onClick={onClick}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="font-medium text-slate-900 dark:text-white text-sm">{request.studentName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{request.studentId}</div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap flex items-center gap-1 ${statusColors[request.status]}`}>
                        <div className={`${statusIcon[request.status]} text-xs`}></div>
                        {request.status}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden hover:shadow-lg hover:border-indigo-400/50 dark:hover:border-indigo-500/50 transition-all group cursor-pointer">
            <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-1">{request.studentName}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{request.studentId}</p>
                    </div>
                    <span className={`text-sm px-3 py-1.5 rounded-full font-semibold flex items-center gap-1.5 whitespace-nowrap ${statusColors[request.status]}`}>
                        <div className={`${statusIcon[request.status]} text-base`}></div>
                        {request.status}
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 dark:border-slate-700">
                    <div>
                        <div className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1">Department</div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{request.dept || 'N/A'}</div>
                    </div>
                    <div>
                        <div className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1">Type</div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{request.type || 'TC'}</div>
                    </div>
                </div>

                <div>
                    <div className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-2">Reason</div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{request.reason || 'No reason provided'}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                    <div className="text-xs text-slate-400 dark:text-slate-500">{request.createdAt}</div>
                    <button 
                        onClick={onClick}
                        className="btn btn-outline py-1.5 px-3 text-xs"
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
}
