// // // import { useEffect, useState } from "react";
// // // import { useAuth0 } from "@auth0/auth0-react";
// // // import { apiRequest } from "../services/api";

// // // export default function UserDashboard() {
// // //   const { logout, getAccessTokenSilently } = useAuth0();



// // //   const [leaveRequests, setLeaveRequests] = useState([]);
// // //   const [leaveBalances, setLeaveBalances] = useState([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState("");
// // //   const [isSubmitting, setIsSubmitting] = useState(false);
// // //   const [leaveTypeId, setLeaveTypeId] = useState("");
// // //   const [startDate, setStartDate] = useState("");
// // //   const [endDate, setEndDate] = useState("");
// // //   const [reason, setReason] = useState("");


// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     const fetchDashboardData = async () => {
// // //       try {
// // //         setLoading(true);
// // //         setError("");

// // //         const [requestsData, balancesData] = await Promise.all([
// // //           apiRequest(getAccessTokenSilently, "/api/leave-requests/me"),
// // //           apiRequest(getAccessTokenSilently, "/api/leave-balances/me"),
// // //         ]);

// // //         if (!cancelled) {
// // //           setLeaveRequests(requestsData.leaveRequests || []);
// // //           setLeaveBalances(balancesData.balances || []);
// // //         }
// // //       } catch (err) {
// // //         console.error("Error fetching dashboard data:", err);

// // //         if (!cancelled) {
// // //           setError(err.message || "Failed to load dashboard data");
// // //         }
// // //       } finally {
// // //         if (!cancelled) {
// // //           setLoading(false);
// // //         }
// // //       }
// // //     };



// // //     fetchDashboardData();

// // //     return () => {
// // //       cancelled = true;
// // //     };
// // //   }, [getAccessTokenSilently]);

// // //   // Calculate total remaining leave days
// // //   const totalLeaveBalance = leaveBalances.reduce(
// // //     (total, balance) =>
// // //       total +
// // //       Number(balance.days_remaining ?? balance.days_total - balance.days_used),
// // //     0,
// // //   );

// // //   const handleCreateLeaveRequest = async (e) => {
// // //   e.preventDefault();

// // //   if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
// // //     alert("Please fill in all the fields.");
// // //     return;
// // //   }

// // //   try {
// // //     setIsSubmitting(true);

// // //     const response = await apiRequest(
// // //       getAccessTokenSilently,
// // //       "/api/leave-requests/me",
// // //       {
// // //         method: "POST",
// // //         body: JSON.stringify({
// // //           leave_id: Number(leaveTypeId),
// // //           start_date: startDate,
// // //           end_date: endDate,
// // //           reason: reason.trim(),
// // //         }),
// // //       }
// // //     );

// // //     console.log("Leave request created:", response);

// // //     // Fetch the latest requests from the database
// // //     await fetchLeaveRequests();

// // //     // Clear the form
// // //     setLeaveTypeId("");
// // //     setStartDate("");
// // //     setEndDate("");
// // //     setReason("");

// // //     alert("Leave request submitted successfully!");
// // //   } catch (error) {
// // //     console.error("Error creating leave request:", error);
// // //     alert("Failed to submit leave request. Please try again.");
// // //   } finally {
// // //     setIsSubmitting(false);
// // //   }
// // // };

// // //   const currentYear = new Date().getFullYear();

// // //   const currentYearRequests = leaveRequests.filter((request) => {
// // //     return new Date(request.start_date).getFullYear() === currentYear;
// // //   });

// // //   const pendingRequests = currentYearRequests.filter(
// // //     (request) => request.status === "PENDING",
// // //   ).length;

// // //   const approvedLeaveDays = currentYearRequests
// // //     .filter((request) => request.status === "APPROVED")
// // //     .reduce((total, request) => total + Number(request.total_days), 0);

// // //   const rejectedRequests = currentYearRequests.filter(
// // //     (request) => request.status === "REJECTED",
// // //   ).length;

// // //   const getStatusStyle = (status) => {
// // //     switch (status) {
// // //       case "PENDING":
// // //         return "bg-yellow-100 text-yellow-700";
// // //       case "APPROVED":
// // //         return "bg-green-100 text-green-700";
// // //       case "REJECTED":
// // //         return "bg-red-100 text-red-700";
// // //       case "CANCELLED":
// // //         return "bg-gray-100 text-gray-700";
// // //       default:
// // //         return "bg-gray-100 text-gray-700";
// // //     }
// // //   };

// // //   const fetchLeaveRequests = async () => {
// // //   try {
// // //     const data = await apiRequest(
// // //       getAccessTokenSilently,
// // //       "/api/leave-requests/me",
// // //       {
// // //         method: "GET",
// // //       }
// // //     );

// // //     console.log("My leave requests:", data);

// // //     const requests = Array.isArray(data)
// // //       ? data
// // //       : data.leaveRequests ?? [];

// // //     const formattedRequests = requests.map((request) => ({
// // //       id: request.id,
// // //       leaveType: request.leaveType?.leave_name ?? "Unknown",
// // //       startDate: request.start_date
// // //         ? new Date(request.start_date).toLocaleDateString("en-GB")
// // //         : "N/A",
// // //       endDate: request.end_date
// // //         ? new Date(request.end_date).toLocaleDateString("en-GB")
// // //         : "N/A",
// // //       days: request.total_days,
// // //       status:
// // //         request.status?.charAt(0) +
// // //         request.status?.slice(1).toLowerCase(),
// // //       reason: request.reason,
// // //     }));

// // //     setLeaveRequests(formattedRequests);
// // //   } catch (error) {
// // //     console.error("Error fetching my leave requests:", error);
// // //   }
// // // };

// // // useEffect(() => {
// // //   fetchLeaveRequests();
// // // }, []);

// // //   const formatDate = (dateString) => {
// // //     if (!dateString) return "-";

// // //     // Avoid timezone shifts for MySQL DATE values
// // //     const [year, month, day] = dateString.slice(0, 10).split("-");

// // //     return new Date(
// // //       Number(year),
// // //       Number(month) - 1,
// // //       Number(day),
// // //     ).toLocaleDateString("en-GB", {
// // //       day: "2-digit",
// // //       month: "short",
// // //       year: "numeric",
// // //     });
// // //   };

// // //   if (loading) {
// // //     return (
// // //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// // //         <p className="text-gray-500">Loading your dashboard...</p>
// // //       </div>
// // //     );
// // //   }

// // //   if (error) {
// // //     return (
// // //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// // //         <p className="text-red-600">{error}</p>
// // //       </div>
// // //     );
// // //   }

// // //   return (
// // //     <div className="min-h-screen bg-gray-50 p-6 md:p-10">
// // //       <div className="max-w-6xl mx-auto flex flex-col gap-8">
// // //         {/* Header */}
// // //         <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
// // //           <div>
// // //             <h2 className="text-2xl font-bold text-gray-800">LeaveManager</h2>

// // //             <h1 className="text-3xl font-bold text-gray-900 mt-4">
// // //               Welcome Back, Employee!
// // //             </h1>

// // //             <p className="text-gray-500 mt-2">
// // //               Here's an overview of your leave activity.
// // //             </p>
// // //           </div>

// // //           <button
// // //             onClick={() =>
// // //               logout({
// // //                 logoutParams: {
// // //                   returnTo: window.location.origin,
// // //                 },
// // //               })
// // //             }
// // //             className="self-start sm:self-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
// // //           >
// // //             Logout
// // //           </button>
// // //         </header>

// // //         {/* Summary Cards */}
// // //         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
// // //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// // //             <p className="text-sm text-gray-500">Total Leave Balance</p>
// // //             <p className="text-3xl font-bold text-gray-800 mt-3">
// // //               {totalLeaveBalance}
// // //             </p>
// // //             <p className="text-sm text-gray-400 mt-1">Days Remaining</p>
// // //           </div>

// // //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// // //             <p className="text-sm text-gray-500">Pending Requests</p>
// // //             <p className="text-3xl font-bold text-yellow-600 mt-3">
// // //               {pendingRequests}
// // //             </p>
// // //             <p className="text-sm text-gray-400 mt-1">Awaiting Approval</p>
// // //           </div>

// // //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// // //             <p className="text-sm text-gray-500">Approved Leave Days</p>
// // //             <p className="text-3xl font-bold text-green-600 mt-3">
// // //               {approvedLeaveDays}
// // //             </p>
// // //             <p className="text-sm text-gray-400 mt-1">This Year</p>
// // //           </div>

// // //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// // //             <p className="text-sm text-gray-500">Rejected Requests</p>
// // //             <p className="text-3xl font-bold text-red-600 mt-3">
// // //               {rejectedRequests}
// // //             </p>
// // //             <p className="text-sm text-gray-400 mt-1">This Year</p>
// // //           </div>
// // //         </div>

// // //         {/* Apply for Leave Button */}
// // //         <div className="flex justify-end">
// // //           <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition">
// // //             + Apply for Leave
// // //           </button>
// // //         </div>

// // //         {/* Recent Leave Requests */}
// // //         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
// // //           <div className="flex justify-between items-center mb-6">
// // //             <h2 className="text-xl font-semibold text-gray-800">
// // //               Recent Leave Requests
// // //             </h2>

// // //             <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
// // //               View All
// // //             </button>
// // //           </div>

// // //           <div className="overflow-x-auto">
// // //             <table className="w-full text-left">
// // //               <thead>
// // //                 <tr className="border-b border-gray-200 text-sm text-gray-500">
// // //                   <th className="py-3 px-4">Leave Type</th>
// // //                   <th className="py-3 px-4">Start Date</th>
// // //                   <th className="py-3 px-4">End Date</th>
// // //                   <th className="py-3 px-4">Days</th>
// // //                   <th className="py-3 px-4">Status</th>
// // //                 </tr>
// // //               </thead>

// // //               <tbody>
// // //                 {leaveRequests.map((request) => (
// // //                   <tr
// // //                     key={request.id}
// // //                     className="border-b border-gray-100 hover:bg-gray-50"
// // //                   >
// // //                     <td className="py-4 px-4 font-medium text-gray-800">
// // //                       {request.leaveType?.leave_name || "Leave"}
// // //                     </td>

// // //                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// // //                       {formatDate(request.start_date)}
// // //                     </td>

// // //                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// // //                       {formatDate(request.end_date)}
// // //                     </td>

// // //                     <td className="py-4 px-4 text-gray-600">
// // //                       {request.total_days}
// // //                     </td>

// // //                     <td className="py-4 px-4">
// // //                       <span
// // //                         className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}
// // //                       >
// // //                         {request.status}
// // //                       </span>
// // //                     </td>
// // //                   </tr>
// // //                 ))}
// // //               </tbody>
// // //             </table>

// // //             {leaveRequests.length === 0 && (
// // //               <p className="text-center text-gray-500 py-8">
// // //                 You haven't submitted any leave requests yet.
// // //               </p>
// // //             )}
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // import { useCallback, useEffect, useState, type FormEvent } from "react";
// // import { useAuth0 } from "@auth0/auth0-react";
// // import { apiRequest } from "../services/api";

// // type LeaveType = {
// //   id: number;
// //   leave_name: string;
// //   name?: string;
// //   description?: string | null;
// //   default_days?: number;
// //   is_paid?: boolean;
// // };

// // type LeaveBalance = {
// //   days_remaining?: number;
// //   days_total: number;
// //   days_used: number;
// //   leavetype?: LeaveType;
// //   leaveType?: LeaveType;
// //   leave_type?: LeaveType;
// // };

// // type LeaveRequest = {
// //   id: number;
// //   leaveType?: LeaveType;
// //   start_date: string;
// //   end_date: string;
// //   total_days: number;
// //   status: string;
// // };

// // export default function UserDashboard() {
// //   const { logout, getAccessTokenSilently } = useAuth0();

  

// //   const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
// //   const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
// //   const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
// //   const [isLoadingLeaveTypes, setIsLoadingLeaveTypes] = useState(true);
// //   const [leaveTypesError, setLeaveTypesError] = useState("");
// //   const [showLeaveModal, setShowLeaveModal] = useState(false);
// //   const [modalError, setModalError] = useState("");
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState("");
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const [leaveTypeId, setLeaveTypeId] = useState("");
// //   const [startDate, setStartDate] = useState("");
// //   const [endDate, setEndDate] = useState("");
// //   const [reason, setReason] = useState("");

// //   const getAccessToken = useCallback(async (): Promise<string> => {
// //     const token = await getAccessTokenSilently();
// //     if (!token) {
// //       throw new Error("Unable to retrieve an access token");
// //     }
// //     return token;
// //   }, [getAccessTokenSilently]);

// //   const loadDashboardData = async (showLoader = false) => {
// //     try {
// //       if (showLoader) {
// //         setLoading(true);
// //         setError("");
// //       }

// //       const [requestsData, balancesData] = await Promise.all([
// //         apiRequest(getAccessToken, "/api/leave-requests/me"),
// //         apiRequest(getAccessToken, "/api/leave-balances/me"),
// //       ]);

// //       const requests: LeaveRequest[] = Array.isArray(requestsData)
// //         ? requestsData
// //         : requestsData.leaveRequests ?? [];

// //       const balances: LeaveBalance[] = Array.isArray(balancesData)
// //         ? balancesData
// //         : balancesData.balances ?? [];

// //       setLeaveRequests(requests);
// //       setLeaveBalances(balances);
// //     } catch (err) {
// //       console.error("Error fetching dashboard data:", err);
// //       if (showLoader) {
// //         setError(
// //           err instanceof Error ? err.message : "Failed to load dashboard data"
// //         );
// //       }
// //       throw err;
// //     } finally {
// //       if (showLoader) {
// //         setLoading(false);
// //       }
// //     }
// //   };

// //   useEffect(() => {
// //     loadDashboardData(true).catch(() => {});
// //   }, [getAccessTokenSilently]);

// //   useEffect(() => {
// //     let cancelled = false;

// //     const loadLeaveTypes = async () => {
// //       setIsLoadingLeaveTypes(true);
// //       setLeaveTypesError("");

// //       try {
// //         const response = await apiRequest(getAccessToken, "/api/leave-types");
// //         if (!Array.isArray(response.leaveTypes)) {
// //           throw new Error("The leave types response is invalid.");
// //         }
// //         if (!cancelled) {
// //           setLeaveTypes(response.leaveTypes);
// //         }
// //       } catch (err) {
// //         console.error("Error fetching leave types:", err);
// //         if (!cancelled) {
// //           setLeaveTypes([]);
// //           setLeaveTypesError(
// //             err instanceof Error ? err.message : "Failed to load leave types."
// //           );
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setIsLoadingLeaveTypes(false);
// //         }
// //       }
// //     };

// //     loadLeaveTypes();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [getAccessToken]);

// //   // Calculate total remaining leave days
// //   const totalLeaveBalance = leaveBalances.reduce(
// //     (total, balance) =>
// //       total +
// //       Number(balance.days_remaining ?? balance.days_total - balance.days_used),
// //     0,
// //   );

// //   const handleCreateLeaveRequest = async (e: FormEvent<HTMLFormElement>) => {
// //     e.preventDefault();
// //     setModalError("");

// //     if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
// //       setModalError("Please complete all fields.");
// //       return;
// //     }

// //     if (endDate < startDate) {
// //       setModalError("End date cannot be earlier than start date.");
// //       return;
// //     }

// //     try {
// //       setIsSubmitting(true);

// //       await apiRequest(
// //         getAccessToken,
// //         "/api/leave-requests/me",
// //         {
// //           method: "POST",
// //           body: JSON.stringify({
// //             leave_id: Number(leaveTypeId),
// //             start_date: startDate,
// //             end_date: endDate,
// //             reason: reason.trim(),
// //           }),
// //         }
// //       );

// //       await loadDashboardData(false);

// //       setLeaveTypeId("");
// //       setStartDate("");
// //       setEndDate("");
// //       setReason("");
// //       setShowLeaveModal(false);
// //       setModalError("");
// //     } catch (err) {
// //       console.error("Error creating leave request:", err);
// //       setModalError(
// //         err instanceof Error
// //           ? err.message
// //           : "Failed to submit leave request. Please try again."
// //       );
// //     } finally {
// //       setIsSubmitting(false);
// //     }
// //   };

// //   const currentYear = new Date().getFullYear();

// //   const currentYearRequests = leaveRequests.filter((request) => {
// //     return new Date(request.start_date).getFullYear() === currentYear;
// //   });

// //   const pendingRequests = currentYearRequests.filter(
// //     (request) => request.status === "PENDING",
// //   ).length;

// //   const approvedLeaveDays = currentYearRequests
// //     .filter((request) => request.status === "APPROVED")
// //     .reduce((total, request) => total + Number(request.total_days), 0);

// //   const rejectedRequests = currentYearRequests.filter(
// //     (request) => request.status === "REJECTED",
// //   ).length;

// //   const getStatusStyle = (status: string) => {
// //     switch (status) {
// //       case "PENDING":
// //         return "bg-yellow-100 text-yellow-700";
// //       case "APPROVED":
// //         return "bg-green-100 text-green-700";
// //       case "REJECTED":
// //         return "bg-red-100 text-red-700";
// //       case "CANCELLED":
// //         return "bg-gray-100 text-gray-700";
// //       default:
// //         return "bg-gray-100 text-gray-700";
// //     }
// //   };


// //   const getTodayDate = () => {
// //     const today = new Date();
// //     const year = today.getFullYear();
// //     const month = String(today.getMonth() + 1).padStart(2, "0");
// //     const day = String(today.getDate()).padStart(2, "0");
// //     return `${year}-${month}-${day}`;
// //   };

// //   const formatDate = (dateString: string) => {
// //     if (!dateString) return "-";

// //     // Avoid timezone shifts for MySQL DATE values
// //     const [year, month, day] = dateString.slice(0, 10).split("-");

// //     return new Date(
// //       Number(year),
// //       Number(month) - 1,
// //       Number(day),
// //     ).toLocaleDateString("en-GB", {
// //       day: "2-digit",
// //       month: "short",
// //       year: "numeric",
// //     });
// //   };

// //   if (loading) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //         <p className="text-gray-500">Loading your dashboard...</p>
// //       </div>
// //     );
// //   }

// //   if (error) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //         <p className="text-red-600">{error}</p>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-gray-50 p-6 md:p-10">
// //       <div className="max-w-6xl mx-auto flex flex-col gap-8">
// //         {/* Header */}
// //         <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
// //           <div>
// //             <h2 className="text-2xl font-bold text-gray-800">LeaveManager</h2>

// //             <h1 className="text-3xl font-bold text-gray-900 mt-4">
// //               Welcome Back, Employee!
// //             </h1>

// //             <p className="text-gray-500 mt-2">
// //               Here's an overview of your leave activity.
// //             </p>
// //           </div>

// //           <button
// //             onClick={() =>
// //               logout({
// //                 logoutParams: {
// //                   returnTo: window.location.origin,
// //                 },
// //               })
// //             }
// //             className="self-start sm:self-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
// //           >
// //             Logout
// //           </button>
// //         </header>

// //         {/* Summary Cards */}
// //         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
// //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// //             <p className="text-sm text-gray-500">Total Leave Balance</p>
// //             <p className="text-3xl font-bold text-gray-800 mt-3">
// //               {totalLeaveBalance}
// //             </p>
// //             <p className="text-sm text-gray-400 mt-1">Days Remaining</p>
// //           </div>

// //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// //             <p className="text-sm text-gray-500">Pending Requests</p>
// //             <p className="text-3xl font-bold text-yellow-600 mt-3">
// //               {pendingRequests}
// //             </p>
// //             <p className="text-sm text-gray-400 mt-1">Awaiting Approval</p>
// //           </div>

// //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// //             <p className="text-sm text-gray-500">Approved Leave Days</p>
// //             <p className="text-3xl font-bold text-green-600 mt-3">
// //               {approvedLeaveDays}
// //             </p>
// //             <p className="text-sm text-gray-400 mt-1">This Year</p>
// //           </div>

// //           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
// //             <p className="text-sm text-gray-500">Rejected Requests</p>
// //             <p className="text-3xl font-bold text-red-600 mt-3">
// //               {rejectedRequests}
// //             </p>
// //             <p className="text-sm text-gray-400 mt-1">This Year</p>
// //           </div>
// //         </div>

// //         {/* Apply for Leave Button */}
// //         <div className="flex justify-end">
// //           <button
// //             type="button"
// //             onClick={() => {
// //               setModalError("");
// //               setShowLeaveModal(true);
// //             }}
// //             className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition"
// //           >
// //             + Apply for Leave
// //           </button>
// //         </div>

// //         {/* Create Leave Request Modal */}
// //         {showLeaveModal && (
// //           <div
// //             className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
// //             onClick={(event) => {
// //               if (event.target === event.currentTarget) {
// //                 setShowLeaveModal(false);
// //               }
// //             }}
// //           >
// //             <div
// //               role="dialog"
// //               aria-modal="true"
// //               aria-labelledby="create-leave-title"
// //               className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
// //             >
// //               <div className="mb-6 flex items-center justify-between">
// //                 <h2
// //                   id="create-leave-title"
// //                   className="text-xl font-semibold text-gray-900"
// //                 >
// //                   Create Leave Request
// //                 </h2>
// //                 <button
// //                   type="button"
// //                   onClick={() => setShowLeaveModal(false)}
// //                   aria-label="Close modal"
// //                   className="rounded-lg px-2 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-gray-900"
// //                 >
// //                   &times;
// //                 </button>
// //               </div>

// //               <form onSubmit={handleCreateLeaveRequest} className="space-y-4">
// //                 <div>
// //                   <label
// //                     htmlFor="leave-type"
// //                     className="mb-1 block text-sm font-medium text-gray-700"
// //                   >
// //                     Leave Type
// //                   </label>
// //                   <select
// //                     id="leave-type"
// //                     value={leaveTypeId}
// //                     onChange={(event) => setLeaveTypeId(event.target.value)}
// //                     required
// //                     className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
// //                   >
// //                     <option value="">
// //                       {isLoadingLeaveTypes
// //                         ? "Loading leave types..."
// //                         : "Select leave type"}
// //                     </option>
// //                     {leaveTypes.map((type) => (
// //                       <option key={type.id} value={type.id}>
// //                         {type.leave_name}
// //                       </option>
// //                     ))}
// //                   </select>
// //                   {leaveTypesError && (
// //                     <p role="alert" className="mt-1 text-xs text-red-600">
// //                       {leaveTypesError}
// //                     </p>
// //                   )}
// //                   {!isLoadingLeaveTypes && !leaveTypesError && leaveTypes.length === 0 && (
// //                     <p className="mt-1 text-xs text-amber-600">
// //                       No leave types are currently available.
// //                     </p>
// //                   )}
// //                 </div>

// //                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
// //                   <div>
// //                     <label
// //                       htmlFor="leave-start-date"
// //                       className="mb-1 block text-sm font-medium text-gray-700"
// //                     >
// //                       Start Date
// //                     </label>
// //                     <input
// //                       id="leave-start-date"
// //                       type="date"
// //                       value={startDate}
// //                       min={getTodayDate()}
// //                       onChange={(event) => {
// //                         setStartDate(event.target.value);
// //                         if (endDate && event.target.value > endDate) {
// //                           setEndDate("");
// //                         }
// //                       }}
// //                       required
// //                       className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
// //                     />
// //                   </div>

// //                   <div>
// //                     <label
// //                       htmlFor="leave-end-date"
// //                       className="mb-1 block text-sm font-medium text-gray-700"
// //                     >
// //                       End Date
// //                     </label>
// //                     <input
// //                       id="leave-end-date"
// //                       type="date"
// //                       value={endDate}
// //                       min={startDate || getTodayDate()}
// //                       onChange={(event) => setEndDate(event.target.value)}
// //                       required
// //                       className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
// //                     />
// //                   </div>
// //                 </div>

// //                 <div>
// //                   <label
// //                     htmlFor="leave-reason"
// //                     className="mb-1 block text-sm font-medium text-gray-700"
// //                   >
// //                     Reason for Leave
// //                   </label>
// //                   <textarea
// //                     id="leave-reason"
// //                     value={reason}
// //                     onChange={(event) => setReason(event.target.value)}
// //                     rows={4}
// //                     required
// //                     maxLength={1000}
// //                     placeholder="Briefly explain why you need leave"
// //                     className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
// //                   />
// //                 </div>

// //                 {modalError && (
// //                   <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
// //                     {modalError}
// //                   </p>
// //                 )}

// //                 <div className="flex justify-end gap-3 pt-2">
// //                   <button
// //                     type="button"
// //                     onClick={() => setShowLeaveModal(false)}
// //                     disabled={isSubmitting}
// //                     className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
// //                   >
// //                     Cancel
// //                   </button>
// //                   <button
// //                     type="submit"
// //                     disabled={
// //                       isSubmitting ||
// //                       isLoadingLeaveTypes ||
// //                       Boolean(leaveTypesError) ||
// //                       leaveTypes.length === 0
// //                     }
// //                     className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
// //                   >
// //                     {isSubmitting ? "Submitting..." : "Submit Request"}
// //                   </button>
// //                 </div>
// //               </form>
// //             </div>
// //           </div>
// //         )}

// //         {/* Recent Leave Requests */}
// //         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
// //           <div className="flex justify-between items-center mb-6">
// //             <h2 className="text-xl font-semibold text-gray-800">
// //               Recent Leave Requests
// //             </h2>

// //             <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
// //               View All
// //             </button>
// //           </div>

// //           <div className="overflow-x-auto">
// //             <table className="w-full text-left">
// //               <thead>
// //                 <tr className="border-b border-gray-200 text-sm text-gray-500">
// //                   <th className="py-3 px-4">Leave Type</th>
// //                   <th className="py-3 px-4">Start Date</th>
// //                   <th className="py-3 px-4">End Date</th>
// //                   <th className="py-3 px-4">Days</th>
// //                   <th className="py-3 px-4">Status</th>
// //                 </tr>
// //               </thead>

// //               <tbody>
// //                 {leaveRequests.map((request) => (
// //                   <tr
// //                     key={request.id}
// //                     className="border-b border-gray-100 hover:bg-gray-50"
// //                   >
// //                     <td className="py-4 px-4 font-medium text-gray-800">
// //                       {request.leaveType?.leave_name || "Leave"}
// //                     </td>

// //                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// //                       {formatDate(request.start_date)}
// //                     </td>

// //                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
// //                       {formatDate(request.end_date)}
// //                     </td>

// //                     <td className="py-4 px-4 text-gray-600">
// //                       {request.total_days}
// //                     </td>

// //                     <td className="py-4 px-4">
// //                       <span
// //                         className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}
// //                       >
// //                         {request.status}
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //               </tbody>
// //             </table>

// //             {leaveRequests.length === 0 && (
// //               <p className="text-center text-gray-500 py-8">
// //                 You haven't submitted any leave requests yet.
// //               </p>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }


// import {
//   useCallback,
//   useEffect,
//   useState,
//   type FormEvent,
//   type ReactNode,
// } from "react";
// import { useAuth0 } from "@auth0/auth0-react";
// import { apiRequest } from "../services/api";

// type LeaveType = {
//   id: number;
//   leave_name: string;
//   name?: string;
//   description?: string | null;
//   default_days?: number;
//   is_paid?: boolean;
// };

// type LeaveBalance = {
//   leave_id?: number;
//   year?: number;
//   days_remaining?: number;
//   days_pending?: number;
//   days_available?: number;
//   days_total: number;
//   days_used: number;
//   leavetype?: LeaveType;
//   leaveType?: LeaveType;
//   leave_type?: LeaveType;
// };

// type LeaveRequest = {
//   id: number;
//   leaveType?: LeaveType;
//   start_date: string;
//   end_date: string;
//   total_days: number;
//   status: string;
// };

// /* ---------- Small shared pieces ---------- */

// const STATUS_STYLES: Record<string, { label: string; pill: string; dot: string }> = {
//   PENDING: {
//     label: "Pending",
//     pill: "bg-amber-50 text-amber-800 ring-amber-600/20",
//     dot: "bg-amber-500",
//   },
//   APPROVED: {
//     label: "Approved",
//     pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
//     dot: "bg-emerald-500",
//   },
//   REJECTED: {
//     label: "Rejected",
//     pill: "bg-rose-50 text-rose-800 ring-rose-600/20",
//     dot: "bg-rose-500",
//   },
//   CANCELLED: {
//     label: "Cancelled",
//     pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
//     dot: "bg-stone-400",
//   },
// };

// function StatusBadge({ status }: { status: string }) {
//   const style = STATUS_STYLES[status?.toUpperCase()] ?? {
//     label: status || "Unknown",
//     pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
//     dot: "bg-stone-400",
//   };

//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}
//     >
//       <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
//       {style.label}
//     </span>
//   );
// }

// function LogoMark() {
//   return (
//     <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
//       <svg
//         viewBox="0 0 24 24"
//         className="h-5 w-5"
//         fill="none"
//         stroke="currentColor"
//         strokeWidth="1.8"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//         aria-hidden="true"
//       >
//         <rect x="3.5" y="5" width="17" height="15" rx="3" />
//         <path d="M8 3v4M16 3v4M3.5 10h17" />
//         <path d="m9.5 15 2 2 3.5-3.5" />
//       </svg>
//     </span>
//   );
// }

// function StatCard({
//   label,
//   value,
//   hint,
//   dot,
// }: {
//   label: string;
//   value: ReactNode;
//   hint: string;
//   dot: string;
// }) {
//   return (
//     <div className="rounded-2xl border border-stone-200 bg-white p-5">
//       <div className="flex items-center gap-2 text-sm text-stone-500">
//         <span className={`h-2 w-2 rounded-full ${dot}`} />
//         {label}
//       </div>
//       <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
//         {value}
//       </p>
//       <p className="mt-1 text-sm text-stone-400">{hint}</p>
//     </div>
//   );
// }

// const inputClass =
//   "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

// /* ---------- Page ---------- */

// export default function UserDashboard() {
//   const { logout, getAccessTokenSilently } = useAuth0();

//   type EmployeeProfile = {
//     emp_id: string;
//     name: string;
//     email: string;
//     department?: string | null;
//     role: string;
//     joiningDate?: string | null;
//   };
//   type EmployeeView = "Dashboard" | "Leave Balances" | "My Profile";

//   const [activeView, setActiveView] = useState<EmployeeView>("Dashboard");
//   const [profile, setProfile] = useState<EmployeeProfile | null>(null);
//   const [profileLoading, setProfileLoading] = useState(false);
//   const [profileError, setProfileError] = useState("");
//   const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
//   const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
//   const [applicationBalances, setApplicationBalances] = useState<LeaveBalance[]>([]);
//   const [isLoadingApplicationBalances, setIsLoadingApplicationBalances] = useState(false);
//   const [applicationBalancesError, setApplicationBalancesError] = useState("");
//   const [isLoadingRequests, setIsLoadingRequests] = useState(true);
//   const [isLoadingBalances, setIsLoadingBalances] = useState(true);
//   const [requestsError, setRequestsError] = useState("");
//   const [balancesError, setBalancesError] = useState("");
//   const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
//   const [isLoadingLeaveTypes, setIsLoadingLeaveTypes] = useState(true);
//   const [leaveTypesError, setLeaveTypesError] = useState("");
//   const [showLeaveModal, setShowLeaveModal] = useState(false);
//   const [modalError, setModalError] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [leaveTypeId, setLeaveTypeId] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [reason, setReason] = useState("");

//   const getAccessToken = useCallback(async (): Promise<string> => {
//     const token = await getAccessTokenSilently();
//     if (!token) {
//       throw new Error("Unable to retrieve an access token");
//     }
//     return token;
//   }, [getAccessTokenSilently]);

//   const loadDashboardData = useCallback(async (showLoader = false) => {
//     if (showLoader) {
//       setIsLoadingRequests(true);
//       setIsLoadingBalances(true);
//       setRequestsError("");
//       setBalancesError("");
//     }

//     const requestsTask = apiRequest(getAccessToken, "/api/leave-requests/me")
//       .then((response) => {
//         const requests = response.data?.leaveRequests;
//         if (!Array.isArray(requests)) throw new Error("Invalid leave requests response.");
//         setLeaveRequests(requests);
//         setRequestsError("");
//       })
//       .catch((err: unknown) => {
//         console.error("Error fetching leave requests:", err);
//         setRequestsError(err instanceof Error ? err.message : "Failed to load leave requests.");
//       })
//       .finally(() => {
//         if (showLoader) setIsLoadingRequests(false);
//       });

//     const balancesTask = apiRequest(getAccessToken, "/api/leave-balances/me")
//       .then((response) => {
//         const balances = response.data?.balances;
//         if (!Array.isArray(balances)) throw new Error("Invalid leave balances response.");
//         setLeaveBalances(balances);
//         setBalancesError("");
//       })
//       .catch((err: unknown) => {
//         console.error("Error fetching leave balances:", err);
//         setBalancesError(err instanceof Error ? err.message : "Failed to load leave balances.");
//       })
//       .finally(() => {
//         if (showLoader) setIsLoadingBalances(false);
//       });

//     await Promise.all([requestsTask, balancesTask]);
//   }, [getAccessToken]);

//   useEffect(() => {
//     void loadDashboardData(true);
//   }, [loadDashboardData]);

//   useEffect(() => {
//     if (activeView !== "My Profile") return;
//     let cancelled = false;
//     const loadProfile = async () => {
//       try {
//         setProfileLoading(true);
//         setProfileError("");
//         const response = await apiRequest(getAccessToken, "/api/users/me");
//         if (!cancelled) setProfile(response.data?.employee ?? null);
//       } catch (err) {
//         if (!cancelled) setProfileError(err instanceof Error ? err.message : "Failed to load your profile.");
//       } finally {
//         if (!cancelled) setProfileLoading(false);
//       }
//     };
//     loadProfile();
//     return () => { cancelled = true; };
//   }, [activeView, getAccessToken]);

//   useEffect(() => {
//     let cancelled = false;


// const loadLeaveTypes = async () => {
//   setIsLoadingLeaveTypes(true);
//   setLeaveTypesError("");

//   try {
//     const response = await apiRequest(getAccessToken, "/api/leave-types");

//     console.log("Leave types API response:", response);

//     const leaveTypes = response.data?.leaveTypes;

//     if (!Array.isArray(leaveTypes)) {
//       throw new Error("The leave types response is invalid.");
//     }

//     if (!cancelled) {
//       setLeaveTypes(leaveTypes);
//     }
//   } catch (err) {
//     console.error("Error fetching leave types:", err);

//     if (!cancelled) {
//       setLeaveTypes([]);
//       setLeaveTypesError(
//         err instanceof Error ? err.message : "Failed to load leave types."
//       );
//     }
//   } finally {
//     if (!cancelled) {
//       setIsLoadingLeaveTypes(false);
//     }
//   }
// };


//     loadLeaveTypes();

//     return () => {
//       cancelled = true;
//     };
//   }, [getAccessToken]);

//   const applicationYear = startDate
//     ? Number(startDate.slice(0, 4))
//     : new Date().getFullYear();

//   useEffect(() => {
//     if (!showLeaveModal) return;
//     let cancelled = false;

//     const loadApplicationBalances = async () => {
//       try {
//         setIsLoadingApplicationBalances(true);
//         setApplicationBalancesError("");
//         const response = await apiRequest(
//           getAccessToken,
//           `/api/leave-balances/me?year=${applicationYear}`
//         );
//         const balances = response.data?.balances;
//         if (!Array.isArray(balances)) throw new Error("Invalid leave balances response.");
//         if (!cancelled) setApplicationBalances(balances);
//       } catch (err) {
//         if (!cancelled) {
//           setApplicationBalancesError(
//             err instanceof Error ? err.message : "Failed to load balances for this year."
//           );
//         }
//       } finally {
//         if (!cancelled) setIsLoadingApplicationBalances(false);
//       }
//     };

//     void loadApplicationBalances();
//     return () => {
//       cancelled = true;
//     };
//   }, [showLeaveModal, applicationYear, getAccessToken]);

//   // Close the modal with the Escape key
//   useEffect(() => {
//     if (!showLeaveModal) return;

//     const onKeyDown = (event: KeyboardEvent) => {
//       if (event.key === "Escape" && !isSubmitting) {
//         setShowLeaveModal(false);
//       }
//     };

//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [showLeaveModal, isSubmitting]);

//   // Calculate total remaining leave days
//   const totalLeaveBalance = leaveBalances.reduce(
//     (total, balance) =>
//       total +
//       Number(balance.days_remaining ?? balance.days_total - balance.days_used),
//     0,
//   );

//   const calculateWorkingDays = (start: string, end: string) => {
//     if (!start || !end || end < start) return 0;
//     const startDate = new Date(`${start}T00:00:00.000Z`);
//     const endDate = new Date(`${end}T00:00:00.000Z`);
//     let days = 0;
//     for (const date = new Date(startDate); date <= endDate; date.setUTCDate(date.getUTCDate() + 1)) {
//       if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) days++;
//     }
//     return days;
//   };

//   const selectedBalance = applicationBalances.find((balance) =>
//     String(balance.leave_id ?? balance.leavetype?.id ?? balance.leaveType?.id ?? balance.leave_type?.id) === leaveTypeId
//   );
//   const selectedRemaining = selectedBalance
//     ? Number(
//         selectedBalance.days_available ??
//           (selectedBalance.days_remaining ??
//             selectedBalance.days_total - selectedBalance.days_used) -
//             (selectedBalance.days_pending ?? 0)
//       )
//     : null;
//   const requestedDays = calculateWorkingDays(startDate, endDate);
//   const selectedTypeName = leaveTypes.find((type) => String(type.id) === leaveTypeId)?.leave_name;
//   const balanceError = selectedRemaining !== null && requestedDays > selectedRemaining
//     ? `You have only ${selectedRemaining} ${selectedTypeName ?? "leave"} days remaining. You cannot apply for ${requestedDays} days.`
//     : "";
//   const missingSelectedBalance =
//     Boolean(leaveTypeId) &&
//     !isLoadingApplicationBalances &&
//     !applicationBalancesError &&
//     !selectedBalance;

//   const handleCreateLeaveRequest = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setModalError("");

//     if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
//       setModalError("Please complete all fields.");
//       return;
//     }

//     if (endDate < startDate) {
//       setModalError("End date cannot be earlier than start date.");
//       return;
//     }
//     if (balanceError) {
//       setModalError(balanceError);
//       return;
//     }
//     if (missingSelectedBalance) {
//       setModalError("No leave balance is available for this leave type and year.");
//       return;
//     }

//     try {
//       setIsSubmitting(true);

//       await apiRequest(getAccessToken, "/api/leave-requests/me", {
//         method: "POST",
//         body: JSON.stringify({
//           leave_id: Number(leaveTypeId),
//           start_date: startDate,
//           end_date: endDate,
//           reason: reason.trim(),
//         }),
//       });

//       await loadDashboardData(false);

//       setLeaveTypeId("");
//       setStartDate("");
//       setEndDate("");
//       setReason("");
//       setShowLeaveModal(false);
//       setModalError("");
//     } catch (err) {
//       console.error("Error creating leave request:", err);
//       setModalError(
//         err instanceof Error
//           ? err.message
//           : "Failed to submit leave request. Please try again."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const currentYear = new Date().getFullYear();

//   const currentYearRequests = leaveRequests.filter((request) => {
//     return new Date(request.start_date).getFullYear() === currentYear;
//   });

//   const pendingRequests = currentYearRequests.filter(
//     (request) => request.status === "PENDING",
//   ).length;

//   const approvedLeaveDays = currentYearRequests
//     .filter((request) => request.status === "APPROVED")
//     .reduce((total, request) => total + Number(request.total_days), 0);

//   const rejectedRequests = currentYearRequests.filter(
//     (request) => request.status === "REJECTED",
//   ).length;

//   const getTodayDate = () => {
//     const today = new Date();
//     const year = today.getFullYear();
//     const month = String(today.getMonth() + 1).padStart(2, "0");
//     const day = String(today.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   const formatDate = (dateString: string) => {
//     if (!dateString) return "-";

//     // Avoid timezone shifts for MySQL DATE values
//     const [year, month, day] = dateString.slice(0, 10).split("-");

//     return new Date(
//       Number(year),
//       Number(month) - 1,
//       Number(day),
//     ).toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const openModal = () => {
//     setModalError("");
//     setShowLeaveModal(true);
//   };

//   /* ---------- Main view ---------- */

//   return (
//     <div className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 md:py-10">
//       <div className="mx-auto flex max-w-6xl flex-col gap-8">
//         {/* Top bar */}
//         <header className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <LogoMark />
//             <span className="text-lg font-semibold tracking-tight text-stone-900">
//               LeaveManager
//             </span>
//           </div>

//           <button
//             type="button"
//             onClick={() =>
//               logout({ logoutParams: { returnTo: window.location.origin } })
//             }
//             className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
//           >
//             <svg
//               viewBox="0 0 20 20"
//               className="h-4 w-4"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="1.8"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               aria-hidden="true"
//             >
//               <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12.5 13.5 16 10l-3.5-3.5M16 10H8" />
//             </svg>
//             Log out
//           </button>
//         </header>

//         <nav className="flex flex-wrap gap-2 border-b border-stone-200 pb-4" aria-label="Employee navigation">
//           {(["Dashboard", "Leave Balances", "My Profile"] as EmployeeView[]).map((view) => (
//             <button
//               key={view}
//               type="button"
//               onClick={() => setActiveView(view)}
//               className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
//                 activeView === view ? "bg-indigo-600 text-white" : "text-stone-600 hover:bg-stone-100"
//               }`}
//             >
//               {view}
//             </button>
//           ))}
//         </nav>

//         {activeView === "My Profile" ? (
//           <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
//             <h1 className="text-xl font-semibold text-stone-900">My profile</h1>
//             {profileLoading ? (
//               <p className="mt-8 text-sm text-stone-500">Loading your profile…</p>
//             ) : profileError ? (
//               <div className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{profileError}</div>
//             ) : profile ? (
//               <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 {[
//                   ["Employee ID", profile.emp_id],
//                   ["Full name", profile.name],
//                   ["Email", profile.email],
//                   ["Department", profile.department || "—"],
//                   ["Role", profile.role],
//                   ["Joining date", formatDate(profile.joiningDate || "")],
//                 ].map(([label, value]) => (
//                   <div key={label} className="rounded-xl border border-stone-100 bg-stone-50 p-4">
//                     <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</dt>
//                     <dd className="mt-2 font-medium text-stone-900">{value}</dd>
//                   </div>
//                 ))}
//               </dl>
//             ) : null}
//           </section>
//         ) : activeView === "Leave Balances" ? (
//           <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
//             <h1 className="text-xl font-semibold text-stone-900">Leave balances</h1>
//             <p className="mt-1 text-sm text-stone-500">Your allocation for {currentYear}</p>
//             {isLoadingBalances ? (
//               <p className="py-14 text-center text-sm text-stone-500">Loading your leave balances…</p>
//             ) : balancesError ? (
//               <div role="alert" className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
//                 <p>{balancesError}</p>
//                 <button type="button" onClick={() => void loadDashboardData(true)} className="mt-3 font-semibold text-rose-800 underline">Try again</button>
//               </div>
//             ) : leaveBalances.length === 0 ? (
//               <p className="py-14 text-center text-sm text-stone-500">No leave balances exist for your account.</p>
//             ) : (
//               <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
//                 {leaveBalances.map((balance, index) => {
//                   const type = balance.leavetype ?? balance.leaveType ?? balance.leave_type;
//                   const total = Number(balance.days_total);
//                   const used = Number(balance.days_used);
//                   const remaining = Number(balance.days_remaining ?? total - used);
//                   const percentage = total > 0 ? Math.min(100, (used / total) * 100) : 0;
//                   return (
//                     <article key={`${type?.id ?? type?.leave_name ?? "leave"}-${index}`} className="rounded-xl border border-stone-200 p-5">
//                       <h2 className="font-semibold text-stone-900">{type?.leave_name ?? "Leave"}</h2>
//                       <div className="mt-4 grid grid-cols-3 gap-3 text-sm"><div><p className="text-stone-400">Total</p><p className="mt-1 font-semibold">{total}</p></div><div><p className="text-stone-400">Used</p><p className="mt-1 font-semibold">{used}</p></div><div><p className="text-stone-400">Remaining</p><p className="mt-1 font-semibold text-indigo-600">{remaining}</p></div></div>
//                       <div className="mt-4 h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${percentage}%` }} /></div>
//                       <p className="mt-2 text-xs text-stone-400">Year: {balance.year ?? currentYear}</p>
//                     </article>
//                   );
//                 })}
//               </div>
//             )}
//           </section>
//         ) : (
//         <>
//         <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
//           <div>
//             <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
//               {/* Welcome back{firstName ? `, ${firstName}` : ""} */}
//               Welcome back Employee!
//             </h1>
//             <p className="mt-1.5 text-stone-500">
//               Here’s a look at your leave for {currentYear}.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={openModal}
//             className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
//           >
//             <svg
//               viewBox="0 0 20 20"
//               className="h-4 w-4"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               aria-hidden="true"
//             >
//               <path d="M10 4v12M4 10h12" />
//             </svg>
//             Apply for leave
//           </button>
//         </section>

//         {/* Summary */}
//         <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           <div className="rounded-2xl bg-indigo-600 p-5 text-white">
//             <p className="text-sm text-indigo-100">Leave balance</p>
//             <p className="mt-3 text-4xl font-semibold tracking-tight">
//               {totalLeaveBalance}
//             </p>
//             <p className="mt-1 text-sm text-indigo-200">
//               days left across all types
//             </p>
//           </div>

//           <StatCard
//             label="Pending"
//             value={pendingRequests}
//             hint="waiting for a decision"
//             dot="bg-amber-500"
//           />
//           <StatCard
//             label="Approved"
//             value={approvedLeaveDays}
//             hint="days approved this year"
//             dot="bg-emerald-500"
//           />
//           <StatCard
//             label="Rejected"
//             value={rejectedRequests}
//             hint="requests this year"
//             dot="bg-rose-500"
//           />
//         </section>

//         {/* Requests + balances */}
//         <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
//           {/* Requests */}
//           <div className="rounded-2xl border border-stone-200 bg-white lg:col-span-2">
//             <div className="border-b border-stone-100 px-6 py-5">
//               <h2 className="text-lg font-semibold text-stone-900">
//                 Your leave requests
//               </h2>
//               <p className="mt-0.5 text-sm text-stone-500">
//                 Your most recent requests and where they stand.
//               </p>
//             </div>

//             {isLoadingRequests ? (
//               <p className="px-6 py-14 text-center text-sm text-stone-500">Loading leave requests…</p>
//             ) : requestsError ? (
//               <div role="alert" className="px-6 py-14 text-center text-sm text-rose-600">
//                 <p>{requestsError}</p>
//                 <button type="button" onClick={() => void loadDashboardData(true)} className="mt-3 font-semibold underline">Try again</button>
//               </div>
//             ) : leaveRequests.length === 0 ? (
//               <div className="flex flex-col items-center px-6 py-14 text-center">
//                 <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
//                   <svg
//                     viewBox="0 0 24 24"
//                     className="h-6 w-6"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="1.6"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     aria-hidden="true"
//                   >
//                     <rect x="3.5" y="5" width="17" height="15" rx="3" />
//                     <path d="M8 3v4M16 3v4M3.5 10h17" />
//                   </svg>
//                 </span>
//                 <p className="mt-4 font-medium text-stone-900">
//                   No leave requests yet
//                 </p>
//                 <p className="mt-1 text-sm text-stone-500">
//                   When you apply for leave, it will show up here.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={openModal}
//                   className="mt-5 rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
//                 >
//                   Apply for leave
//                 </button>
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left text-sm">
//                   <thead>
//                     <tr className="border-b border-stone-100 text-stone-500">
//                       <th className="px-6 py-3 font-medium">Leave type</th>
//                       <th className="px-4 py-3 font-medium">From</th>
//                       <th className="px-4 py-3 font-medium">To</th>
//                       <th className="px-4 py-3 font-medium">Days</th>
//                       <th className="px-6 py-3 font-medium">Status</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {leaveRequests.map((request) => (
//                       <tr
//                         key={request.id}
//                         className="border-b border-stone-100 last:border-0 hover:bg-stone-50"
//                       >
//                         <td className="px-6 py-4 font-medium text-stone-900">
//                           {request.leaveType?.leave_name || "Leave"}
//                         </td>
//                         <td className="whitespace-nowrap px-4 py-4 text-stone-600">
//                           {formatDate(request.start_date)}
//                         </td>
//                         <td className="whitespace-nowrap px-4 py-4 text-stone-600">
//                           {formatDate(request.end_date)}
//                         </td>
//                         <td className="px-4 py-4 text-stone-600">
//                           {request.total_days}
//                         </td>
//                         <td className="px-6 py-4">
//                           <StatusBadge status={request.status} />
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>

//           {/* Balance by type */}
//           <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6">
//             <h2 className="text-lg font-semibold text-stone-900">
//               Balance by leave type
//             </h2>
//             <p className="mt-0.5 text-sm text-stone-500">
//               Days used out of your yearly allowance.
//             </p>

//             {isLoadingBalances ? (
//               <p className="mt-6 text-sm text-stone-500">Loading your balances…</p>
//             ) : balancesError ? (
//               <div role="alert" className="mt-6 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
//                 <p>{balancesError}</p>
//                 <button type="button" onClick={() => void loadDashboardData(true)} className="mt-2 font-semibold underline">Retry</button>
//               </div>
//             ) : leaveBalances.length === 0 ? (
//               <p className="mt-6 text-sm text-stone-500">
//                 No leave balances to show yet.
//               </p>
//             ) : (
//               <ul className="mt-6 space-y-5">
//                 {leaveBalances.map((balance, index) => {
//                   const type =
//                     balance.leavetype ?? balance.leaveType ?? balance.leave_type;
//                   const total = Number(balance.days_total);
//                   const used = Number(balance.days_used);
//                   const remaining = Number(
//                     balance.days_remaining ?? total - used
//                   );
//                   const percentUsed =
//                     total > 0 ? Math.min(100, (used / total) * 100) : 0;

//                   return (
//                     <li key={`${type?.leave_name ?? "leave"}-${index}`}>
//                       <div className="flex items-baseline justify-between text-sm">
//                         <span className="font-medium text-stone-800">
//                           {type?.leave_name ?? "Leave"}
//                         </span>
//                         <span className="text-stone-500">
//                           {remaining} left
//                         </span>
//                       </div>
//                       <div
//                         className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"
//                         role="progressbar"
//                         aria-valuemin={0}
//                         aria-valuemax={total}
//                         aria-valuenow={used}
//                         aria-label={`${type?.leave_name ?? "Leave"} used`}
//                       >
//                         <div
//                           className="h-full rounded-full bg-indigo-500"
//                           style={{ width: `${percentUsed}%` }}
//                         />
//                       </div>
//                       <p className="mt-1.5 text-xs text-stone-400">
//                         {used} of {total} days used
//                       </p>
//                     </li>
//                   );
//                 })}
//               </ul>
//             )}
//           </div>
//         </section>
//         </>
//         )}
//       </div>

//       {/* Apply for leave modal */}
//       {showLeaveModal && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm"
//           onClick={(event) => {
//             if (event.target === event.currentTarget && !isSubmitting) {
//               setShowLeaveModal(false);
//             }
//           }}
//         >
//           <div
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="create-leave-title"
//             className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
//           >
//             <div className="mb-6 flex items-start justify-between gap-4">
//               <div>
//                 <h2
//                   id="create-leave-title"
//                   className="text-xl font-semibold text-stone-900"
//                 >
//                   Apply for leave
//                 </h2>
//                 <p className="mt-1 text-sm text-stone-500">
//                   Pick your dates and tell us a little about why.
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setShowLeaveModal(false)}
//                 aria-label="Close"
//                 className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
//               >
//                 <svg
//                   viewBox="0 0 20 20"
//                   className="h-5 w-5"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.8"
//                   strokeLinecap="round"
//                   aria-hidden="true"
//                 >
//                   <path d="m5 5 10 10M15 5 5 15" />
//                 </svg>
//               </button>
//             </div>

//             <form onSubmit={handleCreateLeaveRequest} className="space-y-5">
//               <div>
//                 <label
//                   htmlFor="leave-type"
//                   className="mb-1.5 block text-sm font-medium text-stone-700"
//                 >
//                   Leave type
//                 </label>
//                 <select
//                   id="leave-type"
//                   value={leaveTypeId}
//                   onChange={(event) => setLeaveTypeId(event.target.value)}
//                   required
//                   className={inputClass}
//                 >
//                   <option value="">
//                     {isLoadingLeaveTypes
//                       ? "Loading leave types…"
//                       : "Select a leave type"}
//                   </option>
//                   {leaveTypes.map((type) => (
//                     <option key={type.id} value={type.id}>
//                       {type.leave_name}
//                     </option>
//                   ))}
//                 </select>
//                 {leaveTypesError && (
//                   <p role="alert" className="mt-1.5 text-xs text-rose-600">
//                     {leaveTypesError}
//                   </p>
//                 )}
//                 {!isLoadingLeaveTypes &&
//                   !leaveTypesError &&
//                   leaveTypes.length === 0 && (
//                     <p className="mt-1.5 text-xs text-amber-600">
//                       No leave types are available right now.
//                     </p>
//                   )}
//               </div>

//               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 <div>
//                   <label
//                     htmlFor="leave-start-date"
//                     className="mb-1.5 block text-sm font-medium text-stone-700"
//                   >
//                     Start date
//                   </label>
//                   <input
//                     id="leave-start-date"
//                     type="date"
//                     value={startDate}
//                     min={getTodayDate()}
//                     onChange={(event) => {
//                       setStartDate(event.target.value);
//                       if (endDate && event.target.value > endDate) {
//                         setEndDate("");
//                       }
//                     }}
//                     required
//                     className={inputClass}
//                   />
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="leave-end-date"
//                     className="mb-1.5 block text-sm font-medium text-stone-700"
//                   >
//                     End date
//                   </label>
//                   <input
//                     id="leave-end-date"
//                     type="date"
//                     value={endDate}
//                     min={startDate || getTodayDate()}
//                     onChange={(event) => setEndDate(event.target.value)}
//                     required
//                     className={inputClass}
//                   />
//                 </div>
//               </div>

//               {isLoadingApplicationBalances && (
//                 <p className="text-sm text-stone-500">Loading available balance for {applicationYear}…</p>
//               )}
//               {applicationBalancesError && (
//                 <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
//                   {applicationBalancesError}
//                 </p>
//               )}
//               {selectedRemaining !== null && (
//                 <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
//                   {selectedRemaining} {selectedTypeName ?? "leave"} days available
//                   {requestedDays > 0 ? ` · ${requestedDays} working days requested` : ""}
//                 </p>
//               )}
//               {balanceError && (
//                 <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
//                   {balanceError}
//                 </p>
//               )}
//               {missingSelectedBalance && (
//                 <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
//                   No leave balance is available for this leave type and year.
//                 </p>
//               )}

//               <div>
//                 <label
//                   htmlFor="leave-reason"
//                   className="mb-1.5 block text-sm font-medium text-stone-700"
//                 >
//                   Reason
//                 </label>
//                 <textarea
//                   id="leave-reason"
//                   value={reason}
//                   onChange={(event) => setReason(event.target.value)}
//                   rows={4}
//                   required
//                   maxLength={1000}
//                   placeholder="Briefly explain why you need leave"
//                   className={`${inputClass} resize-y`}
//                 />
//                 <p className="mt-1 text-right text-xs text-stone-400">
//                   {reason.length}/1000
//                 </p>
//               </div>

//               {modalError && (
//                 <p
//                   role="alert"
//                   className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
//                 >
//                   {modalError}
//                 </p>
//               )}

//               <div className="flex justify-end gap-3 pt-1">
//                 <button
//                   type="button"
//                   onClick={() => setShowLeaveModal(false)}
//                   disabled={isSubmitting}
//                   className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200 disabled:opacity-50"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={
//                     isSubmitting ||
//                     isLoadingLeaveTypes ||
//                     Boolean(leaveTypesError) ||
//                     leaveTypes.length === 0 ||
//                     Boolean(balanceError) ||
//                     isLoadingApplicationBalances ||
//                     Boolean(applicationBalancesError) ||
//                     missingSelectedBalance
//                   }
//                   className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   {isSubmitting ? "Submitting…" : "Submit request"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { apiRequest } from "../services/api";

type LeaveType = {
  id: number;
  leave_name: string;
  name?: string;
  description?: string | null;
  default_days?: number;
  is_paid?: boolean;
};

type LeaveBalance = {
  leave_id?: number;
  year?: number;
  days_remaining?: number;
  days_pending?: number;
  days_available?: number;
  days_total: number;
  days_used: number;
  leavetype?: LeaveType;
  leaveType?: LeaveType;
  leave_type?: LeaveType;
};

type LeaveRequest = {
  id: number;
  leaveType?: LeaveType;
  start_date: string;
  end_date: string;
  total_days: number;
  status: string;
};

/* ---------- Small shared pieces ---------- */

const STATUS_STYLES: Record<string, { label: string; pill: string; dot: string }> = {
  PENDING: {
    label: "Pending",
    pill: "bg-amber-50 text-amber-800 ring-amber-600/20",
    dot: "bg-amber-500",
  },
  APPROVED: {
    label: "Approved",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-500",
  },
  REJECTED: {
    label: "Rejected",
    pill: "bg-rose-50 text-rose-800 ring-rose-600/20",
    dot: "bg-rose-500",
  },
  CANCELLED: {
    label: "Cancelled",
    pill: "bg-slate-100 text-slate-700 ring-slate-500/20",
    dot: "bg-slate-400",
  },
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status?.toUpperCase()] ?? {
    label: status || "Unknown",
    pill: "bg-slate-100 text-slate-700 ring-slate-500/20",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

const ICONS: Record<string, string> = {
  dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  balance: "M12 3a9 9 0 1 0 9 9h-9z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6",
  logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9",
  plus: "M12 5v14M5 12h14",
  calendar:
    "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5zM8 2.5v3M16 2.5v3M4 10h16",
  close: "m6 6 12 12M18 6 6 18",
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

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

const panelClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";

/* ---------- Page ---------- */

export default function UserDashboard() {
  const { logout, getAccessTokenSilently } = useAuth0();

  type EmployeeProfile = {
    emp_id: string;
    name: string;
    email: string;
    department?: string | null;
    role: string;
    joiningDate?: string | null;
  };
  type EmployeeView = "Dashboard" | "Leave Balances" | "My Profile";

  const NAV: { view: EmployeeView; icon: string }[] = [
    { view: "Dashboard", icon: "dashboard" },
    { view: "Leave Balances", icon: "balance" },
    { view: "My Profile", icon: "user" },
  ];

  const [activeView, setActiveView] = useState<EmployeeView>("Dashboard");
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [applicationBalances, setApplicationBalances] = useState<LeaveBalance[]>([]);
  const [isLoadingApplicationBalances, setIsLoadingApplicationBalances] = useState(false);
  const [applicationBalancesError, setApplicationBalancesError] = useState("");
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [isLoadingBalances, setIsLoadingBalances] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [balancesError, setBalancesError] = useState("");
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoadingLeaveTypes, setIsLoadingLeaveTypes] = useState(true);
  const [leaveTypesError, setLeaveTypesError] = useState("");
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const getAccessToken = useCallback(async (): Promise<string> => {
    const token = await getAccessTokenSilently();
    if (!token) {
      throw new Error("Unable to retrieve an access token");
    }
    return token;
  }, [getAccessTokenSilently]);

  const loadDashboardData = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setIsLoadingRequests(true);
      setIsLoadingBalances(true);
      setRequestsError("");
      setBalancesError("");
    }

    const requestsTask = apiRequest(getAccessToken, "/api/leave-requests/me")
      .then((response) => {
        const requests = response.data?.leaveRequests;
        if (!Array.isArray(requests)) throw new Error("Invalid leave requests response.");
        setLeaveRequests(requests);
        setRequestsError("");
      })
      .catch((err: unknown) => {
        console.error("Error fetching leave requests:", err);
        setRequestsError(err instanceof Error ? err.message : "Failed to load leave requests.");
      })
      .finally(() => {
        if (showLoader) setIsLoadingRequests(false);
      });

    const balancesTask = apiRequest(getAccessToken, "/api/leave-balances/me")
      .then((response) => {
        const balances = response.data?.balances;
        if (!Array.isArray(balances)) throw new Error("Invalid leave balances response.");
        setLeaveBalances(balances);
        setBalancesError("");
      })
      .catch((err: unknown) => {
        console.error("Error fetching leave balances:", err);
        setBalancesError(err instanceof Error ? err.message : "Failed to load leave balances.");
      })
      .finally(() => {
        if (showLoader) setIsLoadingBalances(false);
      });

    await Promise.all([requestsTask, balancesTask]);
  }, [getAccessToken]);

  useEffect(() => {
    void loadDashboardData(true);
  }, [loadDashboardData]);

  useEffect(() => {
    if (activeView !== "My Profile") return;
    let cancelled = false;
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");
        const response = await apiRequest(getAccessToken, "/api/users/me");
        if (!cancelled) setProfile(response.data?.employee ?? null);
      } catch (err) {
        if (!cancelled) setProfileError(err instanceof Error ? err.message : "Failed to load your profile.");
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };
    loadProfile();
    return () => { cancelled = true; };
  }, [activeView, getAccessToken]);

  useEffect(() => {
    let cancelled = false;

    const loadLeaveTypes = async () => {
      setIsLoadingLeaveTypes(true);
      setLeaveTypesError("");

      try {
        const response = await apiRequest(getAccessToken, "/api/leave-types");

        console.log("Leave types API response:", response);

        const leaveTypes = response.data?.leaveTypes;

        if (!Array.isArray(leaveTypes)) {
          throw new Error("The leave types response is invalid.");
        }

        if (!cancelled) {
          setLeaveTypes(leaveTypes);
        }
      } catch (err) {
        console.error("Error fetching leave types:", err);

        if (!cancelled) {
          setLeaveTypes([]);
          setLeaveTypesError(
            err instanceof Error ? err.message : "Failed to load leave types."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLeaveTypes(false);
        }
      }
    };

    loadLeaveTypes();

    return () => {
      cancelled = true;
    };
  }, [getAccessToken]);

  const applicationYear = startDate
    ? Number(startDate.slice(0, 4))
    : new Date().getFullYear();

  useEffect(() => {
    if (!showLeaveModal) return;
    let cancelled = false;

    const loadApplicationBalances = async () => {
      try {
        setIsLoadingApplicationBalances(true);
        setApplicationBalancesError("");
        const response = await apiRequest(
          getAccessToken,
          `/api/leave-balances/me?year=${applicationYear}`
        );
        const balances = response.data?.balances;
        if (!Array.isArray(balances)) throw new Error("Invalid leave balances response.");
        if (!cancelled) setApplicationBalances(balances);
      } catch (err) {
        if (!cancelled) {
          setApplicationBalancesError(
            err instanceof Error ? err.message : "Failed to load balances for this year."
          );
        }
      } finally {
        if (!cancelled) setIsLoadingApplicationBalances(false);
      }
    };

    void loadApplicationBalances();
    return () => {
      cancelled = true;
    };
  }, [showLeaveModal, applicationYear, getAccessToken]);

  // Close the modal with the Escape key
  useEffect(() => {
    if (!showLeaveModal) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        setShowLeaveModal(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showLeaveModal, isSubmitting]);

  // Calculate total remaining leave days
  const totalLeaveBalance = leaveBalances.reduce(
    (total, balance) =>
      total +
      Number(balance.days_remaining ?? balance.days_total - balance.days_used),
    0,
  );

  const calculateWorkingDays = (start: string, end: string) => {
    if (!start || !end || end < start) return 0;
    const startDate = new Date(`${start}T00:00:00.000Z`);
    const endDate = new Date(`${end}T00:00:00.000Z`);
    let days = 0;
    for (const date = new Date(startDate); date <= endDate; date.setUTCDate(date.getUTCDate() + 1)) {
      if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) days++;
    }
    return days;
  };

  const selectedBalance = applicationBalances.find((balance) =>
    String(balance.leave_id ?? balance.leavetype?.id ?? balance.leaveType?.id ?? balance.leave_type?.id) === leaveTypeId
  );
  const selectedRemaining = selectedBalance
    ? Number(
        selectedBalance.days_available ??
          (selectedBalance.days_remaining ??
            selectedBalance.days_total - selectedBalance.days_used) -
            (selectedBalance.days_pending ?? 0)
      )
    : null;
  const requestedDays = calculateWorkingDays(startDate, endDate);
  const selectedTypeName = leaveTypes.find((type) => String(type.id) === leaveTypeId)?.leave_name;
  const balanceError = selectedRemaining !== null && requestedDays > selectedRemaining
    ? `You have only ${selectedRemaining} ${selectedTypeName ?? "leave"} days remaining. You cannot apply for ${requestedDays} days.`
    : "";
  const missingSelectedBalance =
    Boolean(leaveTypeId) &&
    !isLoadingApplicationBalances &&
    !applicationBalancesError &&
    !selectedBalance;

  const handleCreateLeaveRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError("");

    if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
      setModalError("Please complete all fields.");
      return;
    }

    if (endDate < startDate) {
      setModalError("End date cannot be earlier than start date.");
      return;
    }
    if (balanceError) {
      setModalError(balanceError);
      return;
    }
    if (missingSelectedBalance) {
      setModalError("No leave balance is available for this leave type and year.");
      return;
    }

    try {
      setIsSubmitting(true);

      await apiRequest(getAccessToken, "/api/leave-requests/me", {
        method: "POST",
        body: JSON.stringify({
          leave_id: Number(leaveTypeId),
          start_date: startDate,
          end_date: endDate,
          reason: reason.trim(),
        }),
      });

      await loadDashboardData(false);

      setLeaveTypeId("");
      setStartDate("");
      setEndDate("");
      setReason("");
      setShowLeaveModal(false);
      setModalError("");
    } catch (err) {
      console.error("Error creating leave request:", err);
      setModalError(
        err instanceof Error
          ? err.message
          : "Failed to submit leave request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const currentYearRequests = leaveRequests.filter((request) => {
    return new Date(request.start_date).getFullYear() === currentYear;
  });

  const pendingRequests = currentYearRequests.filter(
    (request) => request.status === "PENDING",
  ).length;

  const approvedLeaveDays = currentYearRequests
    .filter((request) => request.status === "APPROVED")
    .reduce((total, request) => total + Number(request.total_days), 0);

  const rejectedRequests = currentYearRequests.filter(
    (request) => request.status === "REJECTED",
  ).length;

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";

    // Avoid timezone shifts for MySQL DATE values
    const [year, month, day] = dateString.slice(0, 10).split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const openModal = () => {
    setModalError("");
    setShowLeaveModal(true);
  };

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const pageTitles: Record<EmployeeView, { title: string; subtitle: string }> = {
    Dashboard: { title: "Dashboard", subtitle: todayLabel },
    "Leave Balances": { title: "Leave balances", subtitle: `Your allocation for ${currentYear}` },
    "My Profile": { title: "My profile", subtitle: "Your employee details" },
  };

  const stats = [
    { label: "Pending", value: pendingRequests, hint: "waiting for a decision", dot: "bg-amber-500" },
    { label: "Approved", value: approvedLeaveDays, hint: "days approved this year", dot: "bg-emerald-500" },
    { label: "Rejected", value: rejectedRequests, hint: "requests this year", dot: "bg-rose-500" },
  ];

  /* ---------- Main view ---------- */

  return (
    <div className="min-h-screen bg-slate-50 text-left text-slate-900 lg:flex">
      {/* Sidebar */}
      <aside className="bg-slate-950 text-slate-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-5 lg:justify-start">
          <div className="flex items-center gap-3">
            <LogoMark />
            <span className="text-base font-semibold tracking-tight text-white">
              LeaveManager
            </span>
          </div>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
          aria-label="Employee navigation"
        >
          <p className="mb-1 mt-2 hidden px-3 text-xs font-medium text-slate-500 lg:block">
            Menu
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
            onClick={() =>
              logout({ logoutParams: { returnTo: window.location.origin } })
            }
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <Icon name="logout" className="h-[18px] w-[18px]" />
            Log out
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="min-w-0 flex-1">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-8 lg:px-10">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {pageTitles[activeView].title}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {pageTitles[activeView].subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              logout({ logoutParams: { returnTo: window.location.origin } })
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 lg:hidden"
          >
            <Icon name="logout" className="h-4 w-4" />
            Log out
          </button>
        </div>

        <div className="flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 lg:px-10">
          {activeView === "My Profile" ? (
            <section className={`${panelClass} overflow-hidden`}>
              <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />
              <div className="px-6 pb-8 sm:px-8">
                {profileLoading ? (
                  <p className="pt-8 text-sm text-slate-500">Loading your profile…</p>
                ) : profileError ? (
                  <div className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{profileError}</div>
                ) : profile ? (
                  <>
                    <div className="-mt-8 flex items-end gap-4">
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-xl font-semibold text-indigo-600 shadow ring-4 ring-white">
                        {profile.name
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")
                          .toUpperCase() || "?"}
                      </span>
                      <div className="pb-1">
                        <p className="text-lg font-semibold text-slate-900">{profile.name}</p>
                        <p className="text-sm text-slate-500">{profile.email}</p>
                      </div>
                    </div>
                    <dl className="mt-8 grid grid-cols-1 divide-y divide-slate-100 border-t border-slate-100 sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0">
                      {[
                        ["Employee ID", profile.emp_id],
                        ["Full name", profile.name],
                        ["Email", profile.email],
                        ["Department", profile.department || "—"],
                        ["Role", profile.role],
                        ["Joining date", formatDate(profile.joiningDate || "")],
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
          ) : activeView === "Leave Balances" ? (
            <section>
              {isLoadingBalances ? (
                <p className="py-14 text-sm text-slate-500">Loading your leave balances…</p>
              ) : balancesError ? (
                <div role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
                  <p>{balancesError}</p>
                  <button type="button" onClick={() => void loadDashboardData(true)} className="mt-3 font-semibold text-rose-800 underline">Try again</button>
                </div>
              ) : leaveBalances.length === 0 ? (
                <p className="py-14 text-sm text-slate-500">No leave balances exist for your account.</p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {leaveBalances.map((balance, index) => {
                    const type = balance.leavetype ?? balance.leaveType ?? balance.leave_type;
                    const total = Number(balance.days_total);
                    const used = Number(balance.days_used);
                    const remaining = Number(balance.days_remaining ?? total - used);
                    const percentage = total > 0 ? Math.min(100, (used / total) * 100) : 0;
                    return (
                      <article key={`${type?.id ?? type?.leave_name ?? "leave"}-${index}`} className={`${panelClass} p-6`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h2 className="font-semibold text-slate-900">{type?.leave_name ?? "Leave"}</h2>
                            <p className="mt-0.5 text-xs text-slate-400">Year {balance.year ?? currentYear}</p>
                          </div>
                          <p className="text-right">
                            <span className="text-3xl font-semibold tracking-tight text-indigo-600">{remaining}</span>
                            <span className="ml-1 text-sm text-slate-400">left</span>
                          </p>
                        </div>
                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${percentage}%` }} />
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
                          <div><p className="text-xs text-slate-400">Total</p><p className="mt-0.5 font-semibold text-slate-800">{total}</p></div>
                          <div><p className="text-xs text-slate-400">Used</p><p className="mt-0.5 font-semibold text-slate-800">{used}</p></div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Welcome banner */}
              <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:p-8">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-xl">
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      {/* Welcome back{firstName ? `, ${firstName}` : ""} */}
                      Welcome back Employee!
                    </h2>
                    <p className="mt-2 text-indigo-100">
                      Here’s a look at your leave for {currentYear}. You have{" "}
                      <span className="font-semibold text-white">{totalLeaveBalance}</span>{" "}
                      days left across all leave types.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openModal}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                  >
                    <Icon name="plus" className="h-4 w-4" />
                    Apply for leave
                  </button>
                </div>
              </section>

              {/* Summary */}
              <section className={`${panelClass} grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
                {stats.map((stat) => (
                  <div key={stat.label} className="p-6">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <span className={`h-2 w-2 rounded-full ${stat.dot}`} />
                      {stat.label}
                    </div>
                    <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">{stat.hint}</p>
                  </div>
                ))}
              </section>

              {/* Requests + balances */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Requests */}
                <div className={`${panelClass} lg:col-span-2`}>
                  <div className="border-b border-slate-100 px-6 py-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Your leave requests
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Your most recent requests and where they stand.
                    </p>
                  </div>

                  {isLoadingRequests ? (
                    <p className="px-6 py-12 text-sm text-slate-500">Loading leave requests…</p>
                  ) : requestsError ? (
                    <div role="alert" className="px-6 py-12 text-sm text-rose-600">
                      <p>{requestsError}</p>
                      <button type="button" onClick={() => void loadDashboardData(true)} className="mt-3 font-semibold underline">Try again</button>
                    </div>
                  ) : leaveRequests.length === 0 ? (
                    <div className="flex items-start gap-4 px-6 py-12">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <Icon name="calendar" className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-medium text-slate-900">No leave requests yet</p>
                        <p className="mt-1 text-sm text-slate-500">
                          When you apply for leave, it will show up here.
                        </p>
                        <button
                          type="button"
                          onClick={openModal}
                          className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                        >
                          Apply for leave
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="bg-slate-50/70 text-xs text-slate-500">
                            <th className="px-6 py-3 font-medium">Leave type</th>
                            <th className="px-4 py-3 font-medium">From</th>
                            <th className="px-4 py-3 font-medium">To</th>
                            <th className="px-4 py-3 font-medium">Days</th>
                            <th className="px-6 py-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leaveRequests.map((request) => (
                            <tr
                              key={request.id}
                              className="border-t border-slate-100 hover:bg-slate-50/60"
                            >
                              <td className="px-6 py-4 font-medium text-slate-900">
                                {request.leaveType?.leave_name || "Leave"}
                              </td>
                              <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                {formatDate(request.start_date)}
                              </td>
                              <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                {formatDate(request.end_date)}
                              </td>
                              <td className="px-4 py-4 text-slate-600">
                                {request.total_days}
                              </td>
                              <td className="px-6 py-4">
                                <StatusBadge status={request.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Balance by type */}
                <div className={`${panelClass} h-fit p-6`}>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Balance by leave type
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Days used out of your yearly allowance.
                  </p>

                  {isLoadingBalances ? (
                    <p className="mt-6 text-sm text-slate-500">Loading your balances…</p>
                  ) : balancesError ? (
                    <div role="alert" className="mt-6 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                      <p>{balancesError}</p>
                      <button type="button" onClick={() => void loadDashboardData(true)} className="mt-2 font-semibold underline">Retry</button>
                    </div>
                  ) : leaveBalances.length === 0 ? (
                    <p className="mt-6 text-sm text-slate-500">
                      No leave balances to show yet.
                    </p>
                  ) : (
                    <ul className="mt-6 space-y-5">
                      {leaveBalances.map((balance, index) => {
                        const type =
                          balance.leavetype ?? balance.leaveType ?? balance.leave_type;
                        const total = Number(balance.days_total);
                        const used = Number(balance.days_used);
                        const remaining = Number(
                          balance.days_remaining ?? total - used
                        );
                        const percentUsed =
                          total > 0 ? Math.min(100, (used / total) * 100) : 0;

                        return (
                          <li key={`${type?.leave_name ?? "leave"}-${index}`}>
                            <div className="flex items-baseline justify-between text-sm">
                              <span className="font-medium text-slate-800">
                                {type?.leave_name ?? "Leave"}
                              </span>
                              <span className="text-slate-500">{remaining} left</span>
                            </div>
                            <div
                              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={total}
                              aria-valuenow={used}
                              aria-label={`${type?.leave_name ?? "Leave"} used`}
                            >
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                                style={{ width: `${percentUsed}%` }}
                              />
                            </div>
                            <p className="mt-1.5 text-xs text-slate-400">
                              {used} of {total} days used
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* Apply for leave modal */}
      {showLeaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setShowLeaveModal(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-leave-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-leave-title"
                  className="text-xl font-semibold text-slate-900"
                >
                  Apply for leave
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pick your dates and tell us a little about why.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaveModal(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={handleCreateLeaveRequest} className="space-y-5">
              <div>
                <label
                  htmlFor="leave-type"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Leave type
                </label>
                <select
                  id="leave-type"
                  value={leaveTypeId}
                  onChange={(event) => setLeaveTypeId(event.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">
                    {isLoadingLeaveTypes
                      ? "Loading leave types…"
                      : "Select a leave type"}
                  </option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.leave_name}
                    </option>
                  ))}
                </select>
                {leaveTypesError && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-600">
                    {leaveTypesError}
                  </p>
                )}
                {!isLoadingLeaveTypes &&
                  !leaveTypesError &&
                  leaveTypes.length === 0 && (
                    <p className="mt-1.5 text-xs text-amber-600">
                      No leave types are available right now.
                    </p>
                  )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="leave-start-date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Start date
                  </label>
                  <input
                    id="leave-start-date"
                    type="date"
                    value={startDate}
                    min={getTodayDate()}
                    onChange={(event) => {
                      setStartDate(event.target.value);
                      if (endDate && event.target.value > endDate) {
                        setEndDate("");
                      }
                    }}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="leave-end-date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    End date
                  </label>
                  <input
                    id="leave-end-date"
                    type="date"
                    value={endDate}
                    min={startDate || getTodayDate()}
                    onChange={(event) => setEndDate(event.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {isLoadingApplicationBalances && (
                <p className="text-sm text-slate-500">Loading available balance for {applicationYear}…</p>
              )}
              {applicationBalancesError && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {applicationBalancesError}
                </p>
              )}
              {selectedRemaining !== null && (
                <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                  {selectedRemaining} {selectedTypeName ?? "leave"} days available
                  {requestedDays > 0 ? ` · ${requestedDays} working days requested` : ""}
                </p>
              )}
              {balanceError && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {balanceError}
                </p>
              )}
              {missingSelectedBalance && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  No leave balance is available for this leave type and year.
                </p>
              )}

              <div>
                <label
                  htmlFor="leave-reason"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Reason
                </label>
                <textarea
                  id="leave-reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={4}
                  required
                  maxLength={1000}
                  placeholder="Briefly explain why you need leave"
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-1 text-xs text-slate-400">
                  {reason.length}/1000
                </p>
              </div>

              {modalError && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                  {modalError}
                </p>
              )}

              <div className="flex justify-start gap-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    isLoadingLeaveTypes ||
                    Boolean(leaveTypesError) ||
                    leaveTypes.length === 0 ||
                    Boolean(balanceError) ||
                    isLoadingApplicationBalances ||
                    Boolean(applicationBalancesError) ||
                    missingSelectedBalance
                  }
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting…" : "Submit request"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  disabled={isSubmitting}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-200 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}