// // import { useEffect, useState } from "react";
// // import { useAuth0 } from "@auth0/auth0-react";
// // import { apiRequest } from "../services/api";

// // export default function UserDashboard() {
// //   const { logout, getAccessTokenSilently } = useAuth0();

  

// //   const [leaveRequests, setLeaveRequests] = useState([]);
// //   const [leaveBalances, setLeaveBalances] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState("");
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const [leaveTypeId, setLeaveTypeId] = useState("");
// //   const [startDate, setStartDate] = useState("");
// //   const [endDate, setEndDate] = useState("");
// //   const [reason, setReason] = useState("");


// //   useEffect(() => {
// //     let cancelled = false;

// //     const fetchDashboardData = async () => {
// //       try {
// //         setLoading(true);
// //         setError("");

// //         const [requestsData, balancesData] = await Promise.all([
// //           apiRequest(getAccessTokenSilently, "/api/leave-requests/me"),
// //           apiRequest(getAccessTokenSilently, "/api/leave-balances/me"),
// //         ]);

// //         if (!cancelled) {
// //           setLeaveRequests(requestsData.leaveRequests || []);
// //           setLeaveBalances(balancesData.balances || []);
// //         }
// //       } catch (err) {
// //         console.error("Error fetching dashboard data:", err);

// //         if (!cancelled) {
// //           setError(err.message || "Failed to load dashboard data");
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setLoading(false);
// //         }
// //       }
// //     };



// //     fetchDashboardData();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [getAccessTokenSilently]);

// //   // Calculate total remaining leave days
// //   const totalLeaveBalance = leaveBalances.reduce(
// //     (total, balance) =>
// //       total +
// //       Number(balance.days_remaining ?? balance.days_total - balance.days_used),
// //     0,
// //   );

// //   const handleCreateLeaveRequest = async (e) => {
// //   e.preventDefault();

// //   if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
// //     alert("Please fill in all the fields.");
// //     return;
// //   }

// //   try {
// //     setIsSubmitting(true);

// //     const response = await apiRequest(
// //       getAccessTokenSilently,
// //       "/api/leave-requests/me",
// //       {
// //         method: "POST",
// //         body: JSON.stringify({
// //           leave_id: Number(leaveTypeId),
// //           start_date: startDate,
// //           end_date: endDate,
// //           reason: reason.trim(),
// //         }),
// //       }
// //     );

// //     console.log("Leave request created:", response);

// //     // Fetch the latest requests from the database
// //     await fetchLeaveRequests();

// //     // Clear the form
// //     setLeaveTypeId("");
// //     setStartDate("");
// //     setEndDate("");
// //     setReason("");

// //     alert("Leave request submitted successfully!");
// //   } catch (error) {
// //     console.error("Error creating leave request:", error);
// //     alert("Failed to submit leave request. Please try again.");
// //   } finally {
// //     setIsSubmitting(false);
// //   }
// // };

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

// //   const getStatusStyle = (status) => {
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

// //   const fetchLeaveRequests = async () => {
// //   try {
// //     const data = await apiRequest(
// //       getAccessTokenSilently,
// //       "/api/leave-requests/me",
// //       {
// //         method: "GET",
// //       }
// //     );

// //     console.log("My leave requests:", data);

// //     const requests = Array.isArray(data)
// //       ? data
// //       : data.leaveRequests ?? [];

// //     const formattedRequests = requests.map((request) => ({
// //       id: request.id,
// //       leaveType: request.leaveType?.leave_name ?? "Unknown",
// //       startDate: request.start_date
// //         ? new Date(request.start_date).toLocaleDateString("en-GB")
// //         : "N/A",
// //       endDate: request.end_date
// //         ? new Date(request.end_date).toLocaleDateString("en-GB")
// //         : "N/A",
// //       days: request.total_days,
// //       status:
// //         request.status?.charAt(0) +
// //         request.status?.slice(1).toLowerCase(),
// //       reason: request.reason,
// //     }));

// //     setLeaveRequests(formattedRequests);
// //   } catch (error) {
// //     console.error("Error fetching my leave requests:", error);
// //   }
// // };

// // useEffect(() => {
// //   fetchLeaveRequests();
// // }, []);

// //   const formatDate = (dateString) => {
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
// //           <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition">
// //             + Apply for Leave
// //           </button>
// //         </div>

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

// import { useCallback, useEffect, useState, type FormEvent } from "react";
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
//   days_remaining?: number;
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

// export default function UserDashboard() {
//   const { logout, getAccessTokenSilently } = useAuth0();

  

//   const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
//   const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
//   const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
//   const [isLoadingLeaveTypes, setIsLoadingLeaveTypes] = useState(true);
//   const [leaveTypesError, setLeaveTypesError] = useState("");
//   const [showLeaveModal, setShowLeaveModal] = useState(false);
//   const [modalError, setModalError] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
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

//   const loadDashboardData = async (showLoader = false) => {
//     try {
//       if (showLoader) {
//         setLoading(true);
//         setError("");
//       }

//       const [requestsData, balancesData] = await Promise.all([
//         apiRequest(getAccessToken, "/api/leave-requests/me"),
//         apiRequest(getAccessToken, "/api/leave-balances/me"),
//       ]);

//       const requests: LeaveRequest[] = Array.isArray(requestsData)
//         ? requestsData
//         : requestsData.leaveRequests ?? [];

//       const balances: LeaveBalance[] = Array.isArray(balancesData)
//         ? balancesData
//         : balancesData.balances ?? [];

//       setLeaveRequests(requests);
//       setLeaveBalances(balances);
//     } catch (err) {
//       console.error("Error fetching dashboard data:", err);
//       if (showLoader) {
//         setError(
//           err instanceof Error ? err.message : "Failed to load dashboard data"
//         );
//       }
//       throw err;
//     } finally {
//       if (showLoader) {
//         setLoading(false);
//       }
//     }
//   };

//   useEffect(() => {
//     loadDashboardData(true).catch(() => {});
//   }, [getAccessTokenSilently]);

//   useEffect(() => {
//     let cancelled = false;

//     const loadLeaveTypes = async () => {
//       setIsLoadingLeaveTypes(true);
//       setLeaveTypesError("");

//       try {
//         const response = await apiRequest(getAccessToken, "/api/leave-types");
//         if (!Array.isArray(response.leaveTypes)) {
//           throw new Error("The leave types response is invalid.");
//         }
//         if (!cancelled) {
//           setLeaveTypes(response.leaveTypes);
//         }
//       } catch (err) {
//         console.error("Error fetching leave types:", err);
//         if (!cancelled) {
//           setLeaveTypes([]);
//           setLeaveTypesError(
//             err instanceof Error ? err.message : "Failed to load leave types."
//           );
//         }
//       } finally {
//         if (!cancelled) {
//           setIsLoadingLeaveTypes(false);
//         }
//       }
//     };

//     loadLeaveTypes();

//     return () => {
//       cancelled = true;
//     };
//   }, [getAccessToken]);

//   // Calculate total remaining leave days
//   const totalLeaveBalance = leaveBalances.reduce(
//     (total, balance) =>
//       total +
//       Number(balance.days_remaining ?? balance.days_total - balance.days_used),
//     0,
//   );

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

//     try {
//       setIsSubmitting(true);

//       await apiRequest(
//         getAccessToken,
//         "/api/leave-requests/me",
//         {
//           method: "POST",
//           body: JSON.stringify({
//             leave_id: Number(leaveTypeId),
//             start_date: startDate,
//             end_date: endDate,
//             reason: reason.trim(),
//           }),
//         }
//       );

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

//   const getStatusStyle = (status: string) => {
//     switch (status) {
//       case "PENDING":
//         return "bg-yellow-100 text-yellow-700";
//       case "APPROVED":
//         return "bg-green-100 text-green-700";
//       case "REJECTED":
//         return "bg-red-100 text-red-700";
//       case "CANCELLED":
//         return "bg-gray-100 text-gray-700";
//       default:
//         return "bg-gray-100 text-gray-700";
//     }
//   };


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

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <p className="text-gray-500">Loading your dashboard...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <p className="text-red-600">{error}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 p-6 md:p-10">
//       <div className="max-w-6xl mx-auto flex flex-col gap-8">
//         {/* Header */}
//         <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <h2 className="text-2xl font-bold text-gray-800">LeaveManager</h2>

//             <h1 className="text-3xl font-bold text-gray-900 mt-4">
//               Welcome Back, Employee!
//             </h1>

//             <p className="text-gray-500 mt-2">
//               Here's an overview of your leave activity.
//             </p>
//           </div>

//           <button
//             onClick={() =>
//               logout({
//                 logoutParams: {
//                   returnTo: window.location.origin,
//                 },
//               })
//             }
//             className="self-start sm:self-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
//           >
//             Logout
//           </button>
//         </header>

//         {/* Summary Cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
//             <p className="text-sm text-gray-500">Total Leave Balance</p>
//             <p className="text-3xl font-bold text-gray-800 mt-3">
//               {totalLeaveBalance}
//             </p>
//             <p className="text-sm text-gray-400 mt-1">Days Remaining</p>
//           </div>

//           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
//             <p className="text-sm text-gray-500">Pending Requests</p>
//             <p className="text-3xl font-bold text-yellow-600 mt-3">
//               {pendingRequests}
//             </p>
//             <p className="text-sm text-gray-400 mt-1">Awaiting Approval</p>
//           </div>

//           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
//             <p className="text-sm text-gray-500">Approved Leave Days</p>
//             <p className="text-3xl font-bold text-green-600 mt-3">
//               {approvedLeaveDays}
//             </p>
//             <p className="text-sm text-gray-400 mt-1">This Year</p>
//           </div>

//           <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
//             <p className="text-sm text-gray-500">Rejected Requests</p>
//             <p className="text-3xl font-bold text-red-600 mt-3">
//               {rejectedRequests}
//             </p>
//             <p className="text-sm text-gray-400 mt-1">This Year</p>
//           </div>
//         </div>

//         {/* Apply for Leave Button */}
//         <div className="flex justify-end">
//           <button
//             type="button"
//             onClick={() => {
//               setModalError("");
//               setShowLeaveModal(true);
//             }}
//             className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition"
//           >
//             + Apply for Leave
//           </button>
//         </div>

//         {/* Create Leave Request Modal */}
//         {showLeaveModal && (
//           <div
//             className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
//             onClick={(event) => {
//               if (event.target === event.currentTarget) {
//                 setShowLeaveModal(false);
//               }
//             }}
//           >
//             <div
//               role="dialog"
//               aria-modal="true"
//               aria-labelledby="create-leave-title"
//               className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
//             >
//               <div className="mb-6 flex items-center justify-between">
//                 <h2
//                   id="create-leave-title"
//                   className="text-xl font-semibold text-gray-900"
//                 >
//                   Create Leave Request
//                 </h2>
//                 <button
//                   type="button"
//                   onClick={() => setShowLeaveModal(false)}
//                   aria-label="Close modal"
//                   className="rounded-lg px-2 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-gray-900"
//                 >
//                   &times;
//                 </button>
//               </div>

//               <form onSubmit={handleCreateLeaveRequest} className="space-y-4">
//                 <div>
//                   <label
//                     htmlFor="leave-type"
//                     className="mb-1 block text-sm font-medium text-gray-700"
//                   >
//                     Leave Type
//                   </label>
//                   <select
//                     id="leave-type"
//                     value={leaveTypeId}
//                     onChange={(event) => setLeaveTypeId(event.target.value)}
//                     required
//                     className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   >
//                     <option value="">
//                       {isLoadingLeaveTypes
//                         ? "Loading leave types..."
//                         : "Select leave type"}
//                     </option>
//                     {leaveTypes.map((type) => (
//                       <option key={type.id} value={type.id}>
//                         {type.leave_name}
//                       </option>
//                     ))}
//                   </select>
//                   {leaveTypesError && (
//                     <p role="alert" className="mt-1 text-xs text-red-600">
//                       {leaveTypesError}
//                     </p>
//                   )}
//                   {!isLoadingLeaveTypes && !leaveTypesError && leaveTypes.length === 0 && (
//                     <p className="mt-1 text-xs text-amber-600">
//                       No leave types are currently available.
//                     </p>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <div>
//                     <label
//                       htmlFor="leave-start-date"
//                       className="mb-1 block text-sm font-medium text-gray-700"
//                     >
//                       Start Date
//                     </label>
//                     <input
//                       id="leave-start-date"
//                       type="date"
//                       value={startDate}
//                       min={getTodayDate()}
//                       onChange={(event) => {
//                         setStartDate(event.target.value);
//                         if (endDate && event.target.value > endDate) {
//                           setEndDate("");
//                         }
//                       }}
//                       required
//                       className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="leave-end-date"
//                       className="mb-1 block text-sm font-medium text-gray-700"
//                     >
//                       End Date
//                     </label>
//                     <input
//                       id="leave-end-date"
//                       type="date"
//                       value={endDate}
//                       min={startDate || getTodayDate()}
//                       onChange={(event) => setEndDate(event.target.value)}
//                       required
//                       className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="leave-reason"
//                     className="mb-1 block text-sm font-medium text-gray-700"
//                   >
//                     Reason for Leave
//                   </label>
//                   <textarea
//                     id="leave-reason"
//                     value={reason}
//                     onChange={(event) => setReason(event.target.value)}
//                     rows={4}
//                     required
//                     maxLength={1000}
//                     placeholder="Briefly explain why you need leave"
//                     className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>

//                 {modalError && (
//                   <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
//                     {modalError}
//                   </p>
//                 )}

//                 <div className="flex justify-end gap-3 pt-2">
//                   <button
//                     type="button"
//                     onClick={() => setShowLeaveModal(false)}
//                     disabled={isSubmitting}
//                     className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={
//                       isSubmitting ||
//                       isLoadingLeaveTypes ||
//                       Boolean(leaveTypesError) ||
//                       leaveTypes.length === 0
//                     }
//                     className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//                   >
//                     {isSubmitting ? "Submitting..." : "Submit Request"}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         )}

//         {/* Recent Leave Requests */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//           <div className="flex justify-between items-center mb-6">
//             <h2 className="text-xl font-semibold text-gray-800">
//               Recent Leave Requests
//             </h2>

//             <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
//               View All
//             </button>
//           </div>

//           <div className="overflow-x-auto">
//             <table className="w-full text-left">
//               <thead>
//                 <tr className="border-b border-gray-200 text-sm text-gray-500">
//                   <th className="py-3 px-4">Leave Type</th>
//                   <th className="py-3 px-4">Start Date</th>
//                   <th className="py-3 px-4">End Date</th>
//                   <th className="py-3 px-4">Days</th>
//                   <th className="py-3 px-4">Status</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {leaveRequests.map((request) => (
//                   <tr
//                     key={request.id}
//                     className="border-b border-gray-100 hover:bg-gray-50"
//                   >
//                     <td className="py-4 px-4 font-medium text-gray-800">
//                       {request.leaveType?.leave_name || "Leave"}
//                     </td>

//                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
//                       {formatDate(request.start_date)}
//                     </td>

//                     <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
//                       {formatDate(request.end_date)}
//                     </td>

//                     <td className="py-4 px-4 text-gray-600">
//                       {request.total_days}
//                     </td>

//                     <td className="py-4 px-4">
//                       <span
//                         className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}
//                       >
//                         {request.status}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>

//             {leaveRequests.length === 0 && (
//               <p className="text-center text-gray-500 py-8">
//                 You haven't submitted any leave requests yet.
//               </p>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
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
  days_remaining?: number;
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
    pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
    dot: "bg-stone-400",
  },
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status?.toUpperCase()] ?? {
    label: status || "Unknown",
    pill: "bg-stone-100 text-stone-700 ring-stone-500/20",
    dot: "bg-stone-400",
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

function StatCard({
  label,
  value,
  hint,
  dot,
}: {
  label: string;
  value: ReactNode;
  hint: string;
  dot: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
        {value}
      </p>
      <p className="mt-1 text-sm text-stone-400">{hint}</p>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

/* ---------- Page ---------- */

export default function UserDashboard() {
  const { logout, getAccessTokenSilently, user } = useAuth0();

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoadingLeaveTypes, setIsLoadingLeaveTypes] = useState(true);
  const [leaveTypesError, setLeaveTypesError] = useState("");
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [modalError, setModalError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  const loadDashboardData = async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
        setError("");
      }

      const [requestsData, balancesData] = await Promise.all([
        apiRequest(getAccessToken, "/api/leave-requests/me"),
        apiRequest(getAccessToken, "/api/leave-balances/me"),
      ]);

      const requests: LeaveRequest[] =
    requestsData.data?.leaveRequests ?? [];

      const balances: LeaveBalance[] =
          balancesData.data?.balances ?? [];

      setLeaveRequests(requests);
      setLeaveBalances(balances);

      if (!Array.isArray(requests) || !Array.isArray(balances)) {
          throw new Error("Invalid dashboard response.");
      }

      setLeaveRequests(requests);
      setLeaveBalances(balances);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      if (showLoader) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard data"
        );
      }
      throw err;
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadDashboardData(true).catch(() => {});
  }, [getAccessTokenSilently]);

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

  const firstName =
    user?.given_name ??
    (user?.name && !user.name.includes("@") ? user.name.split(" ")[0] : "");

  /* ---------- Loading & error states ---------- */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex items-center gap-3 text-stone-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-indigo-600 motion-reduce:animate-none" />
          Loading your dashboard…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
        <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <p className="font-medium text-stone-900">
            We couldn’t load your dashboard
          </p>
          <p className="mt-2 text-sm text-rose-600">{error}</p>
          <button
            type="button"
            onClick={() => loadDashboardData(true).catch(() => {})}
            className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Main view ---------- */

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 md:py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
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
              logout({ logoutParams: { returnTo: window.location.origin } })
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

        {/* Greeting + primary action */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
              {/* Welcome back{firstName ? `, ${firstName}` : ""} */}
              Welcome back Employee!
            </h1>
            <p className="mt-1.5 text-stone-500">
              Here’s a look at your leave for {currentYear}.
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M10 4v12M4 10h12" />
            </svg>
            Apply for leave
          </button>
        </section>

        {/* Summary */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-indigo-600 p-5 text-white">
            <p className="text-sm text-indigo-100">Leave balance</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">
              {totalLeaveBalance}
            </p>
            <p className="mt-1 text-sm text-indigo-200">
              days left across all types
            </p>
          </div>

          <StatCard
            label="Pending"
            value={pendingRequests}
            hint="waiting for a decision"
            dot="bg-amber-500"
          />
          <StatCard
            label="Approved"
            value={approvedLeaveDays}
            hint="days approved this year"
            dot="bg-emerald-500"
          />
          <StatCard
            label="Rejected"
            value={rejectedRequests}
            hint="requests this year"
            dot="bg-rose-500"
          />
        </section>

        {/* Requests + balances */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Requests */}
          <div className="rounded-2xl border border-stone-200 bg-white lg:col-span-2">
            <div className="border-b border-stone-100 px-6 py-5">
              <h2 className="text-lg font-semibold text-stone-900">
                Your leave requests
              </h2>
              <p className="mt-0.5 text-sm text-stone-500">
                Your most recent requests and where they stand.
              </p>
            </div>

            {leaveRequests.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3.5" y="5" width="17" height="15" rx="3" />
                    <path d="M8 3v4M16 3v4M3.5 10h17" />
                  </svg>
                </span>
                <p className="mt-4 font-medium text-stone-900">
                  No leave requests yet
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  When you apply for leave, it will show up here.
                </p>
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-5 rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
                >
                  Apply for leave
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-100 text-stone-500">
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
                        className="border-b border-stone-100 last:border-0 hover:bg-stone-50"
                      >
                        <td className="px-6 py-4 font-medium text-stone-900">
                          {request.leaveType?.leave_name || "Leave"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-stone-600">
                          {formatDate(request.start_date)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-stone-600">
                          {formatDate(request.end_date)}
                        </td>
                        <td className="px-4 py-4 text-stone-600">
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
          <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">
              Balance by leave type
            </h2>
            <p className="mt-0.5 text-sm text-stone-500">
              Days used out of your yearly allowance.
            </p>

            {leaveBalances.length === 0 ? (
              <p className="mt-6 text-sm text-stone-500">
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
                        <span className="font-medium text-stone-800">
                          {type?.leave_name ?? "Leave"}
                        </span>
                        <span className="text-stone-500">
                          {remaining} left
                        </span>
                      </div>
                      <div
                        className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={total}
                        aria-valuenow={used}
                        aria-label={`${type?.leave_name ?? "Leave"} used`}
                      >
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${percentUsed}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-stone-400">
                        {used} of {total} days used
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Apply for leave modal */}
      {showLeaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm"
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
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-leave-title"
                  className="text-xl font-semibold text-stone-900"
                >
                  Apply for leave
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Pick your dates and tell us a little about why.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaveModal(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateLeaveRequest} className="space-y-5">
              <div>
                <label
                  htmlFor="leave-type"
                  className="mb-1.5 block text-sm font-medium text-stone-700"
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
                    className="mb-1.5 block text-sm font-medium text-stone-700"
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
                    className="mb-1.5 block text-sm font-medium text-stone-700"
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

              <div>
                <label
                  htmlFor="leave-reason"
                  className="mb-1.5 block text-sm font-medium text-stone-700"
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
                <p className="mt-1 text-right text-xs text-stone-400">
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

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  disabled={isSubmitting}
                  className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    isLoadingLeaveTypes ||
                    Boolean(leaveTypesError) ||
                    leaveTypes.length === 0
                  }
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting…" : "Submit request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
