
import { prisma } from "../config/prisma.js";

// Checks whether an employee has an active, non-expired Admin licence.
export async function hasActiveAdminLicense(employeeId) {
  const license = await prisma.adminLicense.findFirst({
    where: {
      employeeId,
      status: "ACTIVE",
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } },
      ],
    },
    select: { id: true },
  });

  return Boolean(license);
}

// Allows only the specified roles.
export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.employee.role)) {
      return res.status(403).json({
        status: "error",
        statusCode: 403,
        message: "You do not have permission to perform this action.",
        data: null,
        errors: { code: "FORBIDDEN_ROLE" },
        timestamp: new Date().toISOString(),
      });
    }

    next();
  };
}

// General Admin functionality:
// SUPERADMIN bypasses the licence check.
// ADMIN must have an active licence.
export async function requireAdminAccess(req, res, next) {
  try {
    const { role, id } = req.employee;

    if (role === "SUPERADMIN") {
      return next();
    }

    if (
      role === "ADMIN" &&
      await hasActiveAdminLicense(id)
    ) {
      return next();
    }

    return res.status(403).json({
      status: "error",
      statusCode: 403,
      message: "An active Admin licence is required to access this feature.",
      data: null,
      errors: { code: "ADMIN_LICENSE_REQUIRED" },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Admin authorization error:", error);

    return res.status(500).json({
      status: "error",
      statusCode: 500,
      message: "Failed to verify Admin access.",
      data: null,
      errors: { code: "AUTHORIZATION_ERROR" },
      timestamp: new Date().toISOString(),
    });
  }
}

// Only SUPERADMIN and SECONDARY_ADMIN can manage Admin licences.
export const requireLicenseManagementAccess = allowRoles(
  "SUPERADMIN",
  "SECONDARY_ADMIN"
);

// For operations available to privileged admins and licensed ADMINs.
export async function requireAdminOrPrivilegedAccess(req, res, next) {
  try {
    const { role, id } = req.employee;

    if (role === "SUPERADMIN" || role === "SECONDARY_ADMIN") {
      return next();
    }

    if (
      role === "ADMIN" &&
      await hasActiveAdminLicense(id)
    ) {
      return next();
    }

    return res.status(403).json({
      status: "error",
      statusCode: 403,
      message: "You do not have permission to perform this action.",
      data: null,
      errors: { code: "INSUFFICIENT_ADMIN_ACCESS" },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Authorization error:", error);

    return res.status(500).json({
      status: "error",
      statusCode: 500,
      message: "Failed to verify permissions.",
      data: null,
      errors: { code: "AUTHORIZATION_ERROR" },
      timestamp: new Date().toISOString(),
    });
  }
}
