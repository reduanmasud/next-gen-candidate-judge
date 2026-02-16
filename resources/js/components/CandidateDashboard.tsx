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
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow } from 'date-fns';

interface CandidateDashboardProps {
    stats: {
        totalTasks: number;
        remainingTasks: number;
        completedTasks: number;
        lockedTasks: number;
        inProgressTasks: number;
        totalScore: number;
        completionPercentage: number;
    };
    recentSubmissions: Array<{
        id: number;
        task_title: string;
        status: string;
        status_value: string;
        score: number | null;
        max_score: number;
        started_at: string;
        completed_at: string | null;
        submission_count: number;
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

export default function CandidateDashboard({ stats, recentSubmissions }: CandidateDashboardProps) {
    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Remaining Tasks</CardTitle>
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
                        <div className="text-2xl font-bold">{stats.remainingTasks}</div>
                        <p className="text-xs text-muted-foreground">Tasks not yet completed</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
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
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.completedTasks}</div>
                        <p className="text-xs text-muted-foreground">Tasks completed</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Failed / Locked</CardTitle>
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
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.lockedTasks}</div>
                        <p className="text-xs text-muted-foreground">Tasks locked (max attempts)</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Score</CardTitle>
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
                            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalScore}</div>
                        <p className="text-xs text-muted-foreground">Points earned</p>
                    </CardContent>
                </Card>
            </div>

            {/* Progress Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Overall Progress</CardTitle>
                    <CardDescription>Your completion rate across all tasks</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Completion</span>
                            <span className="font-medium">{stats.completionPercentage}%</span>
                        </div>
                        <Progress value={stats.completionPercentage} className="h-2" />
                    </div>
                </CardContent>
            </Card>

            {/* Recent Submissions Table */}
            <Card className="flex-1">
                <CardHeader>
                    <CardTitle>Recent Submissions</CardTitle>
                    <CardDescription>Your latest task attempts and their results</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Task</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Attempts</TableHead>
                                <TableHead>Started</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentSubmissions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        No submissions yet
                                    </TableCell>
                                </TableRow>
                            ) : (
                                recentSubmissions.map((submission) => (
                                    <TableRow key={submission.id}>
                                        <TableCell className="font-medium">{submission.task_title}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(submission.status_value)}>
                                                {submission.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {submission.score !== null
                                                ? `${submission.score}/${submission.max_score}`
                                                : '-'}
                                        </TableCell>
                                        <TableCell>{submission.submission_count}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(submission.started_at), {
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
