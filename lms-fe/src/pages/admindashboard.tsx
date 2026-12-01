
// // import React, { useState, useEffect } from "react";
// // import { useAuth0 } from "@auth0/auth0-react";
// // import { apiRequest } from "../services/api";

// // export default function AdminDashboard() {

// //     const { logout } = useAuth0();
// //     const [leaveRequests, setLeaveRequests] = useState([]);
// //     const { getAccessTokenSilently } = useAuth0();


// //     const totalEmployees = 4;
// //     const totalRequests = leaveRequests.length;

// //     const pendingRequests = leaveRequests.filter(
// //         request => request.status === "Pending"
// //     ).length;

// //     const approvedRequests = leaveRequests.filter(
// //         request => request.status === "Approved"
// //     ).length;

// //     const rejectedRequests = leaveRequests.filter(
// //         request => request.status === "Rejected"
// //     ).length;

// //     const getStatusStyle = (status) => {
// //         switch (status) {
// //             case "Pending":
// //                 return "bg-yellow-100 text-yellow-700";
// //             case "Approved":
// //                 return "bg-green-100 text-green-700";
// //             case "Rejected":
// //                 return "bg-red-100 text-red-700";
// //             default:
// //                 return "bg-gray-100 text-gray-700";
// //         }
// //     };

// //     const fetchLeaveRequests = async () => {
// //     try {
// //     const data = await apiRequest(
// //       getAccessTokenSilently,
// //       "/api/leave-requests",
// //       {
// //         method: "GET",
// //       }
// //     );

// //     console.log("Leave requests from database:", data);

// //     const requests = Array.isArray(data)
// //       ? data
// //       : data.leaveRequests ?? [];

// //     // setLeaveRequests(requests);

// //     const formattedRequests = requests.map((request) => ({
// //   id: request.id,

// //   employeeName: request.employee?.name ?? "Unknown",
// //   empId: request.employee?.emp_id ?? "N/A",

// //   leaveType:
// //     typeof request.leaveType === "object"
// //       ? request.leaveType?.leave_name ?? "Unknown"
// //       : request.leaveType,

// //   startDate: request.start_date
// //     ? new Date(request.start_date).toLocaleDateString("en-GB")
// //     : "N/A",

// //   endDate: request.end_date
// //     ? new Date(request.end_date).toLocaleDateString("en-GB")
// //     : "N/A",

// //   days: request.total_days,

// //   status:
// //     request.status?.charAt(0) +
// //     request.status?.slice(1).toLowerCase(),
// // }));

// // setLeaveRequests(formattedRequests);

// //   } catch (error) {
// //     console.error("Error fetching leave requests:", error);
// //   }
// // };

// // useEffect(() => {
// //   fetchLeaveRequests();
// // }, []);

// //     const handleRequestAction = async (id, newStatus) => {
// //     try {
// //         const status = newStatus.toUpperCase();

// //         await apiRequest(
// //             getAccessTokenSilently,
// //             `/api/leave-requests/${id}/status`,
// //             {
// //                 method: "PATCH",
// //                 body: JSON.stringify({
// //                     status: status
// //                 })
// //             }
// //         );

// //         // Fetch the latest leave requests from the backend
// //         await fetchLeaveRequests();

// //     } catch (error) {
// //         console.error("Failed to update leave request:", error);
// //         alert("Could not update leave request. Please try again.");
// //     }
// // };

// //     const summaryCards = [
// //         {
// //             title: "Total Employees",
// //             count: totalEmployees,
// //             description: "Registered employees",
// //             color: "text-gray-800"
// //         },
// //         {
// //             title: "Total Leave Requests",
// //             count: totalRequests,
// //             description: "All requests",
// //             color: "text-gray-800"
// //         },
// //         {
// //             title: "Pending Requests",
// //             count: pendingRequests,
// //             description: "Awaiting approval",
// //             color: "text-yellow-600"
// //         },
// //         {
// //             title: "Approved Requests",
// //             count: approvedRequests,
// //             description: "Approved requests",
// //             color: "text-green-600"
// //         },
// //         {
// //             title: "Rejected Requests",
// //             count: rejectedRequests,
// //             description: "Rejected requests",
// //             color: "text-red-600"
// //         }
// //     ];

// //     return (
// //         <div className="min-h-screen bg-gray-50 p-6 md:p-10">

// //             <div className="max-w-7xl mx-auto flex flex-col gap-8">

// //                 {/* Header */}


// //         {/* Header */}
// //         <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

// //             {/* Dashboard Title */}
// //             <div>
// //                 <h2 className="text-2xl font-bold text-gray-800">
// //                     LeaveManager
// //                 </h2>

// //                 <h1 className="text-3xl font-bold text-gray-900 mt-4">
// //                     Welcome Back, Admin!
// //                 </h1>

// //                 <p className="text-gray-500 mt-2">
// //                     Here's an overview of employee leave activity.
// //                 </p>
// //             </div>

// //             {/* Logout Button */}
// //             <button
// //                 onClick={() =>
// //                     logout({
// //                         logoutParams: {
// //                             returnTo: window.location.origin,
// //                         },
// //                     })
// //                 }
// //                 className="self-start sm:self-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
// //             >
// //                 Logout
// //             </button>

// //         </header>


// //                 {/* Summary Cards */}
// //                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">

// //                     {summaryCards.map((card, index) => (
// //                         <div
// //                             key={index}
// //                             className="bg-white shadow-sm rounded-xl p-6 border border-gray-100"
// //                         >
// //                             <p className="text-sm text-gray-500">
// //                                 {card.title}
// //                             </p>

// //                             <p className={`text-3xl font-bold mt-3 ${card.color}`}>
// //                                 {card.count}
// //                             </p>

// //                             <p className="text-sm text-gray-400 mt-1">
// //                                 {card.description}
// //                             </p>
// //                         </div>
// //                     ))}

// //                 </div>

// //                 {/* Leave Requests */}
// //                 <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

// //                     <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">

// //                         <div>
// //                             <h2 className="text-xl font-semibold text-gray-800">
// //                                 Leave Requests
// //                             </h2>

// //                             <p className="text-sm text-gray-500 mt-1">
// //                                 Review and manage employee leave requests.
// //                             </p>
// //                         </div>

// //                         <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
// //                             View All
// //                         </button>

// //                     </div>

// //                     <div className="overflow-x-auto">

// //                         <table className="w-full text-left">

// //                             <thead>
// //                                 <tr className="border-b border-gray-200 text-sm text-gray-500">
// //                                     <th className="py-3 px-4">Employee</th>
// //                                     <th className="py-3 px-4">Leave Type</th>
// //                                     <th className="py-3 px-4">Start Date</th>
// //                                     <th className="py-3 px-4">End Date</th>
// //                                     <th className="py-3 px-4">Days</th>
// //                                     <th className="py-3 px-4">Status</th>
// //                                     <th className="py-3 px-4">Actions</th>
// //                                 </tr>
// //                             </thead>

// //                             <tbody>
// //                                 {leaveRequests.map((request) => (
// //                                     <tr
// //                                         key={request.id}
// //                                         className="border-b border-gray-100 hover:bg-gray-50"
// //                                     >

// //                                         <td className="py-4 px-4">
// //                                             <p className="font-medium text-gray-800">
// //                                                 {request.employeeName}
// //                                             </p>
// //                                             <p className="text-xs text-gray-400">
// //                                                 {request.empId}
// //                                             </p>
// //                                         </td>

// //                                         <td className="py-4 px-4 text-gray-600">
// //                                             {request.leaveType}
// //                                         </td>

// //                                         <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// //                                             {request.startDate}
// //                                         </td>

// //                                         <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// //                                             {request.endDate}
// //                                         </td>

// //                                         <td className="py-4 px-4 text-gray-600">
// //                                             {request.days}
// //                                         </td>

// //                                         <td className="py-4 px-4">
// //                                             <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}>
// //                                                 {request.status}
// //                                             </span>
// //                                         </td>

// //                                         <td className="py-4 px-4">

// //                                             {request.status === "Pending" ? (
// //                                                 <div className="flex gap-2">

// //                                                     <button
// //                                                         onClick={() => handleRequestAction(request.id, "Approved")}
// //                                                         className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium transition"
// //                                                     >
// //                                                         Approve
// //                                                     </button>

// //                                                     <button
// //                                                         onClick={() => handleRequestAction(request.id, "Rejected")}
// //                                                         className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium transition"
// //                                                     >
// //                                                         Reject
// //                                                     </button>

// //                                                 </div>
// //                                             ) : (
// //                                                 <span className="text-gray-400 text-xs">
// //                                                     No actions
// //                                                 </span>
// //                                             )}

// //                                         </td>

// //                                     </tr>
// //                                 ))}
// //                             </tbody>

// //                         </table>

// //                         {leaveRequests.length === 0 && (
// //                             <p className="text-center text-gray-500 py-8">
// //                                 No leave requests found.
// //                             </p>
// //                         )}

// //                     </div>

// //                 </div>

// //             </div>

// //         </div>
// //     );
// // }



// import { useCallback, useEffect, useState, type FormEvent } from "react";
// import { useAuth0 } from "@auth0/auth0-react";
// import { apiRequest } from "../services/api";

// type LeaveRequest = {
//     id: number;
//     employeeName: string;
//     empId: string;
//     leaveType: string;
//     startDate: string;
//     endDate: string;
//     days: number;
//     status: string; // "Pending" | "Approved" | "Rejected"
// };

// type Filter = "All" | "Pending" | "Approved" | "Rejected";

// const FILTERS: Filter[] = ["All", "Pending", "Approved", "Rejected"];

// const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
//     Pending: {
//         pill: "bg-amber-50 text-amber-800 ring-amber-600/20",
//         dot: "bg-amber-500",
//     },
//     Approved: {
//         pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
//         dot: "bg-emerald-500",
//     },
//     Rejected: {
//         pill: "bg-rose-50 text-rose-800 ring-rose-600/20",
//         dot: "bg-rose-500",
//     },
// };

// function StatusBadge({ status }: { status: string }) {
//     const style = STATUS_STYLES[status] ?? {
//         pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
//         dot: "bg-stone-400",
//     };

//     return (
//         <span
//             className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}
//         >
//             <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
//             {status}
//         </span>
//     );
// }

// function LogoMark() {
//     return (
//         <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
//             <svg
//                 viewBox="0 0 24 24"
//                 className="h-5 w-5"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.8"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//             >
//                 <rect x="3.5" y="5" width="17" height="15" rx="3" />
//                 <path d="M8 3v4M16 3v4M3.5 10h17" />
//                 <path d="m9.5 15 2 2 3.5-3.5" />
//             </svg>
//         </span>
//     );
// }

// const getInitials = (name: string) =>
//     name
//         .split(" ")
//         .filter(Boolean)
//         .slice(0, 2)
//         .map((part) => part[0])
//         .join("")
//         .toUpperCase() || "?";

// const formatDate = (dateString?: string | null) => {
//     if (!dateString) return "N/A";

//     // Avoid timezone shifts for date-only values
//     const [year, month, day] = dateString.slice(0, 10).split("-");

//     return new Date(
//         Number(year),
//         Number(month) - 1,
//         Number(day)
//     ).toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//     });
// };

// export default function AdminDashboard() {
//     const { logout, getAccessTokenSilently } = useAuth0();
//     const getAccessToken = useCallback(async () => {
//         const token = await getAccessTokenSilently();
//         if (!token) throw new Error("Unable to retrieve an access token");
//         return token;
//     }, [getAccessTokenSilently]);

//     type Employee = {
//         id: number;
//         emp_id: string;
//         name: string;
//         email: string;
//         department?: string | null;
//         role: string;
//         joiningDate?: string | null;
//     };

//     type AdminView = "Dashboard" | "Employees" | "My Profile";
//     type AdminProfile = Omit<Employee, "id">;

//     const [activeView, setActiveView] = useState<AdminView>("Dashboard");
//     const [profile, setProfile] = useState<AdminProfile | null>(null);
//     const [isProfileLoading, setIsProfileLoading] = useState(false);
//     const [profileError, setProfileError] = useState("");
//     const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [loadError, setLoadError] = useState("");
//     const [actionError, setActionError] = useState("");
//     const [actingId, setActingId] = useState<number | null>(null);
//     const [filter, setFilter] = useState<Filter>("All");
//     const [employees, setEmployees] = useState<Employee[]>([]);
//     const [employeeSearch, setEmployeeSearch] = useState("");
//     const [isEmployeeLoading, setIsEmployeeLoading] = useState(true);
//     const [employeeLoadError, setEmployeeLoadError] = useState("");
//     const [showEmployeeModal, setShowEmployeeModal] = useState(false);
//     const [showLeaveTypeModal, setShowLeaveTypeModal] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [modalError, setModalError] = useState("");
//     const [successMessage, setSuccessMessage] = useState("");
//     const [employeeForm, setEmployeeForm] = useState({
//         emp_id: "", name: "", email: "", department: "", role: "EMPLOYEE",
//         joiningDate: "", auth0sub: ""
//     });
//     const [leaveTypeForm, setLeaveTypeForm] = useState({
//         leave_name: "", description: "", default_days: "", is_paid: true
//     });

//     const fetchEmployees = useCallback(async () => {
//         try {
//             setIsEmployeeLoading(true);
//             setEmployeeLoadError("");
//             const response = await apiRequest(getAccessToken, "/api/users", {
//                 method: "GET"
//             });
//             const records = response.data?.employees ?? [];
//             if (!Array.isArray(records)) throw new Error("Invalid employees response.");
//             setEmployees(records);
//         } catch (error) {
//             setEmployeeLoadError(
//                 error instanceof Error ? error.message : "Failed to load employees."
//             );
//         } finally {
//             setIsEmployeeLoading(false);
//         }
//     }, [getAccessToken]);



//     const totalEmployees = employees.length;
//     const totalRequests = leaveRequests.length;

//     const countByStatus = (status: string) =>
//         leaveRequests.filter((request) => request.status === status).length;

//     const pendingRequests = countByStatus("Pending");
//     const approvedRequests = countByStatus("Approved");
//     const rejectedRequests = countByStatus("Rejected");

//     const filterCounts: Record<Filter, number> = {
//         All: totalRequests,
//         Pending: pendingRequests,
//         Approved: approvedRequests,
//         Rejected: rejectedRequests,
//     };

//     const visibleRequests =
//         filter === "All"
//             ? leaveRequests
//             : leaveRequests.filter((request) => request.status === filter);

//     const fetchLeaveRequests = useCallback(async () => {
//         try {
//             const data = await apiRequest(
//                 getAccessToken,
//                 "/api/leave-requests",
//                 { method: "GET" }
//             );

//             const requests = data.data?.leaveRequests ?? [];

// if (!Array.isArray(requests)) {
//     throw new Error("Invalid leave requests response.");
// }

//             const formattedRequests: LeaveRequest[] = requests.map(
//                 // eslint-disable-next-line @typescript-eslint/no-explicit-any
//                 (request: any) => ({
//                     id: request.id,
//                     employeeName: request.employee?.name ?? "Unknown",
//                     empId: request.employee?.emp_id ?? "N/A",
//                     leaveType:
//                         typeof request.leaveType === "object"
//                             ? request.leaveType?.leave_name ?? "Unknown"
//                             : request.leaveType,
//                     startDate: formatDate(request.start_date),
//                     endDate: formatDate(request.end_date),
//                     days: request.total_days,
//                     status: request.status
//                         ? request.status.charAt(0) +
//                           request.status.slice(1).toLowerCase()
//                         : "Unknown",
//                 })
//             );

//             setLeaveRequests(formattedRequests);
//             setLoadError("");
//         } catch (error) {
//             console.error("Error fetching leave requests:", error);
//             setLoadError(
//                 "We couldn’t load the leave requests. Check your connection and try again."
//             );
//         } finally {
//             setIsLoading(false);
//         }
//     }, [getAccessToken]);

//     useEffect(() => {
//         fetchEmployees();
//         fetchLeaveRequests();
//     }, [fetchEmployees, fetchLeaveRequests]);

//     useEffect(() => {
//         if (activeView !== "My Profile") return;
//         let cancelled = false;

//         const fetchProfile = async () => {
//             try {
//                 setIsProfileLoading(true);
//                 setProfileError("");
//                 const response = await apiRequest(getAccessToken, "/api/users/me");
//                 const employee = response.data?.employee;
//                 if (!employee) throw new Error("The profile response is invalid.");
//                 if (!cancelled) setProfile(employee);
//             } catch (error) {
//                 if (!cancelled) {
//                     setProfileError(
//                         error instanceof Error ? error.message : "Failed to load your profile."
//                     );
//                 }
//             } finally {
//                 if (!cancelled) setIsProfileLoading(false);
//             }
//         };

//         fetchProfile();
//         return () => {
//             cancelled = true;
//         };
//     }, [activeView, getAccessToken]);

//     const handleRequestAction = async (id: number, newStatus: string) => {
//         try {
//             setActingId(id);
//             setActionError("");

//             await apiRequest(
//                 getAccessToken,
//                 `/api/leave-requests/${id}/status`,
//                 {
//                     method: "PATCH",
//                     body: JSON.stringify({ status: newStatus.toUpperCase() }),
//                 }
//             );

//             // Fetch the latest leave requests from the backend
//             await fetchLeaveRequests();
//         } catch (error) {
//             console.error("Failed to update leave request:", error);
//             setActionError(
//                 "We couldn’t update that request. Please try again."
//             );
//         } finally {
//             setActingId(null);
//         }
//     };

//     const openEmployeeModal = () => {
//         setModalError("");
//         setEmployeeForm({
//             emp_id: "", name: "", email: "", department: "", role: "EMPLOYEE",
//             joiningDate: "", auth0sub: ""
//         });
//         setShowEmployeeModal(true);
//     };

//     const openLeaveTypeModal = () => {
//         setModalError("");
//         setLeaveTypeForm({ leave_name: "", description: "", default_days: "", is_paid: true });
//         setShowLeaveTypeModal(true);
//     };

//     const handleCreateEmployee = async (event: FormEvent<HTMLFormElement>) => {
//         event.preventDefault();
//         setModalError("");
//         if (!employeeForm.emp_id.trim() || !employeeForm.name.trim() ||
//             !employeeForm.email.trim() || !employeeForm.auth0sub.trim()) {
//             setModalError("Employee ID, name, email, and Auth0 subject are required.");
//             return;
//         }
//         if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employeeForm.email)) {
//             setModalError("Enter a valid email address.");
//             return;
//         }
//         try {
//             setIsSubmitting(true);
//             await apiRequest(getAccessToken, "/api/users", {
//                 method: "POST",
//                 body: JSON.stringify({
//                     ...employeeForm,
//                     emp_id: employeeForm.emp_id.trim(),
//                     name: employeeForm.name.trim(),
//                     email: employeeForm.email.trim(),
//                     department: employeeForm.department.trim(),
//                     auth0sub: employeeForm.auth0sub.trim(),
//                     joiningDate: employeeForm.joiningDate || null
//                 })
//             });
//             setSuccessMessage("Employee created successfully.");
//             setShowEmployeeModal(false);
//             await fetchEmployees();
//         } catch (error) {
//             setModalError(error instanceof Error ? error.message : "Failed to create employee.");
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const handleCreateLeaveType = async (event: FormEvent<HTMLFormElement>) => {
//         event.preventDefault();
//         setModalError("");
//         const days = Number(leaveTypeForm.default_days);
//         if (!leaveTypeForm.leave_name.trim() || !leaveTypeForm.description.trim() ||
//             !Number.isInteger(days) || days <= 0) {
//             setModalError("Leave name, description, and a positive whole number of default days are required.");
//             return;
//         }
//         try {
//             setIsSubmitting(true);
//             await apiRequest(getAccessToken, "/api/leave-types", {
//                 method: "POST",
//                 body: JSON.stringify({
//                     leave_name: leaveTypeForm.leave_name.trim(),
//                     description: leaveTypeForm.description.trim(),
//                     default_days: days,
//                     is_paid: leaveTypeForm.is_paid
//                 })
//             });
//             setSuccessMessage("Leave type created successfully.");
//             setShowLeaveTypeModal(false);
//         } catch (error) {
//             setModalError(error instanceof Error ? error.message : "Failed to create leave type.");
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const summaryCards = [
//         {
//             title: "Employees",
//             count: totalEmployees,
//             description: "registered",
//             dot: "bg-indigo-500",
//         },
//         {
//             title: "Total requests",
//             count: totalRequests,
//             description: "all time",
//             dot: "bg-stone-400",
//         },
//         {
//             title: "Pending",
//             count: pendingRequests,
//             description: "need your decision",
//             dot: "bg-amber-500",
//         },
//         {
//             title: "Approved",
//             count: approvedRequests,
//             description: "requests",
//             dot: "bg-emerald-500",
//         },
//         {
//             title: "Rejected",
//             count: rejectedRequests,
//             description: "requests",
//             dot: "bg-rose-500",
//         },
//     ];

//     const emptyMessage =
//         filter === "All"
//             ? "No leave requests yet. New requests will appear here."
//             : `No ${filter.toLowerCase()} requests.`;

//     return (
//         <div className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 md:py-10">
//             <div className="mx-auto flex max-w-7xl flex-col gap-8">
//                 {/* Top bar */}
//                 <header className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                         <LogoMark />
//                         <span className="text-lg font-semibold tracking-tight text-stone-900">
//                             LeaveManager
//                         </span>
//                     </div>

//                     <button
//                         type="button"
//                         onClick={() =>
//                             logout({
//                                 logoutParams: {
//                                     returnTo: window.location.origin,
//                                 },
//                             })
//                         }
//                         className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
//                     >
//                         <svg
//                             viewBox="0 0 20 20"
//                             className="h-4 w-4"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="1.8"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             aria-hidden="true"
//                         >
//                             <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12.5 13.5 16 10l-3.5-3.5M16 10H8" />
//                         </svg>
//                         Log out
//                     </button>
//                 </header>

//                 {successMessage && (
//                     <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
//                         {successMessage}
//                         <button type="button" onClick={() => setSuccessMessage("")} className="ml-3 font-semibold">Dismiss</button>
//                     </p>
//                 )}

//                 <nav className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4" aria-label="Admin navigation">
//                     {(["Dashboard", "Employees", "My Profile"] as AdminView[]).map((view) => (
//                         <button
//                             key={view}
//                             type="button"
//                             onClick={() => setActiveView(view)}
//                             className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
//                                 activeView === view
//                                     ? "bg-indigo-600 text-white"
//                                     : "text-stone-600 hover:bg-stone-100"
//                             }`}
//                         >
//                             {view}
//                         </button>
//                     ))}
//                     <div className="ml-auto flex gap-2">
//                         <button type="button" onClick={openEmployeeModal} className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Add employee</button>
//                         <button type="button" onClick={openLeaveTypeModal} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Add leave type</button>
//                     </div>
//                 </nav>

//                 {activeView === "Employees" ? (
//                     <section className="rounded-2xl border border-stone-200 bg-white">
//                         <div className="flex flex-col gap-4 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
//                             <div>
//                                 <h1 className="text-xl font-semibold text-stone-900">Employees</h1>
//                                 <p className="mt-1 text-sm text-stone-500">{employees.length} employee records</p>
//                             </div>
//                             <input
//                                 type="search"
//                                 value={employeeSearch}
//                                 onChange={(event) => setEmployeeSearch(event.target.value)}
//                                 placeholder="Search name, email, or ID"
//                                 className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 sm:max-w-xs"
//                             />
//                         </div>
//                         {isEmployeeLoading ? (
//                             <p className="px-6 py-14 text-center text-sm text-stone-500">Loading employees…</p>
//                         ) : employeeLoadError ? (
//                             <div className="px-6 py-14 text-center">
//                                 <p className="text-sm text-rose-600">{employeeLoadError}</p>
//                                 <button type="button" onClick={fetchEmployees} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Try again</button>
//                             </div>
//                         ) : (
//                             <div className="overflow-x-auto">
//                                 <table className="w-full text-left text-sm">
//                                     <thead><tr className="border-b border-stone-100 text-stone-500">
//                                         <th className="px-6 py-3">Employee</th><th className="px-4 py-3">Department</th>
//                                         <th className="px-4 py-3">Role</th><th className="px-4 py-3">Joining date</th>
//                                     </tr></thead>
//                                     <tbody>
//                                         {employees
//                                             .filter((employee) => `${employee.name} ${employee.email} ${employee.emp_id}`.toLowerCase().includes(employeeSearch.toLowerCase()))
//                                             .map((employee) => (
//                                                 <tr key={employee.id} className="border-b border-stone-100 last:border-0">
//                                                     <td className="px-6 py-4"><p className="font-medium text-stone-900">{employee.name}</p><p className="text-xs text-stone-500">{employee.emp_id} · {employee.email}</p></td>
//                                                     <td className="px-4 py-4 text-stone-600">{employee.department || "—"}</td>
//                                                     <td className="px-4 py-4"><span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium">{employee.role}</span></td>
//                                                     <td className="px-4 py-4 text-stone-600">{formatDate(employee.joiningDate)}</td>
//                                                 </tr>
//                                             ))}
//                                     </tbody>
//                                 </table>
//                                 {employees.filter((employee) => `${employee.name} ${employee.email} ${employee.emp_id}`.toLowerCase().includes(employeeSearch.toLowerCase())).length === 0 && (
//                                     <p className="px-6 py-14 text-center text-sm text-stone-500">No employees match your search.</p>
//                                 )}
//                             </div>
//                         )}
//                     </section>
//                 ) : activeView === "My Profile" ? (
//                     <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
//                         <h1 className="text-xl font-semibold text-stone-900">My profile</h1>
//                         <p className="mt-1 text-sm text-stone-500">Your authenticated employee profile.</p>
//                         {isProfileLoading ? (
//                             <p className="mt-8 text-sm text-stone-500">Loading your profile…</p>
//                         ) : profileError ? (
//                             <div role="alert" className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
//                                 {profileError}
//                             </div>
//                         ) : profile ? (
//                             <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                                 {[
//                                     ["Employee ID", profile.emp_id],
//                                     ["Full name", profile.name],
//                                     ["Email", profile.email],
//                                     ["Department", profile.department || "—"],
//                                     ["Role", profile.role],
//                                     ["Joining date", formatDate(profile.joiningDate)]
//                                 ].map(([label, value]) => (
//                                     <div key={label} className="rounded-xl border border-stone-100 bg-stone-50 p-4">
//                                         <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</dt>
//                                         <dd className="mt-2 font-medium text-stone-900">{value}</dd>
//                                     </div>
//                                 ))}
//                             </dl>
//                         ) : null}
//                     </section>
//                 ) : (
//                     <>
//                 {/* Greeting */}
//                 <section>
//                     <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
//                         Welcome back, Admin
//                     </h1>
//                     <p className="mt-1.5 text-stone-500">
//                         {pendingRequests > 0
//                             ? `You have ${pendingRequests} leave ${
//                                   pendingRequests === 1 ? "request" : "requests"
//                               } waiting for a decision.`
//                             : "You’re all caught up. No requests are waiting."}
//                     </p>
//                 </section>

//                 {/* Summary */}
//                 <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
//                     {summaryCards.map((card) => {
//                         const needsAttention =
//                             card.title === "Pending" && card.count > 0;

//                         return (
//                             <div
//                                 key={card.title}
//                                 className={`rounded-2xl border p-5 ${
//                                     needsAttention
//                                         ? "border-amber-200 bg-amber-50"
//                                         : "border-stone-200 bg-white"
//                                 }`}
//                             >
//                                 <div className="flex items-center gap-2 text-sm text-stone-500">
//                                     <span
//                                         className={`h-2 w-2 rounded-full ${card.dot}`}
//                                     />
//                                     {card.title}
//                                 </div>
//                                 <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
//                                     {card.count}
//                                 </p>
//                                 <p className="mt-1 text-sm text-stone-400">
//                                     {card.description}
//                                 </p>
//                             </div>
//                         );
//                     })}
//                 </section>

//                 {/* Leave requests */}
//                 <section className="rounded-2xl border border-stone-200 bg-white">
//                     <div className="flex flex-col gap-4 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
//                         <div>
//                             <h2 className="text-lg font-semibold text-stone-900">
//                                 Leave requests
//                             </h2>
//                             <p className="mt-0.5 text-sm text-stone-500">
//                                 Review and decide on employee requests.
//                             </p>
//                         </div>

//                         <div
//                             className="flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1"
//                             role="tablist"
//                             aria-label="Filter requests by status"
//                         >
//                             {FILTERS.map((option) => (
//                                 <button
//                                     key={option}
//                                     type="button"
//                                     role="tab"
//                                     aria-selected={filter === option}
//                                     onClick={() => setFilter(option)}
//                                     className={`rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 ${
//                                         filter === option
//                                             ? "bg-white text-stone-900 shadow-sm"
//                                             : "text-stone-500 hover:text-stone-800"
//                                     }`}
//                                 >
//                                     {option}
//                                     <span className="ml-1.5 text-xs text-stone-400">
//                                         {filterCounts[option]}
//                                     </span>
//                                 </button>
//                             ))}
//                         </div>
//                     </div>

//                     {actionError && (
//                         <p
//                             role="alert"
//                             className="mx-6 mt-5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
//                         >
//                             {actionError}
//                         </p>
//                     )}

//                     {isLoading ? (
//                         <div className="flex items-center justify-center gap-3 px-6 py-14 text-stone-500">
//                             <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-indigo-600 motion-reduce:animate-none" />
//                             Loading leave requests…
//                         </div>
//                     ) : loadError ? (
//                         <div className="px-6 py-14 text-center">
//                             <p className="text-sm text-rose-600">{loadError}</p>
//                             <button
//                                 type="button"
//                                 onClick={() => {
//                                     setIsLoading(true);
//                                     fetchLeaveRequests();
//                                 }}
//                                 className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
//                             >
//                                 Try again
//                             </button>
//                         </div>
//                     ) : visibleRequests.length === 0 ? (
//                         <p className="px-6 py-14 text-center text-sm text-stone-500">
//                             {emptyMessage}
//                         </p>
//                     ) : (
//                         <div className="overflow-x-auto">
//                             <table className="w-full text-left text-sm">
//                                 <thead>
//                                     <tr className="border-b border-stone-100 text-stone-500">
//                                         <th className="px-6 py-3 font-medium">
//                                             Employee
//                                         </th>
//                                         <th className="px-4 py-3 font-medium">
//                                             Leave type
//                                         </th>
//                                         <th className="px-4 py-3 font-medium">
//                                             From
//                                         </th>
//                                         <th className="px-4 py-3 font-medium">
//                                             To
//                                         </th>
//                                         <th className="px-4 py-3 font-medium">
//                                             Days
//                                         </th>
//                                         <th className="px-4 py-3 font-medium">
//                                             Status
//                                         </th>
//                                         <th className="px-6 py-3 font-medium">
//                                             Actions
//                                         </th>
//                                     </tr>
//                                 </thead>

//                                 <tbody>
//                                     {visibleRequests.map((request) => (
//                                         <tr
//                                             key={request.id}
//                                             className="border-b border-stone-100 last:border-0 hover:bg-stone-50"
//                                         >
//                                             <td className="px-6 py-4">
//                                                 <div className="flex items-center gap-3">
//                                                     <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
//                                                         {getInitials(
//                                                             request.employeeName
//                                                         )}
//                                                     </span>
//                                                     <div>
//                                                         <p className="font-medium text-stone-900">
//                                                             {request.employeeName}
//                                                         </p>
//                                                         <p className="text-xs text-stone-400">
//                                                             {request.empId}
//                                                         </p>
//                                                     </div>
//                                                 </div>
//                                             </td>

//                                             <td className="px-4 py-4 text-stone-600">
//                                                 {request.leaveType}
//                                             </td>

//                                             <td className="whitespace-nowrap px-4 py-4 text-stone-600">
//                                                 {request.startDate}
//                                             </td>

//                                             <td className="whitespace-nowrap px-4 py-4 text-stone-600">
//                                                 {request.endDate}
//                                             </td>

//                                             <td className="px-4 py-4 text-stone-600">
//                                                 {request.days}
//                                             </td>

//                                             <td className="px-4 py-4">
//                                                 <StatusBadge
//                                                     status={request.status}
//                                                 />
//                                             </td>

//                                             <td className="px-6 py-4">
//                                                 {request.status === "Pending" ? (
//                                                     <div className="flex gap-2">
//                                                         <button
//                                                             type="button"
//                                                             disabled={
//                                                                 actingId ===
//                                                                 request.id
//                                                             }
//                                                             onClick={() =>
//                                                                 handleRequestAction(
//                                                                     request.id,
//                                                                     "Approved"
//                                                                 )
//                                                             }
//                                                             className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
//                                                         >
//                                                             Approve
//                                                         </button>

//                                                         <button
//                                                             type="button"
//                                                             disabled={
//                                                                 actingId ===
//                                                                 request.id
//                                                             }
//                                                             onClick={() =>
//                                                                 handleRequestAction(
//                                                                     request.id,
//                                                                     "Rejected"
//                                                                 )
//                                                             }
//                                                             className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
//                                                         >
//                                                             Reject
//                                                         </button>
//                                                     </div>
//                                                 ) : (
//                                                     <span className="text-xs text-stone-400">
//                                                         Decided
//                                                     </span>
//                                                 )}
//                                             </td>
//                                         </tr>
//                                     ))}
//                                 </tbody>
//                             </table>
//                         </div>
//                     )}
//                 </section>
//                 </>
//                 )}

//                 {showEmployeeModal && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget && !isSubmitting) setShowEmployeeModal(false); }}>
//                         <div role="dialog" aria-modal="true" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8">
//                             <h2 className="text-xl font-semibold text-stone-900">Add new employee</h2>
//                             <p className="mt-1 text-sm text-stone-500">Enter the employee record and their existing Auth0 subject.</p>
//                             <form onSubmit={handleCreateEmployee} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                                 {([
//                                     ["emp_id", "Employee ID", "text"], ["name", "Full name", "text"],
//                                     ["email", "Email", "email"], ["department", "Department", "text"],
//                                     ["joiningDate", "Joining date", "date"], ["auth0sub", "Auth0 subject", "text"]
//                                 ] as const).map(([field, label, type]) => (
//                                     <label key={field} className="text-sm font-medium text-stone-700">
//                                         {label}
//                                         <input type={type} value={employeeForm[field]} onChange={(event) => setEmployeeForm((current) => ({ ...current, [field]: event.target.value }))} required={field !== "department"} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" />
//                                     </label>
//                                 ))}
//                                 <label className="text-sm font-medium text-stone-700 sm:col-span-2">Role
//                                     <select value={employeeForm.role} onChange={(event) => setEmployeeForm((current) => ({ ...current, role: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm">
//                                         <option value="EMPLOYEE">EMPLOYEE</option><option value="ADMIN">ADMIN</option>
//                                     </select>
//                                 </label>
//                                 {modalError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{modalError}</p>}
//                                 <div className="flex justify-end gap-3 sm:col-span-2">
//                                     <button type="button" disabled={isSubmitting} onClick={() => setShowEmployeeModal(false)} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium">Cancel</button>
//                                     <button type="submit" disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{isSubmitting ? "Creating…" : "Create employee"}</button>
//                                 </div>
//                             </form>
//                         </div>
//                     </div>
//                 )}

//                 {showLeaveTypeModal && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget && !isSubmitting) setShowLeaveTypeModal(false); }}>
//                         <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8">
//                             <h2 className="text-xl font-semibold text-stone-900">Add leave type</h2>
//                             <form onSubmit={handleCreateLeaveType} className="mt-6 space-y-4">
//                                 <label className="block text-sm font-medium text-stone-700">Leave name<input required value={leaveTypeForm.leave_name} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, leave_name: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm" /></label>
//                                 <label className="block text-sm font-medium text-stone-700">Description<textarea required rows={3} value={leaveTypeForm.description} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, description: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm" /></label>
//                                 <label className="block text-sm font-medium text-stone-700">Default leave days<input required type="number" min="1" step="1" value={leaveTypeForm.default_days} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, default_days: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm" /></label>
//                                 <label className="block text-sm font-medium text-stone-700">Leave category<select value={leaveTypeForm.is_paid ? "paid" : "unpaid"} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, is_paid: event.target.value === "paid" }))} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"><option value="paid">Paid</option><option value="unpaid">Unpaid</option></select></label>
//                                 {modalError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{modalError}</p>}
//                                 <div className="flex justify-end gap-3"><button type="button" disabled={isSubmitting} onClick={() => setShowLeaveTypeModal(false)} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium">Cancel</button><button type="submit" disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{isSubmitting ? "Creating…" : "Create leave type"}</button></div>
//                             </form>
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// }



import { useCallback, useEffect, useState, type FormEvent } from "react";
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
    comments: string | null;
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
        pill: "bg-slate-100 text-slate-700 ring-slate-500/20",
        dot: "bg-slate-400",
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

const ICONS: Record<string, string> = {
    dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
    users:
        "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3 2.9-5 6.5-5s6.5 2 6.5 5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 15c2 .6 3.5 2 3.5 5",
    calendar: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1zM8 13h3M8 16h3",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6",
    logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9",
    plus: "M12 5v14M5 12h14",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
};

function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={ICONS[name]} />
        </svg>
    );
}

function LogoMark() {
    return (
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-sm">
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

const panelClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const fieldClass =
    "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

export default function AdminDashboard() {
    const { logout, getAccessTokenSilently, user } = useAuth0();
    const getAccessToken = useCallback(async () => {
        const token = await getAccessTokenSilently();
        if (!token) throw new Error("Unable to retrieve an access token");
        return token;
    }, [getAccessTokenSilently]);

    type Employee = {
        id: number;
        emp_id: string;
        name: string;
        email: string;
        department?: string | null;
        role: string;
        joiningDate?: string | null;
        isActive: boolean;
        auth0sub: string;
    };

    type LeaveType = {
        id: number;
        leave_name: string;
        description?: string | null;
        default_days: number;
        is_paid: boolean;
    };

    type AdminView = "Dashboard" | "Employees" | "Leave Types" | "My Profile";
    type AdminProfile = Omit<Employee, "id" | "isActive" | "auth0sub">;

    const NAV: { view: AdminView; icon: string }[] = [
        { view: "Dashboard", icon: "dashboard" },
        { view: "Employees", icon: "users" },
        { view: "Leave Types", icon: "calendar" },
        { view: "My Profile", icon: "user" },
    ];

    const [activeView, setActiveView] = useState<AdminView>("Dashboard");
    const [profile, setProfile] = useState<AdminProfile | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState("");
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [actingId, setActingId] = useState<number | null>(null);
    const [filter, setFilter] = useState<Filter>("All");
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeeSearch, setEmployeeSearch] = useState("");
    const [isEmployeeLoading, setIsEmployeeLoading] = useState(true);
    const [employeeLoadError, setEmployeeLoadError] = useState("");
    const [employeeActionError, setEmployeeActionError] = useState("");
    const [updatingEmployeeId, setUpdatingEmployeeId] = useState<number | null>(null);
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
    const [leaveTypesLoading, setLeaveTypesLoading] = useState(true);
    const [leaveTypesError, setLeaveTypesError] = useState("");
    const [leaveTypeActionError, setLeaveTypeActionError] = useState("");
    const [deletingLeaveTypeId, setDeletingLeaveTypeId] = useState<number | null>(null);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showLeaveTypeModal, setShowLeaveTypeModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [modalError, setModalError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [rejectionRequestId, setRejectionRequestId] = useState<number | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [employeeForm, setEmployeeForm] = useState({
        emp_id: "", name: "", email: "", department: "", role: "EMPLOYEE",
        joiningDate: ""
    });
    const [leaveTypeForm, setLeaveTypeForm] = useState({
        leave_name: "", description: "", default_days: "", is_paid: true
    });

    const fetchEmployees = useCallback(async () => {
        try {
            setIsEmployeeLoading(true);
            setEmployeeLoadError("");
            const response = await apiRequest(getAccessToken, "/api/users", {
                method: "GET"
            });
            const records = response.data?.employees ?? [];
            if (
                !Array.isArray(records) ||
                records.some((employee) => typeof employee?.isActive !== "boolean")
            ) {
                throw new Error("Employee records are missing their database active status.");
            }
            setEmployees(records);
        } catch (error) {
            setEmployeeLoadError(
                error instanceof Error ? error.message : "Failed to load employees."
            );
        } finally {
            setIsEmployeeLoading(false);
        }
    }, [getAccessToken]);

    const fetchLeaveTypes = useCallback(async () => {
        try {
            setLeaveTypesLoading(true);
            setLeaveTypesError("");
            const response = await apiRequest(getAccessToken, "/api/leave-types");
            const records = response.data?.leaveTypes ?? [];
            if (!Array.isArray(records)) throw new Error("Invalid leave types response.");
            setLeaveTypes(records);
        } catch (error) {
            setLeaveTypesError(
                error instanceof Error ? error.message : "Failed to load leave types."
            );
        } finally {
            setLeaveTypesLoading(false);
        }
    }, [getAccessToken]);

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
                getAccessToken,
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
                    comments: request.comments ?? null,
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
    }, [getAccessToken]);

    useEffect(() => {
        fetchEmployees();
        fetchLeaveRequests();
        fetchLeaveTypes();
    }, [fetchEmployees, fetchLeaveRequests, fetchLeaveTypes]);

    useEffect(() => {
        if (activeView !== "My Profile") return;
        let cancelled = false;

        const fetchProfile = async () => {
            try {
                setIsProfileLoading(true);
                setProfileError("");
                const response = await apiRequest(getAccessToken, "/api/users/me");
                const employee = response.data?.employee;
                if (!employee) throw new Error("The profile response is invalid.");
                if (!cancelled) setProfile(employee);
            } catch (error) {
                if (!cancelled) {
                    setProfileError(
                        error instanceof Error ? error.message : "Failed to load your profile."
                    );
                }
            } finally {
                if (!cancelled) setIsProfileLoading(false);
            }
        };

        fetchProfile();
        return () => {
            cancelled = true;
        };
    }, [activeView, getAccessToken]);

    const handleRequestAction = async (
        id: number,
        newStatus: string,
        comments?: string
    ): Promise<boolean> => {
        try {
            setActingId(id);
            setActionError("");

            await apiRequest(
                getAccessToken,
                `/api/leave-requests/${id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: newStatus.toUpperCase(),
                        ...(comments === undefined ? {} : { comments })
                    }),
                }
            );

            const displayStatus =
                newStatus.charAt(0) + newStatus.slice(1).toLowerCase();
            setLeaveRequests((current) =>
                current.map((request) =>
                    request.id === id
                        ? {
                              ...request,
                              status: displayStatus,
                              comments:
                                  comments === undefined
                                      ? request.comments
                                      : comments.trim() || null
                          }
                        : request
                )
            );
            await fetchLeaveRequests();
            return true;
        } catch (error) {
            console.error("Failed to update leave request:", error);
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to update the leave request."
            );
            return false;
        } finally {
            setActingId(null);
        }
    };

    const confirmRejection = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const reason = rejectionReason.trim();
        if (rejectionRequestId === null || !reason) return;

        const updated = await handleRequestAction(
            rejectionRequestId,
            "REJECTED",
            reason
        );
        if (updated) {
            setRejectionRequestId(null);
            setRejectionReason("");
        }
    };

    const handleEmployeeStatusChange = async (employee: Employee) => {
        const nextIsActive = !employee.isActive;
        const action = nextIsActive ? "Activate" : "Deactivate";
        if (!window.confirm(
            `${action} ${employee.name}? ${
                nextIsActive
                    ? "They will regain access to LeaveManager."
                    : "They will lose access to LeaveManager, but their leave requests and balances will be preserved."
            }`
        )) return;

        try {
            setUpdatingEmployeeId(employee.id);
            setEmployeeActionError("");
            await apiRequest(
                getAccessToken,
                `/api/users/${employee.id}/${nextIsActive ? "activate" : "deactivate"}`,
                { method: "PATCH" }
            );
            setSuccessMessage(`${employee.name} has been ${nextIsActive ? "activated" : "deactivated"}.`);
            await fetchEmployees();
        } catch (error) {
            setEmployeeActionError(
                error instanceof Error ? error.message : `Failed to ${action.toLowerCase()} employee.`
            );
        } finally {
            setUpdatingEmployeeId(null);
        }
    };

    const handleDeleteLeaveType = async (leaveType: LeaveType) => {
        if (!window.confirm(
            `Permanently delete "${leaveType.leave_name}" and all associated leave requests and balances? This cannot be undone.`
        )) return;

        try {
            setDeletingLeaveTypeId(leaveType.id);
            setLeaveTypeActionError("");
            await apiRequest(getAccessToken, `/api/leave-types/${leaveType.id}`, {
                method: "DELETE"
            });
            setSuccessMessage(`${leaveType.leave_name} and its related records were deleted.`);
            await fetchLeaveTypes();
        } catch (error) {
            setLeaveTypeActionError(
                error instanceof Error ? error.message : "Failed to delete leave type."
            );
        } finally {
            setDeletingLeaveTypeId(null);
        }
    };

    const openEmployeeModal = () => {
        setModalError("");
        setEmployeeForm({
            emp_id: "", name: "", email: "", department: "", role: "EMPLOYEE",
            joiningDate: "",
        });
        setShowEmployeeModal(true);
    };

    const openLeaveTypeModal = () => {
        setModalError("");
        setLeaveTypeForm({ leave_name: "", description: "", default_days: "", is_paid: true });
        setShowLeaveTypeModal(true);
    };

    const handleCreateEmployee = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setModalError("");
        if (!employeeForm.emp_id.trim() || !employeeForm.name.trim() ||
            !employeeForm.email.trim()) {
            setModalError("Employee ID, name, email and department are required.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employeeForm.email)) {
            setModalError("Enter a valid email address.");
            return;
        }
        try {
            setIsSubmitting(true);
            await apiRequest(getAccessToken, "/api/users", {
                method: "POST",
                body: JSON.stringify({
                    ...employeeForm,
                    emp_id: employeeForm.emp_id.trim(),
                    name: employeeForm.name.trim(),
                    email: employeeForm.email.trim(),
                    department: employeeForm.department.trim(),
                    // auth0sub: employeeForm.auth0sub.trim(),
                    joiningDate: employeeForm.joiningDate || null
                })
            });
            setSuccessMessage("Employee created successfully.");
            setShowEmployeeModal(false);
            await fetchEmployees();
        } catch (error) {
            setModalError(error instanceof Error ? error.message : "Failed to create employee.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCreateLeaveType = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setModalError("");
        const days = Number(leaveTypeForm.default_days);
        if (!leaveTypeForm.leave_name.trim() || !leaveTypeForm.description.trim() ||
            !Number.isInteger(days) || days <= 0) {
            setModalError("Leave name, description, and a positive whole number of default days are required.");
            return;
        }
        try {
            setIsSubmitting(true);
            await apiRequest(getAccessToken, "/api/leave-types", {
                method: "POST",
                body: JSON.stringify({
                    leave_name: leaveTypeForm.leave_name.trim(),
                    description: leaveTypeForm.description.trim(),
                    default_days: days,
                    is_paid: leaveTypeForm.is_paid
                })
            });
            setSuccessMessage("Leave type created successfully.");
            setShowLeaveTypeModal(false);
            await fetchLeaveTypes();
        } catch (error) {
            setModalError(error instanceof Error ? error.message : "Failed to create leave type.");
        } finally {
            setIsSubmitting(false);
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
            dot: "bg-slate-400",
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

    const filteredEmployees = employees.filter((employee) =>
        `${employee.name} ${employee.email} ${employee.emp_id}`
            .toLowerCase()
            .includes(employeeSearch.toLowerCase())
    );

    const todayLabel = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const pageTitles: Record<AdminView, { title: string; subtitle: string }> = {
        Dashboard: { title: "Dashboard", subtitle: todayLabel },
        Employees: { title: "Employees", subtitle: `${employees.length} employee records` },
        "Leave Types": { title: "Leave types", subtitle: `${leaveTypes.length} leave types` },
        "My Profile": { title: "My profile", subtitle: "Your authenticated employee profile." },
    };

    const doLogout = () =>
        logout({
            logoutParams: {
                returnTo: window.location.origin,
            },
        });

    return (
        <div className="min-h-screen bg-slate-50 text-left text-slate-900 lg:flex">
            {/* Sidebar */}
            <aside className="bg-slate-950 text-slate-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
                <div className="flex items-center gap-3 px-5 py-5">
                    <LogoMark />
                    <span className="text-base font-semibold tracking-tight text-white">
                        LeaveManager
                    </span>
                </div>

                <nav
                    className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
                    aria-label="Admin navigation"
                >
                    <p className="mb-1 mt-2 hidden px-3 text-xs font-medium text-slate-500 lg:block">
                        Admin
                    </p>
                    {NAV.map(({ view, icon }) => (
                        <button
                            key={view}
                            type="button"
                            onClick={() => setActiveView(view)}
                            aria-current={activeView === view ? "page" : undefined}
                            className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                                activeView === view
                                    ? "bg-white/10 text-white"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }`}
                        >
                            <Icon name={icon} className="h-[18px] w-[18px]" />
                            {view}
                        </button>
                    ))}
                </nav>

                <div className="hidden border-t border-white/10 p-3 lg:block">
                    <button
                        type="button"
                        onClick={doLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                        <Icon name="logout" className="h-[18px] w-[18px]" />
                        Log out
                    </button>
                </div>
            </aside>

            {/* Content */}
            <main className="min-w-0 flex-1">
                <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                            {pageTitles[activeView].title}
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {pageTitles[activeView].subtitle}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={openEmployeeModal}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                        >
                            <Icon name="plus" className="h-4 w-4" />
                            Add employee
                        </button>
                        <button
                            type="button"
                            onClick={openLeaveTypeModal}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
                        >
                            <Icon name="plus" className="h-4 w-4" />
                            Add leave type
                        </button>
                        <button
                            type="button"
                            onClick={doLogout}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 lg:hidden"
                        >
                            <Icon name="logout" className="h-4 w-4" />
                            Log out
                        </button>
                    </div>
                </div>

                <div className="flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-8 lg:px-10">
                    {successMessage && (
                        <p role="status" className="flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            <span>{successMessage}</span>
                            <button type="button" onClick={() => setSuccessMessage("")} className="font-semibold">Dismiss</button>
                        </p>
                    )}

                    {activeView === "Employees" ? (
                        <section className={panelClass}>
                            <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900">All employees</h2>
                                    <p className="mt-0.5 text-sm text-slate-500">Search by name, email, or employee ID.</p>
                                </div>
                                <div className="relative w-full sm:max-w-xs">
                                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="search"
                                        value={employeeSearch}
                                        onChange={(event) => setEmployeeSearch(event.target.value)}
                                        placeholder="Search name, email, or ID"
                                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                </div>
                            </div>
                            {employeeActionError && (
                                <p role="alert" className="mx-6 mt-5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                    {employeeActionError}
                                </p>
                            )}
                            {isEmployeeLoading ? (
                                <p className="px-6 py-12 text-sm text-slate-500">Loading employees…</p>
                            ) : employeeLoadError ? (
                                <div className="px-6 py-12">
                                    <p className="text-sm text-rose-600">{employeeLoadError}</p>
                                    <button type="button" onClick={fetchEmployees} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Try again</button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="bg-slate-50/70 text-xs text-slate-500">
                                                <th className="px-6 py-3 font-medium">Employee</th>
                                                <th className="px-4 py-3 font-medium">Department</th>
                                                <th className="px-4 py-3 font-medium">Role</th>
                                                <th className="px-4 py-3 font-medium">Joining date</th>
                                                <th className="px-4 py-3 font-medium">Status</th>
                                                <th className="px-6 py-3 font-medium">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredEmployees.map((employee) => {
                                                const isCurrentUser = employee.auth0sub === user?.sub;
                                                const isUpdating = updatingEmployeeId === employee.id;
                                                return (
                                                <tr key={employee.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                                                                {getInitials(employee.name)}
                                                            </span>
                                                            <div>
                                                                <p className="font-medium text-slate-900">{employee.name}</p>
                                                                <p className="text-xs text-slate-500">{employee.emp_id} · {employee.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 text-slate-600">{employee.department || "—"}</td>
                                                    <td className="px-4 py-4">
                                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${employee.role === "ADMIN" ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-700"}`}>
                                                            {employee.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-slate-600">{formatDate(employee.joiningDate)}</td>
                                                    <td className="px-4 py-4">
                                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                            employee.isActive
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-slate-100 text-slate-600"
                                                        }`}>
                                                            {employee.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <button
                                                            type="button"
                                                            disabled={isUpdating || (employee.isActive && isCurrentUser)}
                                                            onClick={() => handleEmployeeStatusChange(employee)}
                                                            title={employee.isActive && isCurrentUser ? "You cannot deactivate your own account" : undefined}
                                                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                employee.isActive
                                                                    ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                                                    : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                            }`}
                                                        >
                                                            {isUpdating
                                                                ? `${employee.isActive ? "Deactivating" : "Activating"}…`
                                                                : employee.isActive
                                                                  ? "Deactivate"
                                                                  : "Activate"}
                                                        </button>
                                                    </td>
                                                </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                    {filteredEmployees.length === 0 && (
                                        <p className="px-6 py-12 text-sm text-slate-500">No employees match your search.</p>
                                    )}
                                </div>
                            )}
                        </section>
                    ) : activeView === "Leave Types" ? (
                        <section className={panelClass}>
                            <div className="border-b border-slate-100 px-6 py-5">
                                <h2 className="text-lg font-semibold text-slate-900">Leave types</h2>
                                <p className="mt-0.5 text-sm text-slate-500">
                                    Deleting a leave type permanently removes its requests and balances.
                                </p>
                            </div>
                            {leaveTypeActionError && (
                                <p role="alert" className="mx-6 mt-5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                    {leaveTypeActionError}
                                </p>
                            )}
                            {leaveTypesLoading ? (
                                <p className="px-6 py-12 text-sm text-slate-500">Loading leave types…</p>
                            ) : leaveTypesError ? (
                                <div className="px-6 py-12">
                                    <p className="text-sm text-rose-600">{leaveTypesError}</p>
                                    <button
                                        type="button"
                                        onClick={fetchLeaveTypes}
                                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : leaveTypes.length === 0 ? (
                                <p className="px-6 py-12 text-sm text-slate-500">No leave types have been created.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="bg-slate-50/70 text-xs text-slate-500">
                                                <th className="px-6 py-3 font-medium">Leave type</th>
                                                <th className="px-4 py-3 font-medium">Description</th>
                                                <th className="px-4 py-3 font-medium">Allocated days</th>
                                                <th className="px-4 py-3 font-medium">Category</th>
                                                <th className="px-6 py-3 font-medium">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {leaveTypes.map((leaveType) => (
                                                <tr key={leaveType.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                                                    <td className="px-6 py-4 font-medium text-slate-900">{leaveType.leave_name}</td>
                                                    <td className="px-4 py-4 text-slate-600">{leaveType.description || "—"}</td>
                                                    <td className="px-4 py-4 text-slate-600">{leaveType.default_days}</td>
                                                    <td className="px-4 py-4 text-slate-600">{leaveType.is_paid ? "Paid" : "Unpaid"}</td>
                                                    <td className="px-6 py-4">
                                                        <button
                                                            type="button"
                                                            disabled={deletingLeaveTypeId === leaveType.id}
                                                            onClick={() => handleDeleteLeaveType(leaveType)}
                                                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {deletingLeaveTypeId === leaveType.id ? "Deleting…" : "Delete"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    ) : activeView === "My Profile" ? (
                        <section className={`${panelClass} overflow-hidden`}>
                            <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />
                            <div className="px-6 pb-8 sm:px-8">
                                {isProfileLoading ? (
                                    <p className="pt-8 text-sm text-slate-500">Loading your profile…</p>
                                ) : profileError ? (
                                    <div role="alert" className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
                                        {profileError}
                                    </div>
                                ) : profile ? (
                                    <>
                                        <div className="-mt-8 flex items-end gap-4">
                                            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-xl font-semibold text-indigo-600 shadow ring-4 ring-white">
                                                {getInitials(profile.name)}
                                            </span>
                                            <div className="pb-1">
                                                <p className="text-lg font-semibold text-slate-900">{profile.name}</p>
                                                <p className="text-sm text-slate-500">{profile.email}</p>
                                            </div>
                                        </div>
                                        <dl className="mt-8 grid grid-cols-1 border-t border-slate-100 sm:grid-cols-2 sm:gap-x-10">
                                            {[
                                                ["Employee ID", profile.emp_id],
                                                ["Full name", profile.name],
                                                ["Email", profile.email],
                                                ["Department", profile.department || "—"],
                                                ["Role", profile.role],
                                                ["Joining date", formatDate(profile.joiningDate)]
                                            ].map(([label, value]) => (
                                                <div key={label} className="border-b border-slate-100 py-4">
                                                    <dt className="text-xs font-medium text-slate-400">{label}</dt>
                                                    <dd className="mt-1 font-medium text-slate-900">{value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </>
                                ) : null}
                            </div>
                        </section>
                    ) : (
                        <>
                            {/* Greeting banner */}
                            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:p-8">
                                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
                                <div className="relative max-w-xl">
                                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                        Welcome back, Admin
                                    </h2>
                                    <p className="mt-2 text-indigo-100">
                                        {pendingRequests > 0
                                            ? `You have ${pendingRequests} leave ${
                                                  pendingRequests === 1 ? "request" : "requests"
                                              } waiting for a decision.`
                                            : "You’re all caught up. No requests are waiting."}
                                    </p>
                                </div>
                            </section>

                            {/* Summary */}
                            <section className={`${panelClass} grid grid-cols-2 divide-slate-100 lg:grid-cols-5 lg:divide-x`}>
                                {summaryCards.map((card) => {
                                    const needsAttention =
                                        card.title === "Pending" && card.count > 0;

                                    return (
                                        <div
                                            key={card.title}
                                            className={`p-5 ${needsAttention ? "bg-amber-50/70" : ""}`}
                                        >
                                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                                <span className={`h-2 w-2 rounded-full ${card.dot}`} />
                                                {card.title}
                                            </div>
                                            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                                                {card.count}
                                            </p>
                                            <p className="mt-1 text-sm text-slate-400">
                                                {card.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </section>

                            {/* Leave requests */}
                            <section className={panelClass}>
                                <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-slate-900">
                                            Leave requests
                                        </h2>
                                        <p className="mt-0.5 text-sm text-slate-500">
                                            Review and decide on employee requests.
                                        </p>
                                    </div>

                                    <div
                                        className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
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
                                                        ? "bg-white text-slate-900 shadow-sm"
                                                        : "text-slate-500 hover:text-slate-800"
                                                }`}
                                            >
                                                {option}
                                                <span className="ml-1.5 text-xs text-slate-400">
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
                                    <div className="flex items-center gap-3 px-6 py-12 text-slate-500">
                                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 motion-reduce:animate-none" />
                                        Loading leave requests…
                                    </div>
                                ) : loadError ? (
                                    <div className="px-6 py-12">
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
                                    <p className="px-6 py-12 text-sm text-slate-500">
                                        {emptyMessage}
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="bg-slate-50/70 text-xs text-slate-500">
                                                    <th className="px-6 py-3 font-medium">Employee</th>
                                                    <th className="px-4 py-3 font-medium">Leave type</th>
                                                    <th className="px-4 py-3 font-medium">From</th>
                                                    <th className="px-4 py-3 font-medium">To</th>
                                                    <th className="px-4 py-3 font-medium">Days</th>
                                                    <th className="px-4 py-3 font-medium">Status</th>
                                                    <th className="px-6 py-3 font-medium">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {visibleRequests.map((request) => (
                                                    <tr
                                                        key={request.id}
                                                        className="border-t border-slate-100 hover:bg-slate-50/60"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                                                                    {getInitials(request.employeeName)}
                                                                </span>
                                                                <div>
                                                                    <p className="font-medium text-slate-900">
                                                                        {request.employeeName}
                                                                    </p>
                                                                    <p className="text-xs text-slate-400">
                                                                        {request.empId}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-600">
                                                            {request.leaveType}
                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                                            {request.startDate}
                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                                            {request.endDate}
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-600">
                                                            {request.days}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <div className="flex flex-col items-start gap-1.5">
                                                                <StatusBadge status={request.status} />
                                                                {request.comments && (
                                                                    <p className="max-w-56 text-xs text-slate-500">
                                                                        {request.status === "Rejected" ? "Rejection reason" : "Admin comment"}: {request.comments}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            {["Pending", "Approved", "Rejected"].includes(request.status) ? (
                                                                <div className="flex flex-wrap gap-2">
                                                                    {request.status !== "Approved" && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={actingId === request.id}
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
                                                                    )}
                                                                    {request.status !== "Rejected" && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={actingId === request.id}
                                                                        onClick={() => {
                                                                            setActionError("");
                                                                            setRejectionReason("");
                                                                            setRejectionRequestId(request.id);
                                                                        }}
                                                                        className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                                    >
                                                                        Reject
                                                                    </button>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-slate-400">No actions</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>
            </main>

            {showEmployeeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget && !isSubmitting) setShowEmployeeModal(false); }}>
                    <div role="dialog" aria-modal="true" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8">
                        <h2 className="text-xl font-semibold text-slate-900">Add new employee</h2>
                        {/* <p className="mt-1 text-sm text-slate-500">Enter the employee record and their existing Auth0 subject.</p> */}
                        <form onSubmit={handleCreateEmployee} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {([
                                ["emp_id", "Employee ID", "text"], ["name", "Full name", "text"],
                                ["email", "Email", "email"],
                                ["joiningDate", "Joining date", "date"]
                            ] as const).map(([field, label, type]) => (
                                <label key={field} className="text-sm font-medium text-slate-700">
                                    {label}
                                    <input type={type} value={employeeForm[field]} onChange={(event) => setEmployeeForm((current) => ({ ...current, [field]: event.target.value }))} required className={fieldClass} />
                                </label>
                            ))}
    <label className="text-sm font-medium text-slate-700 sm:col-span-2">
    Department
    <select
        value={employeeForm.department}
        onChange={(event) =>
            setEmployeeForm((current) => ({
                ...current,
                department: event.target.value
            }))
        }
        className={fieldClass}
    >
        <option value="">Select Department</option>
        <option value="HR">HR</option>
        <option value="FINANCE">FINANCE</option>
        <option value="TA">TALENT ACQUISITION</option>
        <option value="NETOPS">NETOPS</option>
        <option value="DEVOPS">DEVOPS</option>
        <option value="MARKETING">MARKETING</option>
        <option value="ENGINEERING">ENGINEERING</option>
    </select>
</label>

    <label className="text-sm font-medium text-slate-700 sm:col-span-2">
    Role
    <select
        value={employeeForm.role}
        onChange={(event) =>
            setEmployeeForm((current) => ({
                ...current,
                role: event.target.value
            }))
        }
        className={fieldClass}
    >
        <option value="EMPLOYEE">EMPLOYEE</option>
        <option value="ADMIN">ADMIN</option>
    </select>
</label>
                            {modalError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{modalError}</p>}
                            <div className="flex justify-start gap-3 border-t border-slate-100 pt-5 sm:col-span-2">
                                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">{isSubmitting ? "Creating…" : "Create employee"}</button>
                                <button type="button" disabled={isSubmitting} onClick={() => setShowEmployeeModal(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showLeaveTypeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget && !isSubmitting) setShowLeaveTypeModal(false); }}>
                    <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8">
                        <h2 className="text-xl font-semibold text-slate-900">Add leave type</h2>
                        <p className="mt-1 text-sm text-slate-500">Define a new type of leave employees can request.</p>
                        <form onSubmit={handleCreateLeaveType} className="mt-6 space-y-4">
                            <label className="block text-sm font-medium text-slate-700">Leave name<input required value={leaveTypeForm.leave_name} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, leave_name: event.target.value }))} className={fieldClass} /></label>
                            <label className="block text-sm font-medium text-slate-700">Description<textarea required rows={3} value={leaveTypeForm.description} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, description: event.target.value }))} className={fieldClass} /></label>
                            <label className="block text-sm font-medium text-slate-700">Default leave days<input required type="number" min="1" step="1" value={leaveTypeForm.default_days} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, default_days: event.target.value }))} className={fieldClass} /></label>
                            <label className="block text-sm font-medium text-slate-700">Leave category<select value={leaveTypeForm.is_paid ? "paid" : "unpaid"} onChange={(event) => setLeaveTypeForm((current) => ({ ...current, is_paid: event.target.value === "paid" }))} className={fieldClass}><option value="paid">Paid</option><option value="unpaid">Unpaid</option></select></label>
                            {modalError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{modalError}</p>}
                            <div className="flex justify-start gap-3 border-t border-slate-100 pt-5">
                                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">{isSubmitting ? "Creating…" : "Create leave type"}</button>
                                <button type="button" disabled={isSubmitting} onClick={() => setShowLeaveTypeModal(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {rejectionRequestId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="rejection-dialog-title"
                        className="w-full max-w-lg rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
                    >
                        <h2 id="rejection-dialog-title" className="text-xl font-semibold text-slate-900">
                            Reject leave request
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter a reason that will be saved with the request.
                        </p>
                        <form onSubmit={confirmRejection} className="mt-5 space-y-4">
                            <label className="block text-sm font-medium text-slate-700">
                                Rejection reason
                                <textarea
                                    autoFocus
                                    required
                                    rows={4}
                                    value={rejectionReason}
                                    onChange={(event) => setRejectionReason(event.target.value)}
                                    className={fieldClass}
                                />
                            </label>
                            {actionError && (
                                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                    {actionError}
                                </p>
                            )}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    disabled={actingId === rejectionRequestId}
                                    onClick={() => {
                                        setRejectionRequestId(null);
                                        setRejectionReason("");
                                        setActionError("");
                                    }}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!rejectionReason.trim() || actingId === rejectionRequestId}
                                    className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {actingId === rejectionRequestId ? "Rejecting…" : "Confirm Rejection"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}