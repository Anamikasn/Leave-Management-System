import { prisma } from "../config/prisma.js";

const loadEmployee = async (req, res, next) => {
    try {
        const auth0sub = req.auth.payload.sub;
        console.log("Auth0 sub:", auth0sub);
        const employee = await prisma.employee.findUnique({
            where: {
                auth0sub: auth0sub
            }
        });

        if (!employee) {
            return res.status(404).json({
                status: "error",
                statusCode: 404,
                message: "Employee record not found",
                data: null,
                errors: { code: "EMPLOYEE_NOT_FOUND" },
                timestamp: new Date().toISOString()
            });
        }

        if (!employee.isActive) {
            return res.status(403).json({
                status: "error",
                statusCode: 403,
                message: "This employee account is inactive",
                data: null,
                errors: { code: "EMPLOYEE_INACTIVE" },
                timestamp: new Date().toISOString()
            });
        }

        req.employee = employee;

        next();

    } catch (error) {
        // console.error("Error loading employee:", error);
        console.dir(error, { depth: null });

        res.status(500).json({
            message: "Failed to load employee"
        });
    }
};

export default loadEmployee;