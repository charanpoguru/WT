function DocumentCard({ document, onView, onDelete, onDownload, role = 'student' }) {
    const statusColors = {
        'pending': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        'verified': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        'rejected': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        'uploaded': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    };

    const statusIcon = {
        'pending': 'icon-clock',
        'verified': 'icon-check-circle',
        'rejected': 'icon-x-circle',
        'uploaded': 'icon-file-check'
    };

    const getDocumentIcon = (type) => {
        switch(type?.toLowerCase()) {
            case 'id card': return 'icon-id-badge';
            case 'fee clearance': return 'icon-receipt';
            case 'library clearance': return 'icon-book-open';
            case 'bonafide certificate': return 'icon-certificate';
            default: return 'icon-file';
        }
    };

    return (
        <div className="card p-5 hover:shadow-md hover:border-indigo-400/50 dark:hover:border-indigo-500/50 transition-all group">
            <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-lg ${
                    document.status === 'verified' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                    document.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                    'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                }`}>
                    <div className={getDocumentIcon(document.type)}></div>
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{document.type}</h4>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap flex items-center gap-1 ${statusColors[document.status]}`}>
                            <div className={`${statusIcon[document.status]} text-xs`}></div>
                            {document.status?.charAt(0).toUpperCase() + document.status?.slice(1)}
                        </span>
                    </div>

                    {document.fileName && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{document.fileName}</p>
                    )}
                    {document.date && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Uploaded: {document.date}</p>
                    )}
                    {document.comments && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 italic">{document.comments}</p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                {onView && (
                    <button 
                        onClick={() => onView(document)}
                        className="btn btn-outline py-1.5 px-3 text-xs flex-1"
                    >
                        <div className="icon-eye text-sm"></div>
                        View
                    </button>
                )}
                {onDownload && (
                    <button 
                        onClick={() => onDownload(document)}
                        className="btn btn-outline py-1.5 px-3 text-xs flex-1"
                    >
                        <div className="icon-download text-sm"></div>
                        Download
                    </button>
                )}
                {onDelete && role === 'student' && (
                    <button 
                        onClick={() => onDelete(document)}
                        className="btn py-1.5 px-3 text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-700/30 flex-1"
                    >
                        <div className="icon-trash-2 text-sm"></div>
                        Delete
                    </button>
                )}
                {role === 'faculty' && document.status === 'pending' && (
                    <>
                        <button 
                            className="btn py-1.5 px-3 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 border border-green-200 dark:border-green-700/30 flex-1"
                        >
                            <div className="icon-check text-sm"></div>
                            Verify
                        </button>
                        <button 
                            className="btn py-1.5 px-3 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-700/30 flex-1"
                        >
                            <div className="icon-x text-sm"></div>
                            Reject
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
