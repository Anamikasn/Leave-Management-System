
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
  leave_id?: number;
  leaveType?: LeaveType;
  start_date: string;
  end_date: string;
  total_days: number;
  status: string;
  reason: string;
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
  const [editingRequest, setEditingRequest] = useState<LeaveRequest | null>(null);
  const [openActionsRequestId, setOpenActionsRequestId] = useState<number | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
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
      ) +
      (editingRequest &&
      String(editingRequest.leave_id ?? editingRequest.leaveType?.id) === leaveTypeId &&
      Number(editingRequest.start_date.slice(0, 4)) === applicationYear
        ? Number(editingRequest.total_days)
        : 0)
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

  const handleSubmitLeaveRequest = async (e: FormEvent<HTMLFormElement>) => {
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

      await apiRequest(
        getAccessToken,
        editingRequest
          ? `/api/leave-requests/${editingRequest.id}/edit`
          : "/api/leave-requests/me",
        {
          method: editingRequest ? "PATCH" : "POST",
          body: JSON.stringify({
            leave_id: Number(leaveTypeId),
            start_date: startDate,
            end_date: endDate,
            reason: reason.trim(),
          }),
        },
      );

      await loadDashboardData(false);

      if (editingRequest) {
        setActionFeedback({
          type: "success",
          message: "Leave request updated successfully.",
        });
      }
      setLeaveTypeId("");
      setStartDate("");
      setEndDate("");
      setReason("");
      setEditingRequest(null);
      setShowLeaveModal(false);
      setModalError("");
    } catch (err) {
      console.error(
        editingRequest ? "Error editing leave request:" : "Error creating leave request:",
        err,
      );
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
    setActionFeedback(null);
    setEditingRequest(null);
    setLeaveTypeId("");
    setStartDate("");
    setEndDate("");
    setReason("");
    setShowLeaveModal(true);
  };

  const openEditModal = (request: LeaveRequest) => {
    setOpenActionsRequestId(null);
    setActionFeedback(null);
    setModalError("");
    setEditingRequest(request);
    setLeaveTypeId(String(request.leave_id ?? request.leaveType?.id ?? ""));
    setStartDate(request.start_date.slice(0, 10));
    setEndDate(request.end_date.slice(0, 10));
    setReason(request.reason);
    setShowLeaveModal(true);
  };

  const cancelLeaveRequest = async (request: LeaveRequest) => {
    setOpenActionsRequestId(null);
    if (!window.confirm("Cancel this leave request?")) return;

    setActionFeedback(null);
    try {
      await apiRequest(getAccessToken, `/api/leave-requests/${request.id}/cancel`, {
        method: "PATCH",
      });
      await loadDashboardData(false);
      setActionFeedback({
        type: "success",
        message: "Leave request cancelled successfully.",
      });
    } catch (err) {
      console.error("Error cancelling leave request:", err);
      setActionFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to cancel leave request.",
      });
    }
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

                  {actionFeedback && (
                    <p
                      role={actionFeedback.type === "error" ? "alert" : "status"}
                      className={`px-6 py-3 text-sm ${
                        actionFeedback.type === "error"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {actionFeedback.message}
                    </p>
                  )}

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
                            <th className="sticky right-0 bg-slate-50/70 px-4 py-3 text-right font-medium">Actions</th>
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
                              <td className="sticky right-0 bg-white px-4 py-4 text-right">
                                {request.status?.trim().toUpperCase() === "PENDING" && (
                                  <div className="relative inline-flex">
                                    <button
                                      type="button"
                                      aria-label={`Actions for leave request ${request.id}`}
                                      title="Request actions"
                                      aria-expanded={openActionsRequestId === request.id}
                                      onClick={() =>
                                        setOpenActionsRequestId(
                                          openActionsRequestId === request.id ? null : request.id,
                                        )
                                      }
                                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100"
                                    >
                                      <svg
                                        viewBox="0 0 24 24"
                                        className="h-5 w-5"
                                        fill="currentColor"
                                        aria-hidden="true"
                                      >
                                        <circle cx="12" cy="5" r="1.7" />
                                        <circle cx="12" cy="12" r="1.7" />
                                        <circle cx="12" cy="19" r="1.7" />
                                      </svg>
                                    </button>
                                    {openActionsRequestId === request.id && (
                                      <div className="absolute bottom-full right-0 z-20 mb-1 w-44 rounded-lg border border-slate-200 bg-white py-1 text-left shadow-lg">
                                        <button
                                          type="button"
                                          onClick={() => openEditModal(request)}
                                          className="block w-full px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                                        >
                                          Edit Request
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => void cancelLeaveRequest(request)}
                                          className="block w-full px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-50"
                                        >
                                          Cancel Request
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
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

      {/* Leave request modal */}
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
            aria-labelledby="leave-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="leave-modal-title"
                  className="text-xl font-semibold text-slate-900"
                >
                  {editingRequest ? "Edit leave request" : "Apply for leave"}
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

            <form onSubmit={handleSubmitLeaveRequest} className="space-y-5">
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
                    min={editingRequest ? editingRequest.start_date.slice(0, 10) : getTodayDate()}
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
                  {isSubmitting
                    ? editingRequest
                      ? "Saving…"
                      : "Submitting…"
                    : editingRequest
                      ? "Save changes"
                      : "Submit request"}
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