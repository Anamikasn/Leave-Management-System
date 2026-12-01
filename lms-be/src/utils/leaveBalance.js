const startOfYear = (year) => new Date(Date.UTC(year, 0, 1));
const startOfNextYear = (year) => new Date(Date.UTC(year + 1, 0, 1));

export async function initializeLeaveBalances(
    db,
    { year = new Date().getFullYear(), employeeIds, leaveTypeIds } = {}
) {
    if (employeeIds?.length === 0 || leaveTypeIds?.length === 0) {
        return 0;
    }

    const employeeWhere = employeeIds ? { id: { in: employeeIds } } : {};
    const leaveTypeWhere = leaveTypeIds ? { id: { in: leaveTypeIds } } : {};

    const [employees, leaveTypes] = await Promise.all([
        db.employee.findMany({
            where: employeeWhere,
            select: { id: true }
        }),
        db.leaveType.findMany({
            where: leaveTypeWhere,
            select: { id: true, default_days: true }
        })
    ]);

    if (employees.length === 0 || leaveTypes.length === 0) {
        return 0;
    }

    const employeeIdsToInitialize = employees.map(({ id }) => id);
    const leaveTypeIdsToInitialize = leaveTypes.map(({ id }) => id);
    const scope = {
        emp_id: { in: employeeIdsToInitialize },
        leave_id: { in: leaveTypeIdsToInitialize },
        year
    };

    const [existingBalances, approvedRequests] = await Promise.all([
        db.leaveBalance.findMany({
            where: scope,
            select: { emp_id: true, leave_id: true }
        }),
        db.leaveRequest.findMany({
            where: {
                emp_id: { in: employeeIdsToInitialize },
                leave_id: { in: leaveTypeIdsToInitialize },
                status: "APPROVED",
                start_date: {
                    gte: startOfYear(year),
                    lt: startOfNextYear(year)
                }
            },
            select: { emp_id: true, leave_id: true, total_days: true }
        })
    ]);

    const existingKeys = new Set(
        existingBalances.map(({ emp_id, leave_id }) => `${emp_id}:${leave_id}`)
    );
    const approvedDaysByKey = new Map();
    for (const request of approvedRequests) {
        const key = `${request.emp_id}:${request.leave_id}`;
        approvedDaysByKey.set(
            key,
            (approvedDaysByKey.get(key) ?? 0) + request.total_days
        );
    }

    const missingBalances = [];
    for (const employeeId of employeeIdsToInitialize) {
        for (const leaveType of leaveTypes) {
            const key = `${employeeId}:${leaveType.id}`;
            if (existingKeys.has(key)) continue;

            missingBalances.push({
                emp_id: employeeId,
                leave_id: leaveType.id,
                days_total: leaveType.default_days,
                days_used: approvedDaysByKey.get(key) ?? 0,
                year
            });
        }
    }

    if (missingBalances.length === 0) {
        return 0;
    }

    const result = await db.leaveBalance.createMany({
        data: missingBalances,
        skipDuplicates: true
    });

    return result.count;
}
