

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { apiRequest } from "../services/api";

type EmployeeRole =
    | "SUPERADMIN"
    | "SECONDARY_ADMIN"
    | "ADMIN"
    | "EMPLOYEE";

type AdminRole = "SUPERADMIN" | "SECONDARY_ADMIN" | "ADMIN";

type LeaveRequest = {
    id: number;
    employeeName: string;
    empId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    days: number;
    status: string;
    comments: string | null;
};

type Employee = {
    id: number;
    emp_id: string;
    name: string;
    email: string;
    department?: string | null;
    role: EmployeeRole;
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

type LicenseStatus = "ACTIVE" | "EXPIRED" | "REVOKED" | "NOT_GRANTED";

type AdminLicenseEmployee = {
    id: number;
    emp_id: string;
    name: string;
    email: string;
    department?: string | null;
    isActive: boolean;
    adminLicense: {
        id: number;
        status: string;
        grantedAt: string | null;
        grantedById: number | null;
        revokedAt: string | null;
        revokedById: number | null;
        expiresAt: string | null;
        reason: string | null;
        grantedBy?: { name: string; email: string } | null;
        revokedBy?: { name: string; email: string } | null;
    } | null;
    licenseStatus: LicenseStatus;
};

type LicenseHistoryRecord = {
    id: number;
    action: string;
    reason: string | null;
    createdAt: string;
    actor: {
        id: number;
        name: string;
        email: string;
        role: string;
    };
};

type Filter = "All" | "Pending" | "Approved" | "Rejected";
type AdminView =
    | "Dashboard"
    | "Employees"
    | "Leave Types"
    | "My Profile"
    | "Licence Management";

type AdminProfile = Omit<Employee, "id" | "isActive" | "auth0sub">;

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

const ICONS: Record<string, string> = {
    dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
    users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3 2.9-5 6.5-5s6.5 2 6.5 5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 15c2 .6 3.5 2 3.5 5",
    calendar: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1zM8 13h3M8 16h3",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6",
    logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9",
    plus: "M12 5v14M5 12h14",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
};

function Icon({
    name,
    className = "h-5 w-5",
}: {
    name: string;
    className?: string;
}) {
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

function StatusBadge({ status }: { status: string }) {
    const style = STATUS_STYLES[status] ?? {
        pill: "bg-slate-100 text-slate-700 ring-slate-500/20",
        dot: "bg-slate-400",
    };

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {status}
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

export default function AdminDashboard({ role }: { role: AdminRole }) {
    const { logout, getAccessTokenSilently, user } = useAuth0();

    const getAccessToken = useCallback(async () => {
        const token = await getAccessTokenSilently();
        if (!token) throw new Error("Unable to retrieve an access token");
        return token;
    }, [getAccessTokenSilently]);

    const NAV: { view: AdminView; icon: string }[] = [
        { view: "Dashboard", icon: "dashboard" },
        { view: "Employees", icon: "users" },
        { view: "Leave Types", icon: "calendar" },
        { view: "My Profile", icon: "user" },
        ...(role === "SUPERADMIN" || role === "SECONDARY_ADMIN"
            ? [{ view: "Licence Management" as AdminView, icon: "users" }]
            : []),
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

    const [licenseEmployees, setLicenseEmployees] = useState<AdminLicenseEmployee[]>([]);
const [licenseLoading, setLicenseLoading] = useState(false);
const [licenseError, setLicenseError] = useState("");
const [licenseActionError, setLicenseActionError] = useState("");
const [licenseActionEmployeeId, setLicenseActionEmployeeId] = useState<number | null>(null);

const [licenseModalEmployee, setLicenseModalEmployee] = useState<AdminLicenseEmployee | null>(null);
const [licenseModalAction, setLicenseModalAction] = useState<"grant" | "revoke" | null>(null);
const [licenseExpiryDate, setLicenseExpiryDate] = useState("");
const [licenseReason, setLicenseReason] = useState("");

const [historyEmployee, setHistoryEmployee] = useState<{
    id: number;
    name: string;
    emp_id: string;
} | null>(null);
const [licenseHistory, setLicenseHistory] = useState<LicenseHistoryRecord[]>([]);
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState("");

    const [rejectionRequestId, setRejectionRequestId] = useState<number | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const [employeeForm, setEmployeeForm] = useState({
        emp_id: "",
        name: "",
        email: "",
        department: "",
        role: "EMPLOYEE" as EmployeeRole,
        joiningDate: "",
    });

    const [leaveTypeForm, setLeaveTypeForm] = useState({
        leave_name: "",
        description: "",
        default_days: "",
        is_paid: true,
    });

    // Load all employees
    const fetchEmployees = useCallback(async () => {
        try {
            setIsEmployeeLoading(true);
            setEmployeeLoadError("");

            const response = await apiRequest(getAccessToken, "/api/users", {
                method: "GET",
            });

            const records = response.data?.employees ?? [];

            if (
                !Array.isArray(records) ||
                records.some(
                    (employee) => typeof employee?.isActive !== "boolean"
                )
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

    // Load leave types
    const fetchLeaveTypes = useCallback(async () => {
        try {
            setLeaveTypesLoading(true);
            setLeaveTypesError("");

            const response = await apiRequest(getAccessToken, "/api/leave-types");
            const records = response.data?.leaveTypes ?? [];

            if (!Array.isArray(records)) {
                throw new Error("Invalid leave types response.");
            }

            setLeaveTypes(records);
        } catch (error) {
            setLeaveTypesError(
                error instanceof Error ? error.message : "Failed to load leave types."
            );
        } finally {
            setLeaveTypesLoading(false);
        }
    }, [getAccessToken]);

    // Load leave requests
    const fetchLeaveRequests = useCallback(async () => {
        try {
            const response = await apiRequest(
                getAccessToken,
                "/api/leave-requests",
                { method: "GET" }
            );

            const requests = response.data?.leaveRequests ?? [];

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

    // Load current user's profile
    useEffect(() => {
        if (activeView !== "My Profile") return;

        let cancelled = false;

        const fetchProfile = async () => {
            try {
                setIsProfileLoading(true);
                setProfileError("");

                const response = await apiRequest(getAccessToken, "/api/users/me");
                const employee = response.data?.employee;

                if (!employee) {
                    throw new Error("The profile response is invalid.");
                }

                if (!cancelled) setProfile(employee);
            } catch (error) {
                if (!cancelled) {
                    setProfileError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load your profile."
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

    // Load Admin employees and their licence statuses
const fetchLicenses = useCallback(async () => {
    try {
        setLicenseLoading(true);
        setLicenseError("");

        const response = await apiRequest(
            getAccessToken,
            "/api/admin-licenses",
            { method: "GET" }
        );

        const records = response.data?.employees ?? [];

        if (!Array.isArray(records)) {
            throw new Error("Invalid licence response.");
        }

        setLicenseEmployees(records);
    } catch (error) {
        setLicenseError(
            error instanceof Error
                ? error.message
                : "Failed to load Admin licences."
        );
    } finally {
        setLicenseLoading(false);
    }
}, [getAccessToken]);

// Load licence information whenever the Licence Management page is opened
useEffect(() => {
    if (
        activeView === "Licence Management" &&
        (role === "SUPERADMIN" || role === "SECONDARY_ADMIN")
    ) {
        fetchLicenses();
    }
}, [activeView, role, fetchLicenses]);

// Open the Grant or Revoke modal
const openLicenseModal = (
    employee: AdminLicenseEmployee,
    action: "grant" | "revoke"
) => {
    setLicenseModalEmployee(employee);
    setLicenseModalAction(action);
    setLicenseExpiryDate("");
    setLicenseReason("");
    setLicenseActionError("");
};

// Grant, reactivate or revoke a licence
const handleLicenseAction = async (
    event: FormEvent<HTMLFormElement>
) => {
    event.preventDefault();

    if (!licenseModalEmployee || !licenseModalAction) return;

    const employee = licenseModalEmployee;
    const action = licenseModalAction;

    try {
        setLicenseActionEmployeeId(employee.id);
        setLicenseActionError("");

        const body =
            action === "grant"
                ? {
                      expiresAt: licenseExpiryDate
                          ? new Date(`${licenseExpiryDate}T23:59:59`).toISOString()
                          : null,
                      reason: licenseReason.trim() || null,
                  }
                : {
                      reason: licenseReason.trim() || null,
                  };

        await apiRequest(
            getAccessToken,
            `/api/admin-licenses/${employee.id}/${action}`,
            {
                method: "POST",
                body: JSON.stringify(body),
            }
        );

        setSuccessMessage(
            action === "grant"
                ? `Admin licence granted to ${employee.name}.`
                : `Admin licence revoked for ${employee.name}.`
        );

        setLicenseModalEmployee(null);
        setLicenseModalAction(null);

        await fetchLicenses();
    } catch (error) {
        setLicenseActionError(
            error instanceof Error
                ? error.message
                : `Failed to ${action} Admin licence.`
        );
    } finally {
        setLicenseActionEmployeeId(null);
    }
};

// Load an employee's licence audit history
const openLicenseHistory = async (employee: AdminLicenseEmployee) => {
    setHistoryEmployee({
        id: employee.id,
        name: employee.name,
        emp_id: employee.emp_id,
    });
    setLicenseHistory([]);
    setHistoryError("");

    try {
        setHistoryLoading(true);

        const response = await apiRequest(
            getAccessToken,
            `/api/admin-licenses/${employee.id}/history`,
            { method: "GET" }
        );

        const records = response.data?.history ?? [];

        if (!Array.isArray(records)) {
            throw new Error("Invalid licence history response.");
        }

        setLicenseHistory(records);
    } catch (error) {
        setHistoryError(
            error instanceof Error
                ? error.message
                : "Failed to load licence history."
        );
    } finally {
        setHistoryLoading(false);
    }
};

    // Leave request counts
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

    // Update leave request status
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
                        ...(comments === undefined ? {} : { comments }),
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
                                      : comments.trim() || null,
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

    // Activate or deactivate an employee
    const handleEmployeeStatusChange = async (employee: Employee) => {
        const nextIsActive = !employee.isActive;
        const action = nextIsActive ? "Activate" : "Deactivate";

        if (
            !window.confirm(
                `${action} ${employee.name}? ${
                    nextIsActive
                        ? "They will regain access to LeaveManager."
                        : "They will lose access to LeaveManager, but their leave requests and balances will be preserved."
                }`
            )
        ) {
            return;
        }

        try {
            setUpdatingEmployeeId(employee.id);
            setEmployeeActionError("");

            await apiRequest(
                getAccessToken,
                `/api/users/${employee.id}/${nextIsActive ? "activate" : "deactivate"}`,
                { method: "PATCH" }
            );

            setSuccessMessage(
                `${employee.name} has been ${nextIsActive ? "activated" : "deactivated"}.`
            );

            await fetchEmployees();
        } catch (error) {
            setEmployeeActionError(
                error instanceof Error
                    ? error.message
                    : `Failed to ${action.toLowerCase()} employee.`
            );
        } finally {
            setUpdatingEmployeeId(null);
        }
    };

    // Decide whether the logged-in administrator can change an employee's role
    const canChangeEmployeeRole = (employee: Employee) => {
        // Nobody can change their own role
        if (employee.auth0sub === user?.sub) return false;

        // SUPERADMIN can change every other employee's role
        if (role === "SUPERADMIN") return true;

        // SECONDARY_ADMIN can only promote EMPLOYEE to ADMIN
        if (role === "SECONDARY_ADMIN") {
            return employee.role === "EMPLOYEE";
        }

        // ADMIN cannot change roles
        return false;
    };

    // Roles available in the employee role dropdown
    const getAvailableRoles = (employee: Employee): EmployeeRole[] => {
        if (role === "SUPERADMIN") {
            return [
                "EMPLOYEE",
                "ADMIN",
                "SECONDARY_ADMIN",
                "SUPERADMIN",
            ];
        }

        if (
            role === "SECONDARY_ADMIN" &&
            employee.role === "EMPLOYEE"
        ) {
            return ["EMPLOYEE", "ADMIN"];
        }

        return [employee.role];
    };

    // Change an employee's role
    const handleEmployeeRoleChange = async (
        employee: Employee,
        newRole: EmployeeRole
    ) => {
        if (newRole === employee.role) return;

        if (
            !window.confirm(
                `Change ${employee.name}'s role from ${employee.role} to ${newRole}?`
            )
        ) {
            return;
        }

        try {
            setUpdatingEmployeeId(employee.id);
            setEmployeeActionError("");

            await apiRequest(
                getAccessToken,
                `/api/users/${employee.id}/role`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ role: newRole }),
                }
            );

            setSuccessMessage(
                `${employee.name}'s role has been changed to ${newRole}.`
            );

            await fetchEmployees();
        } catch (error) {
            setEmployeeActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to update employee role."
            );
        } finally {
            setUpdatingEmployeeId(null);
        }
    };

    // Delete leave type
    const handleDeleteLeaveType = async (leaveType: LeaveType) => {
        if (
            !window.confirm(
                `Permanently delete "${leaveType.leave_name}" and all associated leave requests and balances? This cannot be undone.`
            )
        ) {
            return;
        }

        try {
            setDeletingLeaveTypeId(leaveType.id);
            setLeaveTypeActionError("");

            await apiRequest(
                getAccessToken,
                `/api/leave-types/${leaveType.id}`,
                { method: "DELETE" }
            );

            setSuccessMessage(
                `${leaveType.leave_name} and its related records were deleted.`
            );

            await fetchLeaveTypes();
        } catch (error) {
            setLeaveTypeActionError(
                error instanceof Error
                    ? error.message
                    : "Failed to delete leave type."
            );
        } finally {
            setDeletingLeaveTypeId(null);
        }
    };

    // Open Add Employee modal
    const openEmployeeModal = () => {
        setModalError("");

        setEmployeeForm({
            emp_id: "",
            name: "",
            email: "",
            department: "",
            role: "EMPLOYEE",
            joiningDate: "",
        });

        setShowEmployeeModal(true);
    };

    // Open Add Leave Type modal
    const openLeaveTypeModal = () => {
        setModalError("");

        setLeaveTypeForm({
            leave_name: "",
            description: "",
            default_days: "",
            is_paid: true,
        });

        setShowLeaveTypeModal(true);
    };

    // Create employee
    const handleCreateEmployee = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setModalError("");

        if (
            !employeeForm.emp_id.trim() ||
            !employeeForm.name.trim() ||
            !employeeForm.email.trim() ||
            !employeeForm.department.trim()
        ) {
            setModalError(
                "Employee ID, name, email and department are required."
            );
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
                    joiningDate: employeeForm.joiningDate || null,
                }),
            });

            setSuccessMessage("Employee created successfully.");
            setShowEmployeeModal(false);

            await fetchEmployees();
        } catch (error) {
            setModalError(
                error instanceof Error
                    ? error.message
                    : "Failed to create employee."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // Create leave type
    const handleCreateLeaveType = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setModalError("");

        const days = Number(leaveTypeForm.default_days);

        if (
            !leaveTypeForm.leave_name.trim() ||
            !leaveTypeForm.description.trim() ||
            !Number.isInteger(days) ||
            days <= 0
        ) {
            setModalError(
                "Leave name, description, and a positive whole number of default days are required."
            );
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
                    is_paid: leaveTypeForm.is_paid,
                }),
            });

            setSuccessMessage("Leave type created successfully.");
            setShowLeaveTypeModal(false);

            await fetchLeaveTypes();
        } catch (error) {
            setModalError(
                error instanceof Error
                    ? error.message
                    : "Failed to create leave type."
            );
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

    const licenseCounts = {
    ACTIVE: licenseEmployees.filter(
        (employee) => employee.licenseStatus === "ACTIVE"
    ).length,
    EXPIRED: licenseEmployees.filter(
        (employee) => employee.licenseStatus === "EXPIRED"
    ).length,
    REVOKED: licenseEmployees.filter(
        (employee) => employee.licenseStatus === "REVOKED"
    ).length,
    NOT_GRANTED: licenseEmployees.filter(
        (employee) => employee.licenseStatus === "NOT_GRANTED"
    ).length,
};

    const todayLabel = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const pageTitles: Record<AdminView, { title: string; subtitle: string }> = {
        Dashboard: {
            title: "Dashboard",
            subtitle: todayLabel,
        },
        Employees: {
            title: "Employees",
            subtitle: `${employees.length} employee records`,
        },
        "Leave Types": {
            title: "Leave types",
            subtitle: `${leaveTypes.length} leave types`,
        },
        "My Profile": {
            title: "My profile",
            subtitle: "Your authenticated employee profile.",
        },
        "Licence Management": {
            title: "Licence Management",
            subtitle: "Manage Admin licences and view licence history.",
        },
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
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
                    >
                        <Icon name="logout" className="h-[18px] w-[18px]" />
                        Log out
                    </button>
                </div>
            </aside>

            {/* Main content */}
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
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <Icon name="plus" className="h-4 w-4" />
                            Add employee
                        </button>

                        {role !== "SECONDARY_ADMIN" && (
                            <button
                                type="button"
                                onClick={openLeaveTypeModal}
                                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                            >
                                <Icon name="plus" className="h-4 w-4" />
                                Add leave type
                            </button>
                        )}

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
                        <p
                            role="status"
                            className="flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                        >
                            <span>{successMessage}</span>
                            <button
                                type="button"
                                onClick={() => setSuccessMessage("")}
                                className="font-semibold"
                            >
                                Dismiss
                            </button>
                        </p>
                    )}

                    {/* Employees */}
                    {activeView === "Employees" ? (
                        <section className={panelClass}>
                            <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900">
                                        All employees
                                    </h2>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Search employees and manage their roles and account status.
                                    </p>
                                </div>

                                <div className="relative w-full sm:max-w-xs">
                                    <Icon
                                        name="search"
                                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    />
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
                                <p className="px-6 py-12 text-sm text-slate-500">
                                    Loading employees…
                                </p>
                            ) : employeeLoadError ? (
                                <div className="px-6 py-12">
                                    <p className="text-sm text-rose-600">{employeeLoadError}</p>
                                    <button
                                        type="button"
                                        onClick={fetchEmployees}
                                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
                                    >
                                        Try again
                                    </button>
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
                                                const isCurrentUser =
                                                    employee.auth0sub === user?.sub;

                                                const isUpdating =
                                                    updatingEmployeeId === employee.id;

                                                return (
                                                    <tr
                                                        key={employee.id}
                                                        className="border-t border-slate-100 hover:bg-slate-50/60"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                                                                    {getInitials(employee.name)}
                                                                </span>
                                                                <div>
                                                                    <p className="font-medium text-slate-900">
                                                                        {employee.name}
                                                                        {isCurrentUser && (
                                                                            <span className="ml-2 text-xs font-normal text-indigo-600">
                                                                                You
                                                                            </span>
                                                                        )}
                                                                    </p>
                                                                    <p className="text-xs text-slate-500">
                                                                        {employee.emp_id} · {employee.email}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-600">
                                                            {employee.department || "—"}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <span
                                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                                    employee.role === "SUPERADMIN"
                                                                        ? "bg-violet-100 text-violet-800"
                                                                        : employee.role === "SECONDARY_ADMIN"
                                                                          ? "bg-purple-50 text-purple-700"
                                                                          : employee.role === "ADMIN"
                                                                            ? "bg-indigo-50 text-indigo-700"
                                                                            : "bg-slate-100 text-slate-700"
                                                                }`}
                                                            >
                                                                {employee.role}
                                                            </span>
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-600">
                                                            {formatDate(employee.joiningDate)}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <span
                                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                                    employee.isActive
                                                                        ? "bg-emerald-50 text-emerald-700"
                                                                        : "bg-slate-100 text-slate-600"
                                                                }`}
                                                            >
                                                                {employee.isActive ? "Active" : "Inactive"}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                {canChangeEmployeeRole(employee) && (
                                                                    <select
                                                                        value={employee.role}
                                                                        disabled={isUpdating}
                                                                        onChange={(event) =>
                                                                            handleEmployeeRoleChange(
                                                                                employee,
                                                                                event.target.value as EmployeeRole
                                                                            )
                                                                        }
                                                                        className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50"
                                                                        aria-label={`Change role for ${employee.name}`}
                                                                    >
                                                                        {getAvailableRoles(employee).map(
                                                                            (availableRole) => (
                                                                                <option
                                                                                    key={availableRole}
                                                                                    value={availableRole}
                                                                                >
                                                                                    {availableRole}
                                                                                </option>
                                                                            )
                                                                        )}
                                                                    </select>
                                                                )}

                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        isUpdating ||
                                                                        (employee.isActive && isCurrentUser)
                                                                    }
                                                                    onClick={() =>
                                                                        handleEmployeeStatusChange(employee)
                                                                    }
                                                                    title={
                                                                        employee.isActive && isCurrentUser
                                                                            ? "You cannot deactivate your own account"
                                                                            : undefined
                                                                    }
                                                                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                        employee.isActive
                                                                            ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                                                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                                    }`}
                                                                >
                                                                    {isUpdating
                                                                        ? "Updating…"
                                                                        : employee.isActive
                                                                          ? "Deactivate"
                                                                          : "Activate"}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>

                                    {filteredEmployees.length === 0 && (
                                        <p className="px-6 py-12 text-sm text-slate-500">
                                            No employees match your search.
                                        </p>
                                    )}
                                </div>
                            )}
                        </section>
                    ) : activeView === "Leave Types" ? (
                        /* Leave Types */
                        <section className={panelClass}>
                            <div className="border-b border-slate-100 px-6 py-5">
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Leave types
                                </h2>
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
                                <p className="px-6 py-12 text-sm text-slate-500">
                                    Loading leave types…
                                </p>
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
                                <p className="px-6 py-12 text-sm text-slate-500">
                                    No leave types have been created.
                                </p>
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
                                                <tr
                                                    key={leaveType.id}
                                                    className="border-t border-slate-100 hover:bg-slate-50/60"
                                                >
                                                    <td className="px-6 py-4 font-medium text-slate-900">
                                                        {leaveType.leave_name}
                                                    </td>
                                                    <td className="px-4 py-4 text-slate-600">
                                                        {leaveType.description || "—"}
                                                    </td>
                                                    <td className="px-4 py-4 text-slate-600">
                                                        {leaveType.default_days}
                                                    </td>
                                                    <td className="px-4 py-4 text-slate-600">
                                                        {leaveType.is_paid ? "Paid" : "Unpaid"}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <button
                                                            type="button"
                                                            disabled={deletingLeaveTypeId === leaveType.id}
                                                            onClick={() =>
                                                                handleDeleteLeaveType(leaveType)
                                                            }
                                                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {deletingLeaveTypeId === leaveType.id
                                                                ? "Deleting…"
                                                                : "Delete"}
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
                        /* My Profile */
                        <section className={`${panelClass} overflow-hidden`}>
                            <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />

                            <div className="px-6 pb-8 sm:px-8">
                                {isProfileLoading ? (
                                    <p className="pt-8 text-sm text-slate-500">
                                        Loading your profile…
                                    </p>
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
                                                <p className="text-lg font-semibold text-slate-900">
                                                    {profile.name}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {profile.email}
                                                </p>
                                            </div>
                                        </div>

                                        <dl className="mt-8 grid grid-cols-1 border-t border-slate-100 sm:grid-cols-2 sm:gap-x-10">
                                            {[
                                                ["Employee ID", profile.emp_id],
                                                ["Full name", profile.name],
                                                ["Email", profile.email],
                                                ["Department", profile.department || "—"],
                                                ["Role", profile.role],
                                                ["Joining date", formatDate(profile.joiningDate)],
                                            ].map(([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="border-b border-slate-100 py-4"
                                                >
                                                    <dt className="text-xs font-medium text-slate-400">
                                                        {label}
                                                    </dt>
                                                    <dd className="mt-1 font-medium text-slate-900">
                                                        {value}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </>
                                ) : null}
                            </div>
                        </section>
                    ) : activeView === "Licence Management" ? (
                        /* Licence Management */
                    //     <section className={panelClass}>
                    //         <div className="border-b border-slate-100 px-6 py-5">
                    //             <h2 className="text-lg font-semibold text-slate-900">
                    //                 Admin licence management
                    //             </h2>
                    //             <p className="mt-1 text-sm text-slate-500">
                    //                 This section is available to SUPERADMIN and SECONDARY_ADMIN.
                    //             </p>
                    //         </div>
                    //         <div className="px-6 py-8">
                    //             <p className="text-sm text-slate-600">
                    //                 The licence-management API and interface need to be connected here.
                    //                 Your existing role-management controls are available in the Employees section.
                    //             </p>
                    //         </div>
                    //     </section>
                        <section className="space-y-6">
        {/* Licence summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
                {
                    label: "Active",
                    count: licenseCounts.ACTIVE,
                    color: "text-emerald-700",
                    background: "bg-emerald-50",
                },
                {
                    label: "Expired",
                    count: licenseCounts.EXPIRED,
                    color: "text-amber-700",
                    background: "bg-amber-50",
                },
                {
                    label: "Revoked",
                    count: licenseCounts.REVOKED,
                    color: "text-rose-700",
                    background: "bg-rose-50",
                },
                {
                    label: "Not granted",
                    count: licenseCounts.NOT_GRANTED,
                    color: "text-slate-700",
                    background: "bg-slate-100",
                },
            ].map((item) => (
                <div
                    key={item.label}
                    className={`${panelClass} p-5`}
                >
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className={`mt-2 text-3xl font-semibold ${item.color}`}>
                        {item.count}
                    </p>
                </div>
            ))}
        </div>

        {/* Admin licence table */}
        <div className={panelClass}>
            <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Admin licences
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Grant, revoke, reactivate and review Admin licence history.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchLicenses}
                    disabled={licenseLoading}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    {licenseLoading ? "Refreshing…" : "Refresh"}
                </button>
            </div>

            {licenseError && (
                <div className="m-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {licenseError}
                    <button
                        type="button"
                        onClick={fetchLicenses}
                        className="ml-3 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {licenseActionError && (
                <p role="alert" className="mx-6 mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {licenseActionError}
                </p>
            )}

            {licenseLoading ? (
                <p className="px-6 py-12 text-sm text-slate-500">
                    Loading Admin licences…
                </p>
            ) : licenseEmployees.length === 0 && !licenseError ? (
                <p className="px-6 py-12 text-sm text-slate-500">
                    No Admin employees found.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50/70 text-xs text-slate-500">
                                <th className="px-6 py-3 font-medium">Admin</th>
                                <th className="px-4 py-3 font-medium">Department</th>
                                <th className="px-4 py-3 font-medium">Licence status</th>
                                <th className="px-4 py-3 font-medium">Expiry date</th>
                                <th className="px-6 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {licenseEmployees.map((employee) => {
                                const isActing =
                                    licenseActionEmployeeId === employee.id;

                                const statusStyles: Record<LicenseStatus, string> = {
                                    ACTIVE: "bg-emerald-50 text-emerald-700",
                                    EXPIRED: "bg-amber-50 text-amber-700",
                                    REVOKED: "bg-rose-50 text-rose-700",
                                    NOT_GRANTED: "bg-slate-100 text-slate-700",
                                };

                                return (
                                    <tr
                                        key={employee.id}
                                        className="border-t border-slate-100 hover:bg-slate-50/60"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-slate-900">
                                                {employee.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {employee.emp_id} · {employee.email}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-slate-600">
                                            {employee.department || "—"}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    statusStyles[employee.licenseStatus]
                                                }`}
                                            >
                                                {employee.licenseStatus.replace("_", " ")}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-slate-600">
                                            {formatDate(employee.adminLicense?.expiresAt)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {(employee.licenseStatus === "NOT_GRANTED" ||
                                                    employee.licenseStatus === "EXPIRED") && (
                                                    <button
                                                        type="button"
                                                        disabled={isActing || !employee.isActive}
                                                        onClick={() =>
                                                            openLicenseModal(employee, "grant")
                                                        }
                                                        title={
                                                            !employee.isActive
                                                                ? "Activate this employee before granting a licence"
                                                                : undefined
                                                        }
                                                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {isActing ? "Updating…" : "Grant licence"}
                                                    </button>
                                                )}

                                                {employee.licenseStatus === "REVOKED" && (
                                                    <button
                                                        type="button"
                                                        disabled={isActing || !employee.isActive}
                                                        onClick={() =>
                                                            openLicenseModal(employee, "grant")
                                                        }
                                                        title={
                                                            !employee.isActive
                                                                ? "Activate this employee before reactivating a licence"
                                                                : undefined
                                                        }
                                                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        Reactivate
                                                    </button>
                                                )}

                                                {(employee.licenseStatus === "ACTIVE" ||
                                                    employee.licenseStatus === "EXPIRED") &&
                                                    employee.adminLicense?.status === "ACTIVE" && (
                                                        <button
                                                            type="button"
                                                            disabled={isActing}
                                                            onClick={() =>
                                                                openLicenseModal(employee, "revoke")
                                                            }
                                                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                                        >
                                                            Revoke
                                                        </button>
                                                    )}

                                                <button
                                                    type="button"
                                                    disabled={isActing}
                                                    onClick={() =>
                                                        openLicenseHistory(employee)
                                                    }
                                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    History
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </section>

                    ) : (

                    

                        /* Dashboard */
                        <>
                            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:p-8">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
                                />
                                <div className="relative max-w-xl">
                                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                        Welcome back, {role === "SUPERADMIN" ? "Super Admin" : role === "SECONDARY_ADMIN" ? "Secondary Admin" : "Admin"}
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

                            {/* Summary cards */}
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
                                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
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
                                    <p role="alert" className="mx-6 mt-5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                        {actionError}
                                    </p>
                                )}

                                {isLoading ? (
                                    <div className="flex items-center gap-3 px-6 py-12 text-slate-500">
                                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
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
                                            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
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
                                                                        {request.status === "Rejected"
                                                                            ? "Rejection reason"
                                                                            : "Admin comment"}
                                                                        : {request.comments}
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
                                                                                handleRequestAction(request.id, "Approved")
                                                                            }
                                                                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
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
                                                                            className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                                                                        >
                                                                            Reject
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-slate-400">
                                                                    No actions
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
                        </>
                    )}
                </div>
            </main>

            {/* Add Employee modal */}
            {showEmployeeModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                    onClick={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isSubmitting
                        ) {
                            setShowEmployeeModal(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
                    >
                        <h2 className="text-xl font-semibold text-slate-900">
                            Add new employee
                        </h2>

                        <form
                            onSubmit={handleCreateEmployee}
                            className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
                        >
                            {([
                                ["emp_id", "Employee ID", "text"],
                                ["name", "Full name", "text"],
                                ["email", "Email", "email"],
                                ["joiningDate", "Joining date", "date"],
                            ] as const).map(([field, label, type]) => (
                                <label
                                    key={field}
                                    className="text-sm font-medium text-slate-700"
                                >
                                    {label}
                                    <input
                                        type={type}
                                        value={employeeForm[field]}
                                        onChange={(event) =>
                                            setEmployeeForm((current) => ({
                                                ...current,
                                                [field]: event.target.value,
                                            }))
                                        }
                                        required
                                        className={fieldClass}
                                    />
                                </label>
                            ))}

                            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                                Department
                                <select
                                    value={employeeForm.department}
                                    onChange={(event) =>
                                        setEmployeeForm((current) => ({
                                            ...current,
                                            department: event.target.value,
                                        }))
                                    }
                                    className={fieldClass}
                                    required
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
                                            role: event.target.value as EmployeeRole,
                                        }))
                                    }
                                    className={fieldClass}
                                >
                                    <option value="EMPLOYEE">EMPLOYEE</option>
                                    <option value="ADMIN">ADMIN</option>

                                    {role === "SUPERADMIN" && (
                                        <option value="SECONDARY_ADMIN">
                                            SECONDARY_ADMIN
                                        </option>
                                    )}
                                </select>
                                <p className="mt-1 text-xs font-normal text-slate-500">
                                    {role === "SUPERADMIN"
                                        ? "You can create employees, admins and secondary admins. Promote an existing secondary admin to SUPERADMIN from the Employees section."
                                        : "You can create employees and admins."}
                                </p>
                            </label>

                            {modalError && (
                                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">
                                    {modalError}
                                </p>
                            )}

                            <div className="flex justify-start gap-3 border-t border-slate-100 pt-5 sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Creating…" : "Create employee"}
                                </button>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setShowEmployeeModal(false)}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Leave Type modal */}
            {showLeaveTypeModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                    onClick={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isSubmitting
                        ) {
                            setShowLeaveTypeModal(false);
                        }
                    }}
                >
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8">
                        <h2 className="text-xl font-semibold text-slate-900">
                            Add leave type
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Define a new type of leave employees can request.
                        </p>

                        <form onSubmit={handleCreateLeaveType} className="mt-6 space-y-4">
                            <label className="block text-sm font-medium text-slate-700">
                                Leave name
                                <input
                                    required
                                    value={leaveTypeForm.leave_name}
                                    onChange={(event) =>
                                        setLeaveTypeForm((current) => ({
                                            ...current,
                                            leave_name: event.target.value,
                                        }))
                                    }
                                    className={fieldClass}
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Description
                                <textarea
                                    required
                                    rows={3}
                                    value={leaveTypeForm.description}
                                    onChange={(event) =>
                                        setLeaveTypeForm((current) => ({
                                            ...current,
                                            description: event.target.value,
                                        }))
                                    }
                                    className={fieldClass}
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Default leave days
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={leaveTypeForm.default_days}
                                    onChange={(event) =>
                                        setLeaveTypeForm((current) => ({
                                            ...current,
                                            default_days: event.target.value,
                                        }))
                                    }
                                    className={fieldClass}
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Leave category
                                <select
                                    value={leaveTypeForm.is_paid ? "paid" : "unpaid"}
                                    onChange={(event) =>
                                        setLeaveTypeForm((current) => ({
                                            ...current,
                                            is_paid: event.target.value === "paid",
                                        }))
                                    }
                                    className={fieldClass}
                                >
                                    <option value="paid">Paid</option>
                                    <option value="unpaid">Unpaid</option>
                                </select>
                            </label>

                            {modalError && (
                                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                    {modalError}
                                </p>
                            )}

                            <div className="flex justify-start gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Creating…" : "Create leave type"}
                                </button>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setShowLeaveTypeModal(false)}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Grant / Revoke Admin Licence modal */}
{licenseModalEmployee && licenseModalAction && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
        >
            <h2 className="text-xl font-semibold text-slate-900">
                {licenseModalAction === "grant"
                    ? "Grant Admin licence"
                    : "Revoke Admin licence"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
                Employee:{" "}
                <span className="font-semibold text-slate-800">
                    {licenseModalEmployee.name}
                </span>
                {" "}({licenseModalEmployee.emp_id})
            </p>

            <form onSubmit={handleLicenseAction} className="mt-6 space-y-4">
                {licenseModalAction === "grant" && (
                    <label className="block text-sm font-medium text-slate-700">
                        Licence expiry date
                        <input
                            type="date"
                            min={new Date().toLocaleDateString("en-CA")}
                            value={licenseExpiryDate}
                            onChange={(event) =>
                                setLicenseExpiryDate(event.target.value)
                            }
                            className={fieldClass}
                        />
                        <span className="mt-1 block text-xs font-normal text-slate-500">
                            Leave empty if the licence should not expire.
                        </span>
                    </label>
                )}

                <label className="block text-sm font-medium text-slate-700">
                    Reason
                    <textarea
                        rows={3}
                        value={licenseReason}
                        onChange={(event) =>
                            setLicenseReason(event.target.value)
                        }
                        placeholder="Enter the reason (optional)"
                        className={fieldClass}
                    />
                </label>

                {licenseActionError && (
                    <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                        {licenseActionError}
                    </p>
                )}

                <div className="flex gap-3 border-t border-slate-100 pt-5">
                    <button
                        type="submit"
                        disabled={licenseActionEmployeeId !== null}
                        className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
                            licenseModalAction === "grant"
                                ? "bg-indigo-600 hover:bg-indigo-700"
                                : "bg-rose-600 hover:bg-rose-700"
                        }`}
                    >
                        {licenseActionEmployeeId !== null
                            ? "Processing…"
                            : licenseModalAction === "grant"
                              ? "Confirm grant"
                              : "Confirm revoke"}
                    </button>

                    <button
                        type="button"
                        disabled={licenseActionEmployeeId !== null}
                        onClick={() => {
                            setLicenseModalEmployee(null);
                            setLicenseModalAction(null);
                            setLicenseActionError("");
                        }}
                        className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    </div>
)}

{/* Admin Licence History modal */}
{historyEmployee && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div
            role="dialog"
            aria-modal="true"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                        Licence history
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {historyEmployee.name} · {historyEmployee.emp_id}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setHistoryEmployee(null);
                        setLicenseHistory([]);
                        setHistoryError("");
                    }}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100"
                >
                    Close
                </button>
            </div>

            <div className="mt-6">
                {historyLoading ? (
                    <p className="py-8 text-sm text-slate-500">
                        Loading licence history…
                    </p>
                ) : historyError ? (
                    <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {historyError}
                    </p>
                ) : licenseHistory.length === 0 ? (
                    <p className="py-8 text-sm text-slate-500">
                        No licence history is available for this employee.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {licenseHistory.map((record) => (
                            <div
                                key={record.id}
                                className="rounded-xl border border-slate-200 p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            record.action === "GRANTED"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-rose-50 text-rose-700"
                                        }`}
                                    >
                                        {record.action}
                                    </span>

                                    <span className="text-xs text-slate-500">
                                        {new Date(record.createdAt).toLocaleString("en-GB")}
                                    </span>
                                </div>

                                <div className="mt-3">
                                    <p className="text-sm font-medium text-slate-900">
                                        Action performed by
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        {record.actor?.name ?? "Unknown"} ·{" "}
                                        {record.actor?.email ?? "N/A"}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Role: {record.actor?.role ?? "N/A"}
                                    </p>
                                </div>

                                {record.reason && (
                                    <div className="mt-3 border-t border-slate-100 pt-3">
                                        <p className="text-xs font-medium text-slate-500">
                                            Reason
                                        </p>
                                        <p className="mt-1 text-sm text-slate-700">
                                            {record.reason}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </div>
)}

            {/* Reject leave request modal */}
            {rejectionRequestId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="rejection-dialog-title"
                        className="w-full max-w-lg rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-8"
                    >
                        <h2
                            id="rejection-dialog-title"
                            className="text-xl font-semibold text-slate-900"
                        >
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
                                    onChange={(event) =>
                                        setRejectionReason(event.target.value)
                                    }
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
                                    disabled={
                                        !rejectionReason.trim() ||
                                        actingId === rejectionRequestId
                                    }
                                    className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {actingId === rejectionRequestId
                                        ? "Rejecting…"
                                        : "Confirm Rejection"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}