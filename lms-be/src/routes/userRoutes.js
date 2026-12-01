import express from "express";
import { prisma } from "../config/prisma.js";
import { initializeLeaveBalances } from "../utils/leaveBalance.js";


import { randomBytes } from "node:crypto";

import {
    createAuth0User,
    deleteAuth0User,
    createPasswordSetupTicket
} from "../services/auth0ManagementService.js";

import {
    requireAdminAccess,
    requireAdminOrPrivilegedAccess
} from "../middleware/authorization.js";

const router = express.Router();

const EMPLOYEE_STATUS_ADMIN_ROLES = new Set([
    "SUPERADMIN",
    "SECONDARY_ADMIN",
    "ADMIN"
]);

async function hasActiveAdminLicense(employeeId) {
    const license = await prisma.adminLicense.findFirst({
        where: {
            employeeId,
            status: "ACTIVE",
            OR: [
                { expiresAt: null },
                { expiresAt: { gt: new Date() } }
            ]
        },
        select: { id: true }
    });

    return Boolean(license);
}

function sendEmployeeStatusPermissionError(res, message, code) {
    return res.status(403).json({
        status: "error",
        statusCode: 403,
        message,
        data: null,
        errors: { code },
        timestamp: new Date().toISOString()
    });
}

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Get the logged-in employee's profile
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: Profile successfully fetched
 */

router.get("/me", (req, res) => {
    try {
        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Profile successfully fetched!",
            data: {
                employee: {
                    id: req.employee.id,
                    emp_id: req.employee.emp_id,
                    name: req.employee.name,
                    email: req.employee.email,
                    department: req.employee.department,
                    role: req.employee.role,
                    joiningDate: req.employee.joiningDate
                }
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching employee:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch employee profile",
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
 * /api/users/{id}:
 *   get:
 *     summary: Get an employee's profile by ID
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Profile successfully fetched
 */



router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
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

        const employee = await prisma.employee.findUnique({
            where: {
                id: id
            }
        });

        if (!employee) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Employee not found",
                data: null,
                errors: {
                    code: "EMPLOYEE_NOT_FOUND"
                },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: "Profile successfully fetched!",
            data: {
                employee: {
                    id: employee.id,
                    emp_id: employee.emp_id,
                    name: employee.name,
                    email: employee.email,
                    department: employee.department,
                    role: employee.role,
                    joiningDate: employee.joiningDate
                }
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error fetching employee:", error);

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to fetch employee profile",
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
 * /api/users:
 *   get:
 *     summary: Get all employees' profiles
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: Employee profiles successfully fetched
 */



router.get("/", async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        emp_id: true,
        name: true,
        email: true,
        department: true,
        role: true,
        isActive: true,
        joiningDate: true
      }
    });

    res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Employees fetched successfully",
      data: {
        employees,
      },
      errors: null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching employees:", error);

    res.status(500).json({
      status: "error",
      statusCode: 500,
      message: "Failed to fetch employees",
      data: null,
      errors: {
        code: "EMPLOYEES_FETCH_FAILED",
      },
      timestamp: new Date().toISOString(),
    });
  }
});



/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Create a new employee
 *     description: Creates an employee record. Only admins are allowed to create employees.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:

 *               - emp_id
 *               - name
 *               - email
 *               - role
 *               - department
 *               - joiningDate
 *             properties:

 *               emp_id:
 *                 type: string
 *                 example: EMP005
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               department:
 *                 type: string
 *                 example: Engineering
 *               role:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *                 example: EMPLOYEE
 *               joiningDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-01"
 *     responses:
 *       201:
 *         description: Employee created successfully
 *       400:
 *         description: Missing or invalid required fields
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admins can create employees
 *       409:
 *         description: Employee ID, email, or Auth0 subject already exists
 *       500:
 *         description: Failed to create employee
 */




async function updateEmployeeActiveStatus(req, res, isActive) {
    const action = isActive ? "activate" : "deactivate";

    try {
       


        const employeeId = Number(req.params.id);
        if (!Number.isInteger(employeeId) || employeeId <= 0) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid employee ID",
                data: null,
                errors: { code: "INVALID_EMPLOYEE_ID" },
                timestamp: new Date().toISOString()
            });
        }

        if (!isActive && employeeId === req.employee.id) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "You cannot deactivate your own account",
                data: null,
                errors: { code: "CANNOT_DEACTIVATE_SELF" },
                timestamp: new Date().toISOString()
            });
        }

        const employee = await prisma.employee.findUnique({
            where: { id: employeeId }
        });
        if (!employee) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Employee not found",
                data: null,
                errors: { code: "EMPLOYEE_NOT_FOUND" },
                timestamp: new Date().toISOString()
            });
        }

        if (employee.isActive === isActive) {
            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: `Employee is already ${isActive ? "active" : "inactive"}`,
                data: { employee },
                errors: null,
                timestamp: new Date().toISOString()
            });
        }

        const update = await prisma.employee.updateMany({
            where: { id: employeeId, isActive: !isActive },
            data: { isActive }
        });
        const updatedEmployee = await prisma.employee.findUnique({
            where: { id: employeeId }
        });

        if (!updatedEmployee) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Employee not found",
                data: null,
                errors: { code: "EMPLOYEE_NOT_FOUND" },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(200).json({
            status: "success",
            statusCode: 200,
            message: update.count === 1
                ? `Employee ${isActive ? "activated" : "deactivated"} successfully`
                : `Employee is already ${updatedEmployee.isActive ? "active" : "inactive"}`,
            data: { employee: updatedEmployee },
            errors: null,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`Error attempting to ${action} employee:`, error);
        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: `Failed to ${action} employee`,
            data: null,
            errors: { code: `EMPLOYEE_${action.toUpperCase()}_FAILED` },
            timestamp: new Date().toISOString()
        });
    }
}

router.patch(
    "/:id/deactivate",
    requireAdminOrPrivilegedAccess,
    (req, res) => updateEmployeeActiveStatus(req, res, false)
);

router.patch(
    "/:id/activate",
    requireAdminOrPrivilegedAccess,
    (req, res) => updateEmployeeActiveStatus(req, res, true)
);
router.post("/", requireAdminAccess, async (req, res) => {
    let auth0User = null;
    let employeeCreated = false;

    try {
        

        // auth0sub is no longer accepted from the frontend.
        const {
            emp_id,
            name,
            email,
            department,
            role,
            joiningDate
        } = req.body;

        // Validate required fields
        if (
            typeof emp_id !== "string" || !emp_id.trim() ||
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof role !== "string" || !role.trim()
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Employee ID, name, email and role are required",
                data: null,
                errors: { code: "MISSING_REQUIRED_FIELDS" },
                timestamp: new Date().toISOString()
            });
        }

        // Normalise values
        const normalizedEmpId = emp_id.trim();
        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedRole = role.trim().toUpperCase();

        // Normal employee creation must not create privileged roles.
        const allowedRoles = ["ADMIN", "EMPLOYEE"];

        if (!allowedRoles.includes(normalizedRole)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Role must be ADMIN or EMPLOYEE",
                data: null,
                errors: { code: "INVALID_ROLE" },
                timestamp: new Date().toISOString()
            });
        }

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Invalid email address",
                data: null,
                errors: { code: "INVALID_EMAIL" },
                timestamp: new Date().toISOString()
            });
        }

        // Validate joining date
        let parsedJoiningDate = null;

        if (joiningDate) {
            if (
                typeof joiningDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)
            ) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Joining date must be in YYYY-MM-DD format",
                    data: null,
                    errors: { code: "INVALID_JOINING_DATE" },
                    timestamp: new Date().toISOString()
                });
            }

            parsedJoiningDate = new Date(`${joiningDate}T00:00:00.000Z`);

            if (
                Number.isNaN(parsedJoiningDate.getTime()) ||
                parsedJoiningDate.toISOString().slice(0, 10) !== joiningDate
            ) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid joining date",
                    data: null,
                    errors: { code: "INVALID_JOINING_DATE" },
                    timestamp: new Date().toISOString()
                });
            }
        }

        // Check for existing employee
        const existingEmployee = await prisma.employee.findFirst({
            where: {
                OR: [
                    { emp_id: normalizedEmpId },
                    { email: normalizedEmail }
                ]
            }
        });

        if (existingEmployee) {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "Employee ID or email already exists",
                data: null,
                errors: { code: "EMPLOYEE_ALREADY_EXISTS" },
                timestamp: new Date().toISOString()
            });
        }

        // Generate a strong temporary password.
        // The employee will set their own password using the setup link.
        const temporaryPassword =
            `${randomBytes(24).toString("base64url")}Aa1!`;

        // 1. Create user in Auth0
        auth0User = await createAuth0User({
            name: normalizedName,
            email: normalizedEmail,
            password: temporaryPassword
        });

        // 2. Save employee and initialize balances in one DB transaction
        const newEmployee = await prisma.$transaction(async (tx) => {
            const employee = await tx.employee.create({
                data: {
                    auth0sub: auth0User.user_id,
                    emp_id: normalizedEmpId,
                    name: normalizedName,
                    email: normalizedEmail,
                    department:
                        typeof department === "string"
                            ? department.trim() || null
                            : null,
                    role: normalizedRole,
                    joiningDate: parsedJoiningDate
                }
            });

            await initializeLeaveBalances(tx, {
                employeeIds: [employee.id]
            });

            return employee;
        });

        employeeCreated = true;

        // 3. Generate password setup link
        // If ticket generation fails, keep the employee account.
        let passwordSetupUrl = null;

        try {
            passwordSetupUrl = await createPasswordSetupTicket(
                auth0User.user_id
            );
        } catch (ticketError) {
            console.error(
                "Employee created, but password setup ticket failed:",
                ticketError.message
            );
        }

        return res.status(201).json({
            status: "success",
            statusCode: 201,
            message: passwordSetupUrl
                ? "Employee and Auth0 account created successfully"
                : "Employee created, but password setup link could not be generated",
            data: {
                employee: newEmployee,
                passwordSetupUrl
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error creating employee:", error);

        // If Auth0 creation succeeded but database creation failed,
        // attempt to remove the newly created Auth0 account.
        if (auth0User?.user_id && !employeeCreated) {
            try {
                await deleteAuth0User(auth0User.user_id);
                console.log("Cleaned up Auth0 user after database failure");
            } catch (cleanupError) {
                console.error(
                    "IMPORTANT: Could not clean up Auth0 user:",
                    cleanupError.message
                );
            }
        }

        if (error.code === "P2002" || error.status === 409) {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "An employee or Auth0 account with these details already exists",
                data: null,
                errors: { code: "EMPLOYEE_ALREADY_EXISTS" },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to create employee",
            data: null,
            errors: { code: "EMPLOYEE_CREATION_FAILED" },
            timestamp: new Date().toISOString()
        });
    }
});



export default router;