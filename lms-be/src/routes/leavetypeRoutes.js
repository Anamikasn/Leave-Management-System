import express from "express";
import { prisma } from "../config/prisma.js";

const router = express.Router();


/**
 * @openapi
 * /api/leave-types:
 *   get:
 *     summary: Get all available leave types
 *     tags:
 *       - Leave Types
 *     responses:
 *       200:
 *         description: Leave types successfully fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Leave types fetched successfully
 *                 leaveTypes:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       leave_name:
 *                         type: string
 *                         example: Casual Leave
 *                       description:
 *                         type: string
 *                         example: Leave for personal purposes
 *                       default_days:
 *                         type: integer
 *                         example: 12
 *                       is_paid:
 *                         type: boolean
 *                         example: true
 *       500:
 *         description: Internal server error
 */

router.get("/", async (req, res) => {
    try {
        const leaveTypes = await prisma.leaveType.findMany({
            orderBy: {
                id: "asc"
            }
        });

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Leave types fetched successfully",
            data: {
                leaveTypes
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching leave types:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch leave types",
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
 * /api/leave-types:
 *   post:
 *     summary: Create a new leave type
 *     description: Creates a new leave type. Only admins are allowed to create leave types.
 *     tags:
 *       - Leave Types
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - leave_name
 *               - description
 *               - default_days
 *               - is_paid
 *             properties:
 *               leave_name:
 *                 type: string
 *                 example: Casual Leave
 *               description:
 *                 type: string
 *                 example: Leave for personal reasons
 *               default_days:
 *                 type: integer
 *                 minimum: 1
 *                 example: 12
 *               is_paid:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Leave type created successfully
 *       400:
 *         description: Missing or invalid required fields
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - only admins can create leave types
 *       409:
 *         description: Leave type already exists
 *       500:
 *         description: Failed to create leave type
 */

router.post("/", async (req, res) => {
    try {
        // Only admins can create leave types
        if (req.employee.role?.toUpperCase() !== "ADMIN") {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "Only admins can create leave types",
                data: null,
                errors: {
                    code: "FORBIDDEN"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Get details from request body
        const { leave_name, description, default_days, is_paid } = req.body;

        // Validate required fields
        if (
            !leave_name ||
            default_days === undefined ||
            typeof is_paid !== "boolean"
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Leave name, default days, and paid status are required",
                data: null,
                errors: {
                    code: "MISSING_REQUIRED_FIELDS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validate default days
        if (
            !Number.isInteger(default_days) ||
            default_days <= 0
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Default days must be a positive integer",
                data: null,
                errors: {
                    code: "INVALID_DEFAULT_DAYS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check whether the leave type already exists
        const existingLeaveType = await prisma.leaveType.findUnique({
            where: {
                leave_name: leave_name.trim()
            }
        });

        if (existingLeaveType) {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "Leave type already exists",
                data: null,
                errors: {
                    code: "LEAVE_TYPE_ALREADY_EXISTS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Create new leave type
        const newLeaveType = await prisma.leaveType.create({
            data: {
                leave_name: leave_name.trim(),
                description,
                default_days,
                is_paid
            }
        });

        return res.status(201).json({
            status: "success",
            statusCode: 201,
            message: "Leave type created successfully",
            data: {
                leaveType: newLeaveType
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error creating leave type:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to create leave type",
            data: null,
            errors: {
                code: "LEAVE_TYPE_CREATION_FAILED"
            },
            timestamp: new Date().toISOString()
        });
    }
});


export default router;