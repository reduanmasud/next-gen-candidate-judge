import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface AdminDashboardProps {
    stats: {
        totalUsers: number;
        totalTasks: number;
        totalSubmissions: number;
    };
    taskStats: {
        total: number;
        active: number;
        inactive: number;
    };
    recentActivity: Array<{
        id: number;
        user_name: string;
        user_email: string;
        task_title: string;
        status: string;
        status_value: string;
        score: number | null;
        max_score: number;
        started_at: string;
        completed_at: string | null;
    }>;
}

const getStatusBadgeVariant = (status: string) => {
    switch (status) {
        case 'completed':
        case 'done':
            return 'default';
        case 'running':
        case 'started':
        case 'evaluating':
            return 'secondary';
        case 'failed':
        case 'attempted_failed':
        case 'terminated':
            return 'destructive';
        default:
            return 'outline';
    }
};

export default function AdminDashboard({ stats, taskStats, recentActivity }: AdminDashboardProps) {
    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                        <p className="text-xs text-muted-foreground">Registered candidates</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <rect width="20" height="14" x="2" y="5" rx="2" />
                            <path d="M2 10h20" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalTasks}</div>
                        <p className="text-xs text-muted-foreground">
                            {taskStats.active} active, {taskStats.inactive} inactive
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalSubmissions}</div>
                        <p className="text-xs text-muted-foreground">All time submissions</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity Table */}
            <Card className="flex-1">
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest submissions from all candidates</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Candidate</TableHead>
                                <TableHead>Task</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Started</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentActivity.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        No recent activity
                                    </TableCell>
                                </TableRow>
                            ) : (
                                recentActivity.map((activity) => (
                                    <TableRow key={activity.id}>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{activity.user_name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {activity.user_email}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{activity.task_title}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(activity.status_value)}>
                                                {activity.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {activity.score !== null
                                                ? `${activity.score}/${activity.max_score}`
                                                : '-'}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(activity.started_at), {
                                                addSuffix: true,
                                            })}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
