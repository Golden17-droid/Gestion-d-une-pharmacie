import { cn } from '../../utils/cn';

export default function StatCard({ title, value, icon: Icon, color = "blue", trend }) {
    const colorStyles = {
        blue: "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
        green: "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400",
        red: "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400",
        yellow: "bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
                    {trend !== undefined && (
                        <p className={cn("text-xs font-medium mt-2", trend > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                            {trend > 0 ? "+" : ""}{trend}% par rapport au mois dernier
                        </p>
                    )}
                </div>
                <div className={cn("p-3 rounded-lg", colorStyles[color])}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
}
