function ApprovalProgress({ stages = [], currentStage = 0 }) {
    const defaultStages = [
        { name: 'Class Advisor', icon: 'icon-user-check' },
        { name: 'HOD', icon: 'icon-briefcase' },
        { name: 'Principal', icon: 'icon-crown' }
    ];

    const displayStages = stages.length > 0 ? stages : defaultStages;
    const progress = ((currentStage) / displayStages.length) * 100;

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-slate-900 dark:text-white">Approval Progress</h3>
                    <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{currentStage} of {displayStages.length}</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            <div className="space-y-3">
                {displayStages.map((stage, index) => {
                    const isCompleted = index < currentStage;
                    const isCurrent = index === currentStage;
                    const isPending = index > currentStage;

                    return (
                        <div key={index} className="flex items-center gap-4">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                                isCompleted 
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 shadow-md shadow-green-500/20' 
                                : isCurrent 
                                ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 shadow-lg shadow-indigo-500/30 scale-110'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500'
                            }`}>
                                {isCompleted ? (
                                    <div className="icon-check text-lg"></div>
                                ) : isCurrent ? (
                                    <div className="icon-loader animate-spin text-lg"></div>
                                ) : (
                                    <span>{index + 1}</span>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className={`font-medium text-sm ${
                                    isCompleted 
                                    ? 'text-slate-900 dark:text-white' 
                                    : isCurrent 
                                    ? 'text-indigo-600 dark:text-indigo-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}>
                                    {stage.name || stage}
                                </p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                    {isCompleted ? '✓ Approved' : isCurrent ? 'Awaiting approval' : 'Pending'}
                                </p>
                            </div>

                            {index < displayStages.length - 1 && (
                                <div className={`w-0.5 h-8 ${isCompleted ? 'bg-green-300 dark:bg-green-700' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
