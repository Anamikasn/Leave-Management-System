
import express from "express";
import { prisma } from "../config/prisma.js";
import { requireLicenseManagementAccess } from "../middleware/authorization.js";

const router = express.Router();

// Grant or reactivate an Admin licence

/**
 * @openapi
 * /api/admin-licenses/{id}/grant:
 *   post:
 *     summary: Grant or reactivate an Admin licence
 *     description: >
 *       Grants an Admin licence to an active employee with the ADMIN role.
 *       If a licence already exists, it will be reactivated.
 *       Only SUPERADMIN and SECONDARY_ADMIN can perform this action.
 *     tags:
 *       - Admin Licence Management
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
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *                 example: "2027-12-31T23:59:59.000Z"
 *                 description: Optional licence expiry date. Omit or use null for no expiry.
 *               reason:
 *                 type: string
 *                 example: "Admin access required for department management"
 *     responses:
 *       200:
 *         description: Admin licence granted successfully
 *       400:
 *         description: Invalid employee ID, expiry date, reason, employee role, or inactive employee
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Only SUPERADMIN and SECONDARY_ADMIN can manage licences
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Failed to grant Admin licence
 */

router.post(
    "/:id/grant",
    requireLicenseManagementAccess,
    async (req, res) => {
        try {
            const id = Number(req.params.id);
            const actorId = req.employee.id;
            const { expiresAt, reason } = req.body;

            // Validate employee ID
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid employee ID",
                    data: null,
                    errors: { code: "INVALID_EMPLOYEE_ID" },
                    timestamp: new Date().toISOString()
                });
            }

            // Validate expiry date, if provided
            let parsedExpiryDate = null;

            if (expiresAt !== undefined && expiresAt !== null && expiresAt !== "") {
                parsedExpiryDate = new Date(expiresAt);

                if (
                    Number.isNaN(parsedExpiryDate.getTime()) ||
                    parsedExpiryDate <= new Date()
                ) {
                    return res.status(400).json({
                        status: "error",
                        statusCode: 400,
                        message: "Expiry date must be a valid future date",
                        data: null,
                        errors: { code: "INVALID_EXPIRY_DATE" },
                        timestamp: new Date().toISOString()
                    });
                }
            }

            if (reason !== undefined && reason !== null && typeof reason !== "string") {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Reason must be a string",
                    data: null,
                    errors: { code: "INVALID_REASON" },
                    timestamp: new Date().toISOString()
                });
            }

            const employee = await prisma.employee.findUnique({
                where: { id: id }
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

            if (employee.role !== "ADMIN") {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Admin licences can only be granted to employees with the ADMIN role",
                    data: null,
                    errors: { code: "INVALID_EMPLOYEE_ROLE" },
                    timestamp: new Date().toISOString()
                });
            }

            if (!employee.isActive) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Cannot grant a licence to an inactive employee",
                    data: null,
                    errors: { code: "EMPLOYEE_INACTIVE" },
                    timestamp: new Date().toISOString()
                });
            }

            const now = new Date();
            const normalizedReason = reason?.trim() || null;

            // Update an existing licence or create one if it doesn't exist.
            const license = await prisma.$transaction(async (tx) => {
    const updatedLicense = await tx.adminLicense.upsert({
        where: { employeeId: id },
        update: {
            status: "ACTIVE",
            grantedAt: now,
            grantedById: actorId,
            revokedAt: null,
            revokedById: null,
            expiresAt: parsedExpiryDate,
            reason: normalizedReason
        },
        create: {
            employeeId: id,
            status: "ACTIVE",
            grantedAt: now,
            grantedById: actorId,
            expiresAt: parsedExpiryDate,
            reason: normalizedReason
        }
    });

    // Record the grant action in the audit log.
    await tx.licenseAudit.create({
        data: {
            licenseId: updatedLicense.id,
            actorId,
            action: "GRANTED",
            reason: normalizedReason
        }
    });

           return updatedLicense;
            });

            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: "Admin licence granted successfully",
                data: { license },
                errors: null,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error("Error granting Admin licence:", error);

            return res.status(500).json({
                status: "error",
                statusCode: 500,
                message: "Failed to grant Admin licence",
                data: null,
                errors: { code: "LICENSE_GRANT_FAILED" },
                timestamp: new Date().toISOString()
            });
        }
    }
);


// Revoke an Admin licence

/**
 * @openapi
 * /api/admin-licenses/{id}/revoke:
 *   post:
 *     summary: Revoke an Admin licence
 *     description: >
 *       Revokes an existing Admin licence assigned to an employee.
 *       The revocation action is recorded in the licence audit log.
 *       Only SUPERADMIN and SECONDARY_ADMIN can perform this action.
 *     tags:
 *       - Admin Licence Management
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
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Admin responsibilities have been reassigned"
 *     responses:
 *       200:
 *         description: Admin licence revoked successfully
 *       400:
 *         description: Invalid employee ID or reason
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Only SUPERADMIN and SECONDARY_ADMIN can manage licences
 *       404:
 *         description: No Admin licence found for this employee
 *       409:
 *         description: Licence has already been revoked
 *       500:
 *         description: Failed to revoke Admin licence
 */

router.post(
    "/:id/revoke",
    requireLicenseManagementAccess,
    async (req, res) => {
        try {
            const id = Number(req.params.id);
            const actorId = req.employee.id;
            const { reason } = req.body;

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid employee ID",
                    data: null,
                    errors: { code: "INVALID_EMPLOYEE_ID" },
                    timestamp: new Date().toISOString()
                });
            }

            if (reason !== undefined && reason !== null && typeof reason !== "string") {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Reason must be a string",
                    data: null,
                    errors: { code: "INVALID_REASON" },
                    timestamp: new Date().toISOString()
                });
            }

            const license = await prisma.adminLicense.findUnique({
                where: { employeeId :id }
            }); 

            if (!license) {
                return res.status(404).json({
                    status: "error",
                    statusCode: 404,
                    message: "No Admin licence found for this employee",
                    data: null,
                    errors: { code: "LICENSE_NOT_FOUND" },
                    timestamp: new Date().toISOString()
                });
            }

            if (license.status === "REVOKED") {
                return res.status(409).json({
                    status: "error",
                    statusCode: 409,
                    message: "This Admin licence has already been revoked",
                    data: null,
                    errors: { code: "LICENSE_ALREADY_REVOKED" },
                    timestamp: new Date().toISOString()
                });
            }

            const normalizedReason = reason?.trim() || null;
            const now = new Date();

            const updatedLicense = await prisma.$transaction(async (tx) => {
                const revokedLicense = await tx.adminLicense.update({
    where: { employeeId: id },
    data: {
        status: "REVOKED",
        revokedAt: now,
        revokedById: actorId,
        reason: normalizedReason
    }
});

                await tx.licenseAudit.create({
                    data: {
                        licenseId: revokedLicense.id,
                        actorId,
                        action: "REVOKED",
                        reason: normalizedReason
                    }
                });

                return revokedLicense;
            });

            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: "Admin licence revoked successfully",
                data: { license: updatedLicense },
                errors: null,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error("Error revoking Admin licence:", error);

            return res.status(500).json({
                status: "error",
                statusCode: 500,
                message: "Failed to revoke Admin licence",
                data: null,
                errors: { code: "LICENSE_REVOKE_FAILED" },
                timestamp: new Date().toISOString()
            });
        }
    }
);



/**
 * @openapi
 * /api/admin-licenses:
 *   get:
 *     summary: Get all Admin employees and their licence statuses
 *     tags:
 *       - Admin Licence Management
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin employees and licence information
 *       403:
 *         description: Only SUPERADMIN and SECONDARY_ADMIN can view licence management
 *       500:
 *         description: Failed to retrieve Admin licences
 */

router.get(
    "/",
    requireLicenseManagementAccess,
    async (req, res) => {
        try {
            const employees = await prisma.employee.findMany({
                where: {
                    role: "ADMIN"
                },
                select: {
                    id: true,
                    emp_id: true,
                    name: true,
                    email: true,
                    department: true,
                    isActive: true,
                    adminLicense: {
                        select: {
                            id: true,
                            status: true,
                            grantedAt: true,
                            grantedById: true,
                            revokedAt: true,
                            revokedById: true,
                            expiresAt: true,
                            reason: true,
                            grantedBy: {
                                select: {
                                    name: true,
                                    email: true
                                }
                            },
                            revokedBy: {
                                select: {
                                    name: true,
                                    email: true
                                }
                            }
                        }
                    }
                },
                orderBy: {
                    name: "asc"
                }
            });

            const now = new Date();

            const results = employees.map((employee) => {
                const license = employee.adminLicense;

                let licenseStatus = "NOT_GRANTED";

                if (license) {
                    if (license.status === "REVOKED") {
                        licenseStatus = "REVOKED";
                    } else if (
                        license.expiresAt &&
                        license.expiresAt <= now
                    ) {
                        licenseStatus = "EXPIRED";
                    } else {
                        licenseStatus = "ACTIVE";
                    }
                }

                return {
                    ...employee,
                    adminLicense: license,
                    licenseStatus
                };
            });

            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: "Admin employees and licence statuses retrieved successfully",
                data: {
                    employees: results
                },
                errors: null,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error("Error fetching Admin licences:", error);

            return res.status(500).json({
                status: "error",
                statusCode: 500,
                message: "Failed to retrieve Admin licences",
                data: null,
                errors: {
                    code: "LICENSE_LIST_FAILED"
                },
                timestamp: new Date().toISOString()
            });
        }
    }
);



/**
 * @openapi
 * /api/admin-licenses/{id}/history:
 *   get:
 *     summary: Get licence audit history for an employee
 *     tags:
 *       - Admin Licence Management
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
 *         description: Licence audit history retrieved successfully
 *       400:
 *         description: Invalid employee ID
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Failed to retrieve licence history
 */

router.get(
    "/:id/history",
    requireLicenseManagementAccess,
    async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    status: "error",
                    statusCode: 400,
                    message: "Invalid employee ID",
                    data: null,
                    errors: { code: "INVALID_EMPLOYEE_ID" },
                    timestamp: new Date().toISOString()
                });
            }

            const employee = await prisma.employee.findUnique({
                where: { id },
                select: {
                    id: true,
                    emp_id: true,
                    name: true,
                    email: true,
                    role: true
                }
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

            const license = await prisma.adminLicense.findUnique({
                where: { employeeId: id },
                select: { id: true }
            });

            if (!license) {
                return res.status(200).json({
                    status: "success",
                    statusCode: 200,
                    message: "No licence history found",
                    data: {
                        employee,
                        history: []
                    },
                    errors: null,
                    timestamp: new Date().toISOString()
                });
            }

            const history = await prisma.licenseAudit.findMany({
                where: {
                    licenseId: license.id
                },
                include: {
                    actor: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true
                        }
                    }
                },
                orderBy: {
                    createdAt: "desc"
                }
            });

            return res.status(200).json({
                status: "success",
                statusCode: 200,
                message: "Licence audit history retrieved successfully",
                data: {
                    employee,
                    history
                },
                errors: null,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error("Error retrieving licence history:", error);

            return res.status(500).json({
                status: "error",
                statusCode: 500,
                message: "Failed to retrieve licence history",
                data: null,
                errors: { code: "LICENSE_HISTORY_FAILED" },
                timestamp: new Date().toISOString()
            });
        }
    }
);


export default router;
