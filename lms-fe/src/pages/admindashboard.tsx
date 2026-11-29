
// import React, { useState, useEffect } from "react";
// import { useAuth0 } from "@auth0/auth0-react";
// import { apiRequest } from "../services/api";

// export default function AdminDashboard() {

//     const { logout } = useAuth0();
//     const [leaveRequests, setLeaveRequests] = useState([]);
//     const { getAccessTokenSilently } = useAuth0();


//     const totalEmployees = 4;
//     const totalRequests = leaveRequests.length;

//     const pendingRequests = leaveRequests.filter(
//         request => request.status === "Pending"
//     ).length;

//     const approvedRequests = leaveRequests.filter(
//         request => request.status === "Approved"
//     ).length;

//     const rejectedRequests = leaveRequests.filter(
//         request => request.status === "Rejected"
//     ).length;

//     const getStatusStyle = (status) => {
//         switch (status) {
//             case "Pending":
//                 return "bg-yellow-100 text-yellow-700";
//             case "Approved":
//                 return "bg-green-100 text-green-700";
//             case "Rejected":
//                 return "bg-red-100 text-red-700";
//             default:
//                 return "bg-gray-100 text-gray-700";
//         }
//     };

//     const fetchLeaveRequests = async () => {
//     try {
//     const data = await apiRequest(
//       getAccessTokenSilently,
//       "/api/leave-requests",
//       {
//         method: "GET",
//       }
//     );

//     console.log("Leave requests from database:", data);

//     const requests = Array.isArray(data)
//       ? data
//       : data.leaveRequests ?? [];

//     // setLeaveRequests(requests);

//     const formattedRequests = requests.map((request) => ({
//   id: request.id,

//   employeeName: request.employee?.name ?? "Unknown",
//   empId: request.employee?.emp_id ?? "N/A",

//   leaveType:
//     typeof request.leaveType === "object"
//       ? request.leaveType?.leave_name ?? "Unknown"
//       : request.leaveType,

//   startDate: request.start_date
//     ? new Date(request.start_date).toLocaleDateString("en-GB")
//     : "N/A",

//   endDate: request.end_date
//     ? new Date(request.end_date).toLocaleDateString("en-GB")
//     : "N/A",

//   days: request.total_days,

//   status:
//     request.status?.charAt(0) +
//     request.status?.slice(1).toLowerCase(),
// }));

// setLeaveRequests(formattedRequests);

//   } catch (error) {
//     console.error("Error fetching leave requests:", error);
//   }
// };

// useEffect(() => {
//   fetchLeaveRequests();
// }, []);

//     const handleRequestAction = async (id, newStatus) => {
//     try {
//         const status = newStatus.toUpperCase();

//         await apiRequest(
//             getAccessTokenSilently,
//             `/api/leave-requests/${id}/status`,
//             {
//                 method: "PATCH",
//                 body: JSON.stringify({
//                     status: status
//                 })
//             }
//         );

//         // Fetch the latest leave requests from the backend
//         await fetchLeaveRequests();

//     } catch (error) {
//         console.error("Failed to update leave request:", error);
//         alert("Could not update leave request. Please try again.");
//     }
// };

//     const summaryCards = [
//         {
//             title: "Total Employees",
//             count: totalEmployees,
//             description: "Registered employees",
//             color: "text-gray-800"
//         },
//         {
//             title: "Total Leave Requests",
//             count: totalRequests,
//             description: "All requests",
//             color: "text-gray-800"
//         },
//         {
//             title: "Pending Requests",
//             count: pendingRequests,
//             description: "Awaiting approval",
//             color: "text-yellow-600"
//         },
//         {
//             title: "Approved Requests",
//             count: approvedRequests,
//             description: "Approved requests",
//             color: "text-green-600"
//         },
//         {
//             title: "Rejected Requests",
//             count: rejectedRequests,
//             description: "Rejected requests",
//             color: "text-red-600"
//         }
//     ];

//     return (
//         <div className="min-h-screen bg-gray-50 p-6 md:p-10">

//             <div className="max-w-7xl mx-auto flex flex-col gap-8">

//                 {/* Header */}
                

//         {/* Header */}
//         <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//             {/* Dashboard Title */}
//             <div>
//                 <h2 className="text-2xl font-bold text-gray-800">
//                     LeaveManager
//                 </h2>

//                 <h1 className="text-3xl font-bold text-gray-900 mt-4">
//                     Welcome Back, Admin!
//                 </h1>

//                 <p className="text-gray-500 mt-2">
//                     Here's an overview of employee leave activity.
//                 </p>
//             </div>

//             {/* Logout Button */}
//             <button
//                 onClick={() =>
//                     logout({
//                         logoutParams: {
//                             returnTo: window.location.origin,
//                         },
//                     })
//                 }
//                 className="self-start sm:self-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
//             >
//                 Logout
//             </button>

//         </header>


//                 {/* Summary Cards */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">

//                     {summaryCards.map((card, index) => (
//                         <div
//                             key={index}
//                             className="bg-white shadow-sm rounded-xl p-6 border border-gray-100"
//                         >
//                             <p className="text-sm text-gray-500">
//                                 {card.title}
//                             </p>

//                             <p className={`text-3xl font-bold mt-3 ${card.color}`}>
//                                 {card.count}
//                             </p>

//                             <p className="text-sm text-gray-400 mt-1">
//                                 {card.description}
//                             </p>
//                         </div>
//                     ))}

//                 </div>

//                 {/* Leave Requests */}
//                 <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

//                     <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">

//                         <div>
//                             <h2 className="text-xl font-semibold text-gray-800">
//                                 Leave Requests
//                             </h2>

//                             <p className="text-sm text-gray-500 mt-1">
//                                 Review and manage employee leave requests.
//                             </p>
//                         </div>

//                         <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
//                             View All
//                         </button>

//                     </div>

//                     <div className="overflow-x-auto">

//                         <table className="w-full text-left">

//                             <thead>
//                                 <tr className="border-b border-gray-200 text-sm text-gray-500">
//                                     <th className="py-3 px-4">Employee</th>
//                                     <th className="py-3 px-4">Leave Type</th>
//                                     <th className="py-3 px-4">Start Date</th>
//                                     <th className="py-3 px-4">End Date</th>
//                                     <th className="py-3 px-4">Days</th>
//                                     <th className="py-3 px-4">Status</th>
//                                     <th className="py-3 px-4">Actions</th>
//                                 </tr>
//                             </thead>

//                             <tbody>
//                                 {leaveRequests.map((request) => (
//                                     <tr
//                                         key={request.id}
//                                         className="border-b border-gray-100 hover:bg-gray-50"
//                                     >

//                                         <td className="py-4 px-4">
//                                             <p className="font-medium text-gray-800">
//                                                 {request.employeeName}
//                                             </p>
//                                             <p className="text-xs text-gray-400">
//                                                 {request.empId}
//                                             </p>
//                                         </td>

//                                         <td className="py-4 px-4 text-gray-600">
//                                             {request.leaveType}
//                                         </td>

//                                         <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
//                                             {request.startDate}
//                                         </td>

//                                         <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
//                                             {request.endDate}
//                                         </td>

//                                         <td className="py-4 px-4 text-gray-600">
//                                             {request.days}
//                                         </td>

//                                         <td className="py-4 px-4">
//                                             <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}>
//                                                 {request.status}
//                                             </span>
//                                         </td>

//                                         <td className="py-4 px-4">

//                                             {request.status === "Pending" ? (
//                                                 <div className="flex gap-2">

//                                                     <button
//                                                         onClick={() => handleRequestAction(request.id, "Approved")}
//                                                         className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium transition"
//                                                     >
//                                                         Approve
//                                                     </button>

//                                                     <button
//                                                         onClick={() => handleRequestAction(request.id, "Rejected")}
//                                                         className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium transition"
//                                                     >
//                                                         Reject
//                                                     </button>

//                                                 </div>
//                                             ) : (
//                                                 <span className="text-gray-400 text-xs">
//                                                     No actions
//                                                 </span>
//                                             )}

//                                         </td>

//                                     </tr>
//                                 ))}
//                             </tbody>

//                         </table>

//                         {leaveRequests.length === 0 && (
//                             <p className="text-center text-gray-500 py-8">
//                                 No leave requests found.
//                             </p>
//                         )}

//                     </div>

//                 </div>

//             </div>

//         </div>
//     );
// }



import { useCallback, useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { apiRequest } from "../services/api";

type LeaveRequest = {
    id: number;
    employeeName: string;
    empId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    days: number;
    status: string; // "Pending" | "Approved" | "Rejected"
};

type Filter = "All" | "Pending" | "Approved" | "Rejected";

const FILTERS: Filter[] = ["All", "Pending", "Approved", "Rejected"];

const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
    Pending: {
        pill: "bg-amber-50 text-amber-800 ring-amber-600/20",
        dot: "bg-amber-500",
    },
    Approved: {
        pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
        dot: "bg-emerald-500",
    },
    Rejected: {
        pill: "bg-rose-50 text-rose-800 ring-rose-600/20",
        dot: "bg-rose-500",
    },
};

function StatusBadge({ status }: { status: string }) {
    const style = STATUS_STYLES[status] ?? {
        pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
        dot: "bg-stone-400",
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {status}
        </span>
    );
}

function LogoMark() {
    return (
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <rect x="3.5" y="5" width="17" height="15" rx="3" />
                <path d="M8 3v4M16 3v4M3.5 10h17" />
                <path d="m9.5 15 2 2 3.5-3.5" />
            </svg>
        </span>
    );
}

const getInitials = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "?";

const formatDate = (dateString?: string | null) => {
    if (!dateString) return "N/A";

    // Avoid timezone shifts for date-only values
    const [year, month, day] = dateString.slice(0, 10).split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function AdminDashboard() {
    const { logout, getAccessTokenSilently } = useAuth0();

    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [actingId, setActingId] = useState<number | null>(null);
    const [filter, setFilter] = useState<Filter>("All");
    const [employees, setEmployees] = useState([]);

    const fetchEmployees = async () => {
        const response = await apiRequest(
        getAccessTokenSilently,
        "/api/users",
        { method: "GET" }
  );

  const employees = response.data?.employees ?? [];

  setEmployees(employees);
};

    

    const totalEmployees = employees.length;
    const totalRequests = leaveRequests.length;

    const countByStatus = (status: string) =>
        leaveRequests.filter((request) => request.status === status).length;

    const pendingRequests = countByStatus("Pending");
    const approvedRequests = countByStatus("Approved");
    const rejectedRequests = countByStatus("Rejected");

    const filterCounts: Record<Filter, number> = {
        All: totalRequests,
        Pending: pendingRequests,
        Approved: approvedRequests,
        Rejected: rejectedRequests,
    };

    const visibleRequests =
        filter === "All"
            ? leaveRequests
            : leaveRequests.filter((request) => request.status === filter);

    const fetchLeaveRequests = useCallback(async () => {
        try {
            const data = await apiRequest(
                getAccessTokenSilently,
                "/api/leave-requests",
                { method: "GET" }
            );

            const requests = data.data?.leaveRequests ?? [];

if (!Array.isArray(requests)) {
    throw new Error("Invalid leave requests response.");
}

            const formattedRequests: LeaveRequest[] = requests.map(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (request: any) => ({
                    id: request.id,
                    employeeName: request.employee?.name ?? "Unknown",
                    empId: request.employee?.emp_id ?? "N/A",
                    leaveType:
                        typeof request.leaveType === "object"
                            ? request.leaveType?.leave_name ?? "Unknown"
                            : request.leaveType,
                    startDate: formatDate(request.start_date),
                    endDate: formatDate(request.end_date),
                    days: request.total_days,
                    status: request.status
                        ? request.status.charAt(0) +
                          request.status.slice(1).toLowerCase()
                        : "Unknown",
                })
            );

            setLeaveRequests(formattedRequests);
            setLoadError("");
        } catch (error) {
            console.error("Error fetching leave requests:", error);
            setLoadError(
                "We couldn’t load the leave requests. Check your connection and try again."
            );
        } finally {
            setIsLoading(false);
        }
    }, [getAccessTokenSilently]);

    useEffect(() => {
        
        fetchEmployees();
        fetchLeaveRequests();
    }, [fetchLeaveRequests]);

    const handleRequestAction = async (id: number, newStatus: string) => {
        try {
            setActingId(id);
            setActionError("");

            await apiRequest(
                getAccessTokenSilently,
                `/api/leave-requests/${id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status: newStatus.toUpperCase() }),
                }
            );

            // Fetch the latest leave requests from the backend
            await fetchLeaveRequests();
        } catch (error) {
            console.error("Failed to update leave request:", error);
            setActionError(
                "We couldn’t update that request. Please try again."
            );
        } finally {
            setActingId(null);
        }
    };

    const summaryCards = [
        {
            title: "Employees",
            count: totalEmployees,
            description: "registered",
            dot: "bg-indigo-500",
        },
        {
            title: "Total requests",
            count: totalRequests,
            description: "all time",
            dot: "bg-stone-400",
        },
        {
            title: "Pending",
            count: pendingRequests,
            description: "need your decision",
            dot: "bg-amber-500",
        },
        {
            title: "Approved",
            count: approvedRequests,
            description: "requests",
            dot: "bg-emerald-500",
        },
        {
            title: "Rejected",
            count: rejectedRequests,
            description: "requests",
            dot: "bg-rose-500",
        },
    ];

    const emptyMessage =
        filter === "All"
            ? "No leave requests yet. New requests will appear here."
            : `No ${filter.toLowerCase()} requests.`;

    return (
        <div className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 md:py-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-8">
                {/* Top bar */}
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <LogoMark />
                        <span className="text-lg font-semibold tracking-tight text-stone-900">
                            LeaveManager
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            logout({
                                logoutParams: {
                                    returnTo: window.location.origin,
                                },
                            })
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
                    >
                        <svg
                            viewBox="0 0 20 20"
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12.5 13.5 16 10l-3.5-3.5M16 10H8" />
                        </svg>
                        Log out
                    </button>
                </header>

                {/* Greeting */}
                <section>
                    <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
                        Welcome back, Admin
                    </h1>
                    <p className="mt-1.5 text-stone-500">
                        {pendingRequests > 0
                            ? `You have ${pendingRequests} leave ${
                                  pendingRequests === 1 ? "request" : "requests"
                              } waiting for a decision.`
                            : "You’re all caught up. No requests are waiting."}
                    </p>
                </section>

                {/* Summary */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                    {summaryCards.map((card) => {
                        const needsAttention =
                            card.title === "Pending" && card.count > 0;

                        return (
                            <div
                                key={card.title}
                                className={`rounded-2xl border p-5 ${
                                    needsAttention
                                        ? "border-amber-200 bg-amber-50"
                                        : "border-stone-200 bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-2 text-sm text-stone-500">
                                    <span
                                        className={`h-2 w-2 rounded-full ${card.dot}`}
                                    />
                                    {card.title}
                                </div>
                                <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
                                    {card.count}
                                </p>
                                <p className="mt-1 text-sm text-stone-400">
                                    {card.description}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Leave requests */}
                <section className="rounded-2xl border border-stone-200 bg-white">
                    <div className="flex flex-col gap-4 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-stone-900">
                                Leave requests
                            </h2>
                            <p className="mt-0.5 text-sm text-stone-500">
                                Review and decide on employee requests.
                            </p>
                        </div>

                        <div
                            className="flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1"
                            role="tablist"
                            aria-label="Filter requests by status"
                        >
                            {FILTERS.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === option}
                                    onClick={() => setFilter(option)}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 ${
                                        filter === option
                                            ? "bg-white text-stone-900 shadow-sm"
                                            : "text-stone-500 hover:text-stone-800"
                                    }`}
                                >
                                    {option}
                                    <span className="ml-1.5 text-xs text-stone-400">
                                        {filterCounts[option]}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {actionError && (
                        <p
                            role="alert"
                            className="mx-6 mt-5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                        >
                            {actionError}
                        </p>
                    )}

                    {isLoading ? (
                        <div className="flex items-center justify-center gap-3 px-6 py-14 text-stone-500">
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-indigo-600 motion-reduce:animate-none" />
                            Loading leave requests…
                        </div>
                    ) : loadError ? (
                        <div className="px-6 py-14 text-center">
                            <p className="text-sm text-rose-600">{loadError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsLoading(true);
                                    fetchLeaveRequests();
                                }}
                                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
                            >
                                Try again
                            </button>
                        </div>
                    ) : visibleRequests.length === 0 ? (
                        <p className="px-6 py-14 text-center text-sm text-stone-500">
                            {emptyMessage}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-stone-100 text-stone-500">
                                        <th className="px-6 py-3 font-medium">
                                            Employee
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Leave type
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            From
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            To
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Days
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {visibleRequests.map((request) => (
                                        <tr
                                            key={request.id}
                                            className="border-b border-stone-100 last:border-0 hover:bg-stone-50"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                                                        {getInitials(
                                                            request.employeeName
                                                        )}
                                                    </span>
                                                    <div>
                                                        <p className="font-medium text-stone-900">
                                                            {request.employeeName}
                                                        </p>
                                                        <p className="text-xs text-stone-400">
                                                            {request.empId}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-4 text-stone-600">
                                                {request.leaveType}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-4 text-stone-600">
                                                {request.startDate}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-4 text-stone-600">
                                                {request.endDate}
                                            </td>

                                            <td className="px-4 py-4 text-stone-600">
                                                {request.days}
                                            </td>

                                            <td className="px-4 py-4">
                                                <StatusBadge
                                                    status={request.status}
                                                />
                                            </td>

                                            <td className="px-6 py-4">
                                                {request.status === "Pending" ? (
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                actingId ===
                                                                request.id
                                                            }
                                                            onClick={() =>
                                                                handleRequestAction(
                                                                    request.id,
                                                                    "Approved"
                                                                )
                                                            }
                                                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={
                                                                actingId ===
                                                                request.id
                                                            }
                                                            onClick={() =>
                                                                handleRequestAction(
                                                                    request.id,
                                                                    "Rejected"
                                                                )
                                                            }
                                                            className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-stone-400">
                                                        Decided
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}