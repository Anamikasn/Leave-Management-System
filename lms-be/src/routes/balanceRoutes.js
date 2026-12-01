import express from "express";
import { prisma } from "../config/prisma.js";
import { initializeLeaveBalances } from "../utils/leaveBalance.js";

const router = express.Router();

/**
 * @openapi
 * /api/leave-balances/me:
 *   get:
 *     summary: Get the logged-in employee's leave balances and available leave types
 *     tags:
 *       - Leave Balances
 *     responses:
 *       200:
 *         description: Leave balances and available leave types successfully fetched
 */




// router.get("/me",(req,res)=>{
//     res.json({
//         message:"Leave Balances Fetched Successfully!"
//     })
// });

router.get("/me", async (req, res) => {
    try {
        const year = req.query.year
            ? Number(req.query.year)
            : new Date().getFullYear();

        if (!Number.isInteger(year) || year < 2000) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid year",
                data: null,
                errors: {
                    code: "INVALID_YEAR"
                },
                timestamp: new Date().toISOString()
            });
        }

        await prisma.$transaction((tx) =>
            initializeLeaveBalances(tx, {
                employeeIds: [req.employee.id],
                year
            })
        );

        const [balances, leaveTypes, pendingRequests] = await Promise.all([
            prisma.leaveBalance.findMany({
                where: {
                    emp_id: req.employee.id,
                    year
                },
                include: {
                    leavetype: true
                }
            }),
            prisma.leaveType.findMany({
                orderBy: {
                    leave_name: "asc"
                }
            }),
            prisma.leaveRequest.findMany({
                where: {
                    emp_id: req.employee.id,
                    status: "PENDING",
                    start_date: {
                        gte: new Date(`${year}-01-01T00:00:00.000Z`),
                        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`)
                    }
                },
                select: {
                    leave_id: true,
                    total_days: true
                }
            })
        ]);

        const pendingDaysByLeaveType = new Map();
        for (const request of pendingRequests) {
            pendingDaysByLeaveType.set(
                request.leave_id,
                (pendingDaysByLeaveType.get(request.leave_id) ?? 0) +
                    request.total_days
            );
        }

        const balancesWithRemainingDays = balances.map((balance) => {
            const daysPending = pendingDaysByLeaveType.get(balance.leave_id) ?? 0;
            const daysRemaining = balance.days_total - balance.days_used;
            return {
                ...balance,
                days_pending: daysPending,
                days_remaining: daysRemaining,
                days_available: daysRemaining - daysPending
            };
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave balances fetched successfully",
            data: {
                year,
                balances: balancesWithRemainingDays,
                leaveTypes
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching my leave balances:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch leave balances",
            data: null,
            errors: {
                code: "INTERNAL_SERVER_ERROR"
            },
            timestamp: new Date().toISOString()
        });
    }
});


/**
 * @openapi
 * /api/leave-balances/{id}:
 *   get:
 *     summary: Get an employee's leave balances
 *     tags:
 *       - Leave Balances
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Employee ID
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Leave balances successfully fetched
 */


// router.get("/:id",(req,res)=>{
//     const id = req.params.id;
//     res.json({
//         message:`Leave Balances for user ${id} fetched successfully!`
//     })
// });


router.get("/:id", async (req, res) => {
    try {
        if (req.employee.role !== "ADMIN") {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "Only Admin can view another employee's leave balances",
                data: null,
                errors: {
                    code: "FORBIDDEN"
                },
                timestamp: new Date().toISOString()
            });
        }

        const employeeId = Number(req.params.id);

        if (!Number.isInteger(employeeId) || employeeId <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid employee ID",
                data: null,
                errors: {
                    code: "INVALID_EMPLOYEE_ID"
                },
                timestamp: new Date().toISOString()
            });
        }

        const year = req.query.year
            ? Number(req.query.year)
            : new Date().getFullYear();

        if (!Number.isInteger(year) || year < 2000) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid year",
                data: null,
                errors: {
                    code: "INVALID_YEAR"
                },
                timestamp: new Date().toISOString()
            });
        }

        await prisma.$transaction((tx) =>
            initializeLeaveBalances(tx, {
                employeeIds: [employeeId],
                year
            })
        );

        const [balances, pendingRequests] = await Promise.all([
            prisma.leaveBalance.findMany({
                where: {
                    emp_id: employeeId,
                    year
                },
                include: {
                    leavetype: true
                }
            }),
            prisma.leaveRequest.findMany({
                where: {
                    emp_id: employeeId,
                    status: "PENDING",
                    start_date: {
                        gte: new Date(`${year}-01-01T00:00:00.000Z`),
                        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`)
                    }
                },
                select: {
                    leave_id: true,
                    total_days: true
                }
            })
        ]);

        const pendingDaysByLeaveType = new Map();
        for (const request of pendingRequests) {
            pendingDaysByLeaveType.set(
                request.leave_id,
                (pendingDaysByLeaveType.get(request.leave_id) ?? 0) +
                    request.total_days
            );
        }

        const balancesWithRemainingDays = balances.map((balance) => {
            const daysRemaining = balance.days_total - balance.days_used;
            const daysPending = pendingDaysByLeaveType.get(balance.leave_id) ?? 0;
            return {
                ...balance,
                days_pending: daysPending,
                days_remaining: daysRemaining,
                days_available: daysRemaining - daysPending
            };
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Employee leave balances fetched successfully",
            data: {
                employee_id: employeeId,
                year,
                balances: balancesWithRemainingDays
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching employee leave balances:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch employee leave balances",
            data: null,
            errors: {
                code: "INTERNAL_SERVER_ERROR"
            },
            timestamp: new Date().toISOString()
        });
    }
});




export default router;