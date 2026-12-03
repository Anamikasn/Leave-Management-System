import express from "express";
import { prisma } from "../config/prisma.js";
import { initializeLeaveBalances } from "../utils/leaveBalance.js";


import { randomBytes } from "node:crypto";

import {
    createAuth0User,
    deleteAuth0User,
    createPasswordSetupTicket
} from "../services/auth0ManagementService.js";

// import {
//     requireAdminAccess,
//     requireAdminOrPrivilegedAccess
// } from "../middleware/authorization.js";

import {
    requireAdminOrPrivilegedAccess,
    allowRoles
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
 *                 enum: [ADMIN, EMPLOYEE, SECONDARY_ADMIN]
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

/**
 * @openapi
 * /api/users/{id}/role:
 *   patch:
 *     summary: Change an employee's role
 *     description: >
 *       SUPERADMIN can promote or demote employees across all roles.
 *       SECONDARY_ADMIN can only promote EMPLOYEE to ADMIN.
 *       Administrators cannot change their own roles.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Employee database ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum:
 *                   - EMPLOYEE
 *                   - ADMIN
 *                   - SECONDARY_ADMIN
 *                   - SUPERADMIN
 *                 example: ADMIN
 *     responses:
 *       200:
 *         description: Employee role updated successfully
 *       400:
 *         description: Invalid employee ID, invalid role, or role unchanged
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Role change not permitted
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Failed to update employee role
 */

// Change an employee's role.
router.patch(
    "/:id/role",
    allowRoles("SUPERADMIN", "SECONDARY_ADMIN"),
    async (req, res) => {
        try {
            const employeeId = Number(req.params.id);
            const { role: newRole } = req.body;

            const validRoles = [
                "EMPLOYEE",
                "ADMIN",
                "SECONDARY_ADMIN",
                "SUPERADMIN"
            ];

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

            if (!validRoles.includes(newRole)) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid role",
                    data: null,
                    errors: { code: "INVALID_ROLE" },
                    timestamp: new Date().toISOString()
                });
            }

            // Prevent administrators from changing their own role.
            if (employeeId === req.employee.id) {
                return res.status(403).json({
                    status: "error",
                    statusCode: 403,
                    message: "You cannot change your own role.",
                    data: null,
                    errors: { code: "CANNOT_CHANGE_OWN_ROLE" },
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

            // SUPERADMIN can change roles in either direction.
            if (req.employee.role === "SECONDARY_ADMIN") {
                // SECONDARY_ADMIN can only promote EMPLOYEE to ADMIN.
                if (
                    employee.role !== "EMPLOYEE" ||
                    newRole !== "ADMIN"
                ) {
                    return res.status(403).json({
                        status: "error",
                        statusCode: 403,
                        message: "Secondary Admins can only promote Employees to Admin.",
                        data: null,
                        errors: { code: "ROLE_CHANGE_NOT_ALLOWED" },
                        timestamp: new Date().toISOString()
                    });
                }
            }

            if (employee.role === newRole) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Employee already has this role.",
                    data: null,
                    errors: { code: "ROLE_UNCHANGED" },
                    timestamp: new Date().toISOString()
                });
            }

            const updatedEmployee = await prisma.employee.update({
                where: { id: employeeId },
                data: { role: newRole },
                select: {
                    id: true,
                    emp_id: true,
                    name: true,
                    email: true,
                    department: true,
                    role: true,
                    isActive: true
                }
            });

            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: "Employee role updated successfully",
                data: { employee: updatedEmployee },
                errors: null,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error("Error updating employee role:", error);

            return res.status(500).json({
                status: "error",
                statusCode: 500,
                message: "Failed to update employee role",
                data: null,
                errors: { code: "ROLE_UPDATE_FAILED" },
                timestamp: new Date().toISOString()
            });
        }
    }
);

/**
 * @openapi
 * /api/users/{id}/deactivate:
 *   patch:
 *     summary: Deactivate an employee
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Employee database ID
 *     responses:
 *       200:
 *         description: Employee deactivated successfully
 *       400:
 *         description: Invalid ID or attempting to deactivate own account
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permission
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Failed to deactivate employee
 */

router.patch(
    "/:id/deactivate",
    requireAdminOrPrivilegedAccess,
    (req, res) => updateEmployeeActiveStatus(req, res, false)
);

/**
 * @openapi
 * /api/users/{id}/activate:
 *   patch:
 *     summary: Activate an employee
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Employee database ID
 *     responses:
 *       200:
 *         description: Employee activated successfully
 *       400:
 *         description: Invalid employee ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permission
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Failed to activate employee
 */

router.patch(
    "/:id/activate",
    requireAdminOrPrivilegedAccess,
    (req, res) => updateEmployeeActiveStatus(req, res, true)
);

/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Create a new employee
 *     description: >
 *       SUPERADMIN can create EMPLOYEE, ADMIN, or SECONDARY_ADMIN.
 *       SECONDARY_ADMIN can create EMPLOYEE or ADMIN.
 *       ADMIN with an active licence can create EMPLOYEE or ADMIN.
 *       SUPERADMIN cannot be created directly through this endpoint.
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
 *                 enum:
 *                   - EMPLOYEE
 *                   - ADMIN
 *                   - SECONDARY_ADMIN
 *                 example: EMPLOYEE
 *               joiningDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-01"
 *     responses:
 *       201:
 *         description: Employee and Auth0 account created successfully
 *       400:
 *         description: Missing or invalid employee details
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permission to assign the requested role
 *       409:
 *         description: Employee ID or email already exists
 *       500:
 *         description: Failed to create employee
 */

router.post("/", requireAdminOrPrivilegedAccess, async (req, res) => {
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
        // Role assignment depends on the logged-in administrator.
        let allowedRoles = ["EMPLOYEE", "ADMIN"];

        if (req.employee.role === "SUPERADMIN") {
            allowedRoles = ["EMPLOYEE", "ADMIN", "SECONDARY_ADMIN"];
        }

        if (!allowedRoles.includes(normalizedRole)) {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "You are not allowed to assign this role.",
                data: null,
                errors: { code: "ROLE_ASSIGNMENT_NOT_ALLOWED" },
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

        console.log("Password setup configuration:", {
    domainLoaded: !!process.env.AUTH0_DOMAIN,
    clientIdLoaded: !!process.env.AUTH0_CLIENT_ID,
    connectionLoaded: !!process.env.AUTH0_DB_CONNECTION
});

        
        // 1. Generate a strong temporary password.
        // The employee will set their own password through Auth0.
        const temporaryPassword =
            `${randomBytes(24).toString("base64url")}Aa1!`;

        // 2. Create the user in Auth0.
        auth0User = await createAuth0User({
            name: normalizedName,
            email: normalizedEmail,
            password: temporaryPassword
        });

        // 3. Save employee and initialize leave balances.
        // Declare newEmployee outside the transaction callback so
        // it can also be used in the response below.
        let newEmployee = null;

        newEmployee = await prisma.$transaction(async (tx) => {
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

        // The employee now exists in the database.
        employeeCreated = true;

        // 4. Ask Auth0 to send the password setup email.
        // If email sending fails, keep the employee account.
        let passwordSetupEmailSent = false;

        try {
            const auth0Domain = process.env.AUTH0_DOMAIN
                ?.replace(/^https?:\/\//, "")
                .replace(/\/$/, "");

            if (!auth0Domain || !process.env.AUTH0_CLIENT_ID) {
                throw new Error(
                    "AUTH0_DOMAIN or AUTH0_CLIENT_ID is missing"
                );
            }

            const response = await fetch(
                `https://${auth0Domain}/dbconnections/change_password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        client_id: process.env.AUTH0_CLIENT_ID,
                        email: normalizedEmail,
                        connection:
                            process.env.AUTH0_DB_CONNECTION ||
                            "Username-Password-Authentication"
                    })
                }
            );

            if (!response.ok) {
                const errorDetails = await response.text();

                throw new Error(
                    `Auth0 returned ${response.status}: ${errorDetails}`
                );
            }

            passwordSetupEmailSent = true;

        } catch (emailError) {
            console.error(
                "Employee created, but password setup email failed:",
                emailError.message
            );
        }

        // 5. Return the result.
        return res.status(201).json({
            status: "success",
            statusCode: 201,
            message: passwordSetupEmailSent
                ? "Employee created successfully. Password setup email sent."
                : "Employee created successfully, but password setup email could not be sent.",
            data: {
                employee: newEmployee,
                passwordSetupEmailSent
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