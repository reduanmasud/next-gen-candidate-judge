import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import AdminDashboard from '@/components/AdminDashboard';
import CandidateDashboard from '@/components/CandidateDashboard';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardProps {
    isAdmin: boolean;
    stats: any;
    taskStats?: any;
    recentActivity?: any[];
    recentSubmissions?: any[];
}

export default function Dashboard({
    isAdmin,
    stats,
    taskStats,
    recentActivity,
    recentSubmissions,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            {isAdmin ? (
                <AdminDashboard stats={stats} taskStats={taskStats!} recentActivity={recentActivity!} />
            ) : (
                <CandidateDashboard stats={stats} recentSubmissions={recentSubmissions!} />
            )}
        </AppLayout>
    );
}
