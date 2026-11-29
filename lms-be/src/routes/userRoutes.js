import express from "express";
import { prisma } from "../config/prisma.js";

const router = express.Router();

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

// router.get("/:id",(req,res)=>{
//     const id = req.params.id;
//     res.json({
//        message : `Profile of the user ${id} fetched successfully!`,
//        employee: {
//                 id: req.employee.id,
//                 emp_id: req.employee.emp_id,
//                 name: req.employee.name,
//                 email: req.employee.email,
//                 department: req.employee.department,
//                 role: req.employee.role,
//                 joiningDate: req.employee.joiningDate
//             }
//     });
// });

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
    const employees = await prisma.employee.findMany();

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
 *               - auth0sub
 *               - emp_id
 *               - name
 *               - email
 *               - role
 *             properties:
 *               auth0sub:
 *                 type: string
 *                 example: google-oauth2|example-user-id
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

router.post("/", async (req, res) => {
    try {
        // Only admins can create employees
        if (req.employee.role?.toUpperCase() !== "ADMIN") {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "Only admins can create employees",
                data: null,
                errors: {
                    code: "FORBIDDEN"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Admin manually enters all employee details
        const {
            auth0sub,
            emp_id,
            name,
            email,
            department,
            role,
            joiningDate
        } = req.body;

        // Validate required fields
        if (
            !auth0sub?.trim() ||
            !emp_id?.trim() ||
            !name?.trim() ||
            !email?.trim() ||
            !role
        ) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Auth0 subject, employee ID, name, email, and role are required",
                data: null,
                errors: {
                    code: "MISSING_REQUIRED_FIELDS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validate role
        const allowedRoles = ["ADMIN", "EMPLOYEE"];
        const normalizedRole = role.toUpperCase();

        if (!allowedRoles.includes(normalizedRole)) {
            return res.status(400).json({
                status: "error",
                statusCode: 400,
                message: "Role must be ADMIN or EMPLOYEE",
                data: null,
                errors: {
                    code: "INVALID_ROLE"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validate joining date if provided
        let parsedJoiningDate = null;

        if (joiningDate) {
            parsedJoiningDate = new Date(joiningDate);

            if (Number.isNaN(parsedJoiningDate.getTime())) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid joining date",
                    data: null,
                    errors: {
                        code: "INVALID_JOINING_DATE"
                    },
                    timestamp: new Date().toISOString()
                });
            }
        }

        // Normalize values
        const normalizedEmpId = emp_id.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedAuth0Sub = auth0sub.trim();

        // Check whether employee ID, email, or Auth0 subject already exists
        const existingEmployee = await prisma.employee.findFirst({
            where: {
                OR: [
                    { emp_id: normalizedEmpId },
                    { email: normalizedEmail },
                    { auth0sub: normalizedAuth0Sub }
                ]
            }
        });

        if (existingEmployee) {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "Employee ID, email, or Auth0 account already exists",
                data: null,
                errors: {
                    code: "EMPLOYEE_ALREADY_EXISTS"
                },
                timestamp: new Date().toISOString()
            });
        }

        // Create employee directly in the database
        const newEmployee = await prisma.employee.create({
            data: {
                auth0sub: normalizedAuth0Sub,
                emp_id: normalizedEmpId,
                name: name.trim(),
                email: normalizedEmail,
                department: department?.trim() || null,
                role: normalizedRole,
                joiningDate: parsedJoiningDate
            }
        });

        return res.status(201).json({
            status: "success",
            statusCode: 201,
            message: "Employee created successfully",
            data: {
                employee: newEmployee
            },
            errors: null,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Error creating employee:", error);

        // Handle Prisma unique constraint errors
        if (error.code === "P2002") {
            return res.status(409).json({
                status: "error",
                statusCode: 409,
                message: "Employee ID, email, or Auth0 account already exists",
                data: null,
                errors: {
                    code: "EMPLOYEE_ALREADY_EXISTS"
                },
                timestamp: new Date().toISOString()
            });
        }

        return res.status(500).json({
            status: "error",
            statusCode: 500,
            message: "Failed to create employee",
            data: null,
            errors: {
                code: "EMPLOYEE_CREATION_FAILED"
            },
            timestamp: new Date().toISOString()
        });
    }
});


export default router;