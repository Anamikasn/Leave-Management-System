import express from "express";
import { prisma } from "../config/prisma.js";
import { initializeLeaveBalances } from "../utils/leaveBalance.js";
import { requireAdminOrPrivilegedAccess } from "../middleware/authorization.js";

const router = express.Router();

function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function calculateWorkingDays(startDate, endDate) {
    let totalDays = 0;
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        const day = currentDate.getUTCDay();

        if (day !== 0 && day !== 6) {
            totalDays++;
        }

        currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    return totalDays;
}

/**
 * @openapi
 * /api/leave-requests/me:
 *   get:
 *     summary: Get the logged-in employee's leave requests
 *     tags:
 *       - Leave Requests
 *     responses:
 *       200:
 *         description: Leave requests successfully fetched
 */


// router.get("/me",(req,res)=>{
//     const status = req.query.status;
//     res.json({
//         message:"Employee's leave requests successfully fetched!",
//         status: status
//     });

// });

router.get("/me", async (req, res) => {
    try {
        const leaveRequests = await prisma.leaveRequest.findMany({
            where: {
                emp_id: req.employee.id
            },
            include: {
                leaveType: true
            },
            orderBy: {
                start_date: "desc"
            }
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave requests fetched successfully!",
            data: {
                leaveRequests: leaveRequests
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching leave requests:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch leave requests",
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
 * /api/leave-requests/me:
 *   post:
 *     summary: Create a new leave request
 *     tags:
 *       - Leave Requests
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - leave_id
 *               - start_date
 *               - end_date
 *               - reason
 *             properties:
 *               leave_id:
 *                 type: integer
 *               start_date:
 *                 type: string
 *                 format: date
 *               end_date:
 *                 type: string
 *                 format: date
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Leave request successfully created
 */


// router.post("/me",(req,res)=>{
//     const data = req.body;
//     res.json({
//         message:"Leave request successfully created!",
//         data: data
//     })
// });



router.post("/me", async (req, res) => {
    try {
        const { leave_id, start_date, end_date, reason } = req.body;

        if (!leave_id || !start_date || !end_date || !reason) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Leave type, start date, end date and reason are required",
                data: null,
                errors: {
                    code: "MISSING_REQUIRED_FIELDS"
                },
                timestamp: new Date().toISOString()
            });
        }

        const leaveId = Number(leave_id);

        if (!Number.isInteger(leaveId) || leaveId <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave type ID",
                data: null,
                errors: {
                    code: "INVALID_LEAVE_TYPE_ID"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validate date format
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(start_date) || !datePattern.test(end_date)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Dates must be in YYYY-MM-DD format",
                data: null,
                errors: {
                    code: "INVALID_DATE_FORMAT"
                },
                timestamp: new Date().toISOString()
            });
        }

        const startDate = new Date(`${start_date}T00:00:00.000Z`);
        const endDate = new Date(`${end_date}T00:00:00.000Z`);

        // Check that dates are valid calendar dates
        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate.toISOString().slice(0, 10) !== start_date ||
            endDate.toISOString().slice(0, 10) !== end_date
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid date",
                data: null,
                errors: {
                    code: "INVALID_DATE"
                },
                timestamp: new Date().toISOString()
            });
        }

        if (startDate > endDate) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Start date cannot be after end date",
                data: null,
                errors: {
                    code: "INVALID_DATE_RANGE"
                },
                timestamp: new Date().toISOString()
            });
        }

        const totalDays = calculateWorkingDays(startDate, endDate);

        if (totalDays === 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "The selected date range contains no working days",
                data: null,
                errors: {
                    code: "NO_WORKING_DAYS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check that the requested leave type exists
        const leaveType = await prisma.leaveType.findUnique({
            where: {
                id: leaveId
            }
        });

        if (!leaveType) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Leave type not found",
                data: null,
                errors: {
                    code: "LEAVE_TYPE_NOT_FOUND"
                },
                timestamp: new Date().toISOString()
            });
        }

        const year = startDate.getUTCFullYear();

        await prisma.$transaction((tx) =>
            initializeLeaveBalances(tx, {
                employeeIds: [req.employee.id],
                leaveTypeIds: [leaveId],
                year
            })
        );

        const leaveRequest = await prisma.$transaction(async (tx) => {
            const balanceLock = await tx.leaveBalance.updateMany({
                where: {
                    emp_id: req.employee.id,
                    leave_id: leaveId,
                    year: year
                    
                },
                data: {
                    days_total: { increment: 0 }
                }
            });

            if (balanceLock.count !== 1) {
                throw Object.assign(new Error("No leave balance found for this leave type and year"), {
                    statusCode: 400,
                    code: "NO_LEAVE_BALANCE"
                });
            }

            const balance = await tx.leaveBalance.findUnique({
                where: {
                    emp_id_leave_id_year: {
                        emp_id: req.employee.id,
                        leave_id: leaveId,
                        year
                    }
                }
            });

            if (!balance) {
                throw Object.assign(new Error("No leave balance found for this leave type and year"), {
                    statusCode: 400,
                    code: "NO_LEAVE_BALANCE"
                });
            }

            const pendingRequests = await tx.leaveRequest.aggregate({
                where: {
                    emp_id: req.employee.id,
                    leave_id: leaveId,
                    status: "PENDING",
                    start_date: {
                        gte: new Date(`${year}-01-01T00:00:00.000Z`),
                        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`)
                    }
                },
                _sum: {
                    total_days: true
                }
            });

            const pendingDays = pendingRequests._sum.total_days || 0;
            const remainingDays = balance.days_total - balance.days_used - pendingDays;

            if (totalDays > remainingDays) {
                throw Object.assign(
                    new Error(
                        `You have only ${remainingDays} ${leaveType.leave_name} days remaining. You cannot apply for ${totalDays} days.`
                    ),
                    {
                        statusCode: 400,
                        code: "INSUFFICIENT_LEAVE_BALANCE",
                        remainingDays
                    }
                );
            }

            return tx.leaveRequest.create({
                data: {
                    emp_id: req.employee.id,
                    leave_id: leaveId,
                    total_days: totalDays,
                    start_date: startDate,
                    end_date: endDate,
                    reason,
                    status: "PENDING"
                },
                include: {
                    leaveType: true
                }
            });
        });

        return res.status(201).json({
            status: "success",
            statusCode: 201,
            message: "Leave request submitted successfully",
            data: {
                leaveRequest
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error creating leave request:", error);

        if (error.statusCode === 400) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: error.message,
                data: null,
                errors: {
                    code: error.code,
                    remaining_days: error.remainingDays
                },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to submit leave request",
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
 * /api/leave-requests/{id}/edit:
 *   patch:
 *     summary: Edit a pending leave request
 *     tags:
 *       - Leave Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - leave_id
 *               - start_date
 *               - end_date
 *               - reason
 *             properties:
 *               leave_id:
 *                 type: integer
 *               start_date:
 *                 type: string
 *                 example: "2026-12-10"
 *               end_date:
 *                 type: string
 *                 example: "2026-12-12"
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Leave request updated successfully
 */
router.patch("/:id/edit", async (req, res) => {
    try {
        const requestId = Number(req.params.id);
        const employeeId = req.employee.id;

        const { leave_id, start_date, end_date, reason } = req.body;

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave request ID",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        if (!Number.isInteger(Number(leave_id)) || Number(leave_id) <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Valid leave type is required",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        if (
            !isValidDateString(start_date) ||
            !isValidDateString(end_date) ||
            start_date > end_date
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Please provide valid start and end dates",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        if (typeof reason !== "string" || !reason.trim()) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Reason is required",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        const leaveTypeId = Number(leave_id);
        const parsedStartDate = new Date(`${start_date}T00:00:00.000Z`);
        const parsedEndDate = new Date(`${end_date}T00:00:00.000Z`);
        const totalDays = calculateWorkingDays(parsedStartDate, parsedEndDate);

        if (totalDays === 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "The selected date range contains no working days",
                data: null,
                errors: {
                    code: "NO_WORKING_DAYS"
                },
                timestamp: new Date().toISOString()
            });
        }

        const year = Number(start_date.slice(0, 4));

        const updatedRequest = await prisma.$transaction(async (tx) => {
            const existingRequest = await tx.leaveRequest.findUnique({
                where: { id: requestId }
            });

            if (!existingRequest) {
                throw Object.assign(new Error("Leave request not found"), {
                    statusCode: 404
                });
            }

            if (existingRequest.emp_id !== employeeId) {
                throw Object.assign(new Error("Leave request not found"), {
                    statusCode: 404
                });
            }

            if (existingRequest.status !== "PENDING") {
                throw Object.assign(
                    new Error("Only pending leave requests can be edited"),
                    { statusCode: 409 }
                );
            }

            const leaveType = await tx.leaveType.findUnique({
                where: { id: leaveTypeId }
            });

            if (!leaveType) {
                const error = new Error("Leave type not found");
                error.statusCode = 404;
                throw error;
            }

            // Find the balance for the selected leave type and year.
            const balanceKey = {
                emp_id_leave_id_year: {
                    emp_id: employeeId,
                    leave_id: leaveTypeId,
                    year
                }
            };

            // Lock/update the balance row before checking pending requests.
            await tx.leaveBalance.updateMany({
                where: {
                    emp_id: employeeId,
                    leave_id: leaveTypeId,
                    year
                },
                data: {
                    days_total: { increment: 0 }
                }
            });

            const balance = await tx.leaveBalance.findUnique({
                where: balanceKey
            });

            if (!balance) {
                const error = new Error(
                    "Leave balance not found for the selected leave type and year"
                );
                error.statusCode = 400;
                throw error;
            }

            const pendingRequests = await tx.leaveRequest.aggregate({
                where: {
                    emp_id: employeeId,
                    leave_id: leaveTypeId,
                    status: "PENDING",
                    start_date: {
                        gte: new Date(`${year}-01-01T00:00:00.000Z`),
                        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`)
                    },
                    id: {
                        not: requestId
                    }
                },
                _sum: {
                    total_days: true
                }
            });

            const pendingDays = pendingRequests._sum.total_days || 0;

            const remainingDays =
                balance.days_total -
                balance.days_used -
                pendingDays;

            if (totalDays > remainingDays) {
                const error = new Error(
                    `Insufficient leave balance. Only ${remainingDays} day(s) available`
                );
                error.statusCode = 400;
                throw error;
            }

            return await tx.leaveRequest.update({
                where: { id: requestId },
                data: {
                    leave_id: leaveTypeId,
                    start_date: new Date(`${start_date}T00:00:00.000Z`),
                    end_date: new Date(`${end_date}T00:00:00.000Z`),
                    total_days: totalDays,
                    reason: reason.trim()
                },
                include: {
                    leaveType: true
                }
            });
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave request updated successfully",
            data: { leaveRequest: updatedRequest },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error editing leave request:", error);

        return res.status(error.statusCode || 500).json({
            status: "error",
            statusCode: error.statusCode || 500,
            message: error.message || "Failed to edit leave request",
            data: null,
            errors: null,
            timestamp: new Date().toISOString()
        });
    }
});


/**
 * @openapi
 * /api/leave-requests/{id}/cancel:
 *   patch:
 *     summary: Cancel a pending leave request
 *     tags:
 *       - Leave Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Leave request cancelled successfully
 */
router.patch("/:id/cancel", async (req, res) => {
    try {
        const requestId = Number(req.params.id);
        const employeeId = req.employee.id;

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave request ID",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        const result = await prisma.leaveRequest.updateMany({
            where: {
                id: requestId,
                emp_id: employeeId,
                status: "PENDING"
            },
            data: {
                status: "CANCELLED"
            }
        });

        if (result.count === 0) {
            const existingRequest = await prisma.leaveRequest.findUnique({
                where: { id: requestId },
                select: { emp_id: true, status: true }
            });

            if (!existingRequest || existingRequest.emp_id !== employeeId) {
                return res.status(404).json({
                    status: "error",
                    statusCode: 404,
                    message: "Leave request not found",
                    data: null,
                    errors: null,
                    timestamp: new Date().toISOString()
                });
            }

            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "Only pending leave requests can be cancelled",
                data: null,
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        const cancelledRequest = await prisma.leaveRequest.findUnique({
            where: { id: requestId },
            include: {
                leaveType: true
            }
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave request cancelled successfully",
            data: { leaveRequest: cancelledRequest },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error cancelling leave request:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to cancel leave request",
            data: null,
            errors: null,
            timestamp: new Date().toISOString()
        });
    }
});


/**
 * @openapi
 * /api/leave-requests:
 *   get:
 *     summary: Get all leave requests of all statuses
 *     tags:
 *       - Leave Requests
 *     responses:
 *       200:
 *         description: Leave requests successfully fetched
 */

// router.get("/",(req,res)=>{
//     const status = req.query.status;
//     res.json({
//         message:"All leave requests fetched successfully!",
//         status: status
//     });
// });

router.get("/", async (req, res) => {
    try {
        if (!["SUPERADMIN", "SECONDARY_ADMIN", "ADMIN"].includes(req.employee.role?.toUpperCase())) {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "Only Admin can view all leave requests",
                data: null,
                errors: {
                    code: "FORBIDDEN"
                },
                timestamp: new Date().toISOString()
            });
        }

        const { status } = req.query;

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave request status",
                data: null,
                errors: {
                    code: "INVALID_LEAVE_REQUEST_STATUS"
                },
                timestamp: new Date().toISOString()
            });
        }

        const leaveRequests = await prisma.leaveRequest.findMany({
            where: status ? { status } : {},
            include: {
                leaveType: true,
                employee: true
            },
            orderBy: {
                start_date: "desc"
            }
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "All leave requests fetched successfully",
            data: {
                leaveRequests
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching all leave requests:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch leave requests",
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
 * /api/leave-requests/{id}:
 *   get:
 *     summary: Get a specific leave request by ID
 *     tags:
 *       - Leave Requests
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Leave request successfully fetched
 */


// router.get("/:id",(req,res)=>{
//     const id = req.params.id;
//     res.json({
//         message: `Leave request ${id} fetched successfully!`,
//         id: id
//     });
// });

router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validate leave request ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave request ID",
                data: null,
                errors: {
                    code: "INVALID_LEAVE_REQUEST_ID"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Fetch the specific leave request
        const leaveRequest = await prisma.leaveRequest.findUnique({
            where: {
                id: id
            },
            include: {
                leaveType: true,
                employee: true
            }
        });

        // Check whether the leave request exists
        if (!leaveRequest) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Leave request not found",
                data: null,
                errors: {
                    code: "LEAVE_REQUEST_NOT_FOUND"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Employees can only view their own requests
        if (
            !["SUPERADMIN", "SECONDARY_ADMIN", "ADMIN"].includes(req.employee.role?.toUpperCase()) &&
            leaveRequest.emp_id !== req.employee.id
        ) {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "You cannot view another employee's leave request",
                data: null,
                errors: {
                    code: "FORBIDDEN"
                },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave request fetched successfully",
            data: {
                leaveRequest
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching leave request:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch leave request",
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
 * /api/leave-requests/{id}/status:
 *   patch:
 *     summary: Update the status of a specific leave request
 *     tags:
 *       - Leave Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the leave request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - APPROVED
 *                   - REJECTED
 *                 example: APPROVED
 *               comments:
 *                 type: string
 *                 example: Leave approved
 *     responses:
 *       200:
 *         description: Leave request status successfully updated
 *       400:
 *         description: Invalid request ID or status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admins can update the status
 *       404:
 *         description: Leave request not found
 *       500:
 *         description: Internal server error
 */




router.patch("/:id/status",requireAdminOrPrivilegedAccess, async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid leave request ID",
                data: null,
                errors: {
                    code: "INVALID_LEAVE_REQUEST_ID"
                },
                timestamp: new Date().toISOString()
            });
        }

        // const adminRoles = new Set(["SUPERADMIN", "SECONDARY_ADMIN", "ADMIN"]);
        // if (!req.employee || !adminRoles.has(req.employee.role?.toUpperCase())) {
        //     return res.status(403).json({
        //         status: "error",
        //         statusCode: 403,
        //         message: "Only administrators can update leave request status",
        //         data: null,
        //         errors: { code: "FORBIDDEN" },
        //         timestamp: new Date().toISOString()
        //     });
        // }

        const { status: rawStatus, comments: rawComments } = req.body ?? {};
        const status =
            typeof rawStatus === "string" ? rawStatus.toUpperCase() : "";
        const comments =
            typeof rawComments === "string" ? rawComments.trim() : rawComments;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Status must be APPROVED or REJECTED",
                data: null,
                errors: { code: "INVALID_STATUS" },
                timestamp: new Date().toISOString()
            });
        }

        if (
            (rawComments !== undefined && rawComments !== null && typeof rawComments !== "string") ||
            (status === "REJECTED" && !comments)
        ) {
            const rejectionReasonRequired = status === "REJECTED" && !comments;
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: rejectionReasonRequired
                    ? "A rejection reason is required"
                    : "Comments must be a string",
                data: null,
                errors: {
                    code: rejectionReasonRequired
                        ? "REJECTION_REASON_REQUIRED"
                        : "INVALID_COMMENTS"
                },
                timestamp: new Date().toISOString()
            });
        }

        const updatedRequest = await prisma.$transaction(async (tx) => {
            const existingRequest = await tx.leaveRequest.findUnique({
                where: { id },
                include: {
                    employee: true,
                    leaveType: true
                }
            });

            if (!existingRequest) {
                throw Object.assign(new Error("Leave request not found"), {
                    statusCode: 404,
                    code: "LEAVE_REQUEST_NOT_FOUND"
                });
            }

            if (!["PENDING", "APPROVED", "REJECTED"].includes(existingRequest.status)) {
                throw Object.assign(
                    new Error(`A ${existingRequest.status.toLowerCase()} leave request cannot be changed`),
                    {
                        statusCode: 409,
                        code: "INVALID_STATUS_TRANSITION"
                    }
                );
            }

            const requestDays = existingRequest.total_days;
            if (!Number.isInteger(requestDays) || requestDays <= 0) {
                throw Object.assign(
                    new Error("The leave request has an invalid number of days"),
                    {
                        statusCode: 400,
                        code: "INVALID_REQUESTED_DAYS"
                    }
                );
            }

            const year = existingRequest.start_date.getUTCFullYear();
            const balanceKey = {
                emp_id_leave_id_year: {
                    emp_id: existingRequest.emp_id,
                    leave_id: existingRequest.leave_id,
                    year
                }
            };

            if (status === "APPROVED" && existingRequest.status !== "APPROVED") {
                const balance = await tx.leaveBalance.findUnique({
                    where: balanceKey
                });

                if (!balance) {
                    throw Object.assign(
                        new Error(`No leave balance exists for this employee and leave type in ${year}`),
                        {
                            statusCode: 404,
                            code: "NO_LEAVE_BALANCE"
                        }
                    );
                }

                const availableDays = balance.days_total - balance.days_used;
                if (availableDays < requestDays) {
                    throw Object.assign(
                        new Error(
                            `Cannot approve this request: ${requestDays} days requested, ${availableDays} days available.`
                        ),
                        {
                            statusCode: 409,
                            code: "INSUFFICIENT_LEAVE_BALANCE",
                            requestedDays: requestDays,
                            availableDays
                        }
                    );
                }

                const deduction = await tx.leaveBalance.updateMany({
                    where: {
                        id: balance.id,
                        days_total: balance.days_total,
                        days_used: { lte: balance.days_total - requestDays }
                    },
                    data: {
                        days_used: { increment: requestDays }
                    }
                });

                if (deduction.count !== 1) {
                    const latestBalance = await tx.leaveBalance.findUnique({
                        where: { id: balance.id }
                    });
                    const latestAvailableDays = latestBalance
                        ? latestBalance.days_total - latestBalance.days_used
                        : 0;
                    throw Object.assign(
                        new Error(
                            `Cannot approve this request: ${requestDays} days requested, ${latestAvailableDays} days available.`
                        ),
                        {
                            statusCode: latestBalance ? 409 : 404,
                            code: latestBalance
                                ? "INSUFFICIENT_LEAVE_BALANCE"
                                : "NO_LEAVE_BALANCE",
                            requestedDays: requestDays,
                            availableDays: latestAvailableDays
                        }
                    );
                }
            } else if (
                status === "REJECTED" &&
                existingRequest.status === "APPROVED"
            ) {
                const balance = await tx.leaveBalance.findUnique({
                    where: balanceKey
                });

                if (!balance) {
                    throw Object.assign(
                        new Error(`No leave balance exists for this employee and leave type in ${year}`),
                        {
                            statusCode: 404,
                            code: "NO_LEAVE_BALANCE"
                        }
                    );
                }

                const restoration = await tx.leaveBalance.updateMany({
                    where: {
                        id: balance.id,
                        days_total: balance.days_total,
                        days_used: { gte: requestDays }
                    },
                    data: {
                        days_used: { decrement: requestDays }
                    }
                });

                if (restoration.count !== 1) {
                    throw Object.assign(
                        new Error("The leave balance cannot be restored because its used-day total is inconsistent"),
                        {
                            statusCode: 409,
                            code: "LEAVE_BALANCE_CONFLICT"
                        }
                    );
                }
            }

            const statusUpdate = await tx.leaveRequest.updateMany({
                where: {
                    id,
                    status: existingRequest.status
                },
                data: {
                    status,
                    manager_id: req.employee.id,
                    actionDate: new Date(),
                    comments: comments === undefined
                        ? existingRequest.comments
                        : comments || null
                }
            });

            if (statusUpdate.count !== 1) {
                throw Object.assign(
                    new Error("The leave request changed while being updated; refresh and try again"),
                    {
                        statusCode: 409,
                        code: "LEAVE_REQUEST_STATUS_CONFLICT"
                    }
                );
            }

            return tx.leaveRequest.findUnique({
                where: { id },
                include: {
                    employee: true,
                    leaveType: true
                }
            });
        }, { isolationLevel: "ReadCommitted" });

        // 8. Send updated request to frontend
        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave request status updated successfully",
            data: {
                leaveRequest: updatedRequest
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        if (error.code === "P2034") {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "The leave request or balance changed concurrently; refresh and try again",
                data: null,
                errors: { code: "LEAVE_REQUEST_STATUS_CONFLICT" },
                timestamp: new Date().toISOString()
            });
        }

        if (error.statusCode && error.statusCode < 500) {
            return res.status(error.statusCode).json({
                status: "error",
                statusCode: error.statusCode,
                message: error.message,
                data: null,
                errors: {
                    code: error.code,
                    ...(error.requestedDays !== undefined
                        ? { requested_days: error.requestedDays }
                        : {}),
                    ...(error.availableDays !== undefined
                        ? { available_days: error.availableDays }
                        : {})
                },
                timestamp: new Date().toISOString()
            });
        }

        console.error("Unexpected error updating leave request status:", error);
        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to update leave request status due to an unexpected server error",
            data: null,
            errors: {
                code: "INTERNAL_SERVER_ERROR"
            },
            timestamp: new Date().toISOString()
        });
    }
});




export default router;