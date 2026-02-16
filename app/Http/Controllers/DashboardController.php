<?php

namespace App\Http\Controllers;

use App\Enums\AttemptTaskStatus;
use App\Models\Task;
use App\Models\TaskUserLock;
use App\Models\User;
use App\Models\UserTaskAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the dashboard based on user role.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Check if user has admin role
        if ($user->hasRole('admin')) {
            return $this->adminDashboard();
        }

        return $this->candidateDashboard($user);
    }

    /**
     * Get admin dashboard data.
     */
    private function adminDashboard(): Response
    {
        // Get total counts
        $totalUsers = User::count();
        $totalTasks = Task::count();
        $totalSubmissions = UserTaskAttempt::count();
        $activeTasks = Task::where('is_active', true)->count();
        $inactiveTasks = Task::where('is_active', false)->count();

        // Get recent activity (latest 10 submissions)
        $recentActivity = UserTaskAttempt::with(['user:id,name,email', 'task:id,title,score'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($attempt) {
                return [
                    'id' => $attempt->id,
                    'user_name' => $attempt->user->name,
                    'user_email' => $attempt->user->email,
                    'task_title' => $attempt->task->title,
                    'status' => $attempt->status->label(),
                    'status_value' => $attempt->status->value,
                    'score' => $attempt->score,
                    'max_score' => $attempt->task->score,
                    'started_at' => $attempt->started_at,
                    'completed_at' => $attempt->completed_at,
                ];
            });

        // Get task statistics
        $taskStats = [
            'total' => $totalTasks,
            'active' => $activeTasks,
            'inactive' => $inactiveTasks,
        ];

        return Inertia::render('dashboard', [
            'isAdmin' => true,
            'stats' => [
                'totalUsers' => $totalUsers,
                'totalTasks' => $totalTasks,
                'totalSubmissions' => $totalSubmissions,
            ],
            'taskStats' => $taskStats,
            'recentActivity' => $recentActivity,
        ]);
    }

    /**
     * Get candidate dashboard data.
     */
    private function candidateDashboard(User $user): Response
    {
        // Get total active tasks in the system
        $totalActiveTasks = Task::where('is_active', true)->count();

        // Get ALL user's attempts
        $allAttempts = UserTaskAttempt::with(['task:id,title,score'])
            ->where('user_id', $user->id)
            ->get();

        // Group attempts by task_id to get the latest attempt per task
        $taskAttempts = $allAttempts->groupBy('task_id');

        // Count completed tasks - tasks where the LATEST attempt is completed/done
        $completedTaskIds = [];
        foreach ($taskAttempts as $taskId => $attempts) {
            $latestAttempt = $attempts->sortByDesc('created_at')->first();
            if (in_array($latestAttempt->status, [AttemptTaskStatus::COMPLETED, AttemptTaskStatus::DONE])) {
                $completedTaskIds[] = $taskId;
            }
        }
        $completedTasks = count($completedTaskIds);

        // Get locked task IDs for this user (excluding completed tasks)
        // A task can be locked AFTER completion (successful lock) or due to max attempts (failed lock)
        // We only want to count failed locks (tasks that are locked but NOT completed)
        $allLockedTaskIds = TaskUserLock::where('user_id', $user->id)
            ->pluck('task_id')
            ->toArray();

        // Only count locks for tasks that are NOT in completedTaskIds (failed locks)
        $failedLockedTaskIds = array_diff($allLockedTaskIds, $completedTaskIds);
        $lockedTasks = count($failedLockedTaskIds);

        // Count in-progress tasks - tasks where the LATEST attempt is running/started/evaluating
        $inProgressTaskIds = [];
        foreach ($taskAttempts as $taskId => $attempts) {
            $latestAttempt = $attempts->sortByDesc('created_at')->first();
            if (in_array($latestAttempt->status, [
                AttemptTaskStatus::RUNNING,
                AttemptTaskStatus::STARTED,
                AttemptTaskStatus::EVALUATING,
                AttemptTaskStatus::PENDING,
                AttemptTaskStatus::PREPARING,
            ])) {
                $inProgressTaskIds[] = $taskId;
            }
        }
        $inProgressTasks = count($inProgressTaskIds);

        // Calculate remaining tasks (not completed and not locked due to failure)
        $remainingTasks = $totalActiveTasks - $completedTasks - $lockedTasks;

        // Calculate total score - sum of the HIGHEST score for each completed task
        $totalScore = 0;
        foreach ($taskAttempts as $taskId => $attempts) {
            // Only count score if this task is in completedTaskIds
            if (in_array($taskId, $completedTaskIds)) {
                // Get the highest score among all attempts for this task
                $highestScore = $attempts->filter(function ($attempt) {
                    return in_array($attempt->status, [AttemptTaskStatus::COMPLETED, AttemptTaskStatus::DONE]);
                })->max('score');

                $totalScore += $highestScore ?? 0;
            }
        }

        // Get recent submission history (latest 10)
        $recentSubmissions = UserTaskAttempt::with(['task:id,title,score'])
            ->where('user_id', $user->id)
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($attempt) {
                return [
                    'id' => $attempt->id,
                    'task_title' => $attempt->task->title,
                    'status' => $attempt->status->label(),
                    'status_value' => $attempt->status->value,
                    'score' => $attempt->score,
                    'max_score' => $attempt->task->score,
                    'started_at' => $attempt->started_at,
                    'completed_at' => $attempt->completed_at,
                    'submission_count' => $attempt->submission_count,
                ];
            });

        // Calculate completion percentage
        $completionPercentage = $totalActiveTasks > 0 ? round(($completedTasks / $totalActiveTasks) * 100, 1) : 0;

        return Inertia::render('dashboard', [
            'isAdmin' => false,
            'stats' => [
                'totalTasks' => $totalActiveTasks,
                'remainingTasks' => $remainingTasks,
                'completedTasks' => $completedTasks,
                'lockedTasks' => $lockedTasks,
                'inProgressTasks' => $inProgressTasks,
                'totalScore' => $totalScore,
                'completionPercentage' => $completionPercentage,
            ],
            'recentSubmissions' => $recentSubmissions,
        ]);
    }
}
