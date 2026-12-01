import { prisma } from "../config/prisma.js";
import { initializeLeaveBalances } from "../utils/leaveBalance.js";

const year = new Date().getFullYear();

try {
    const created = await prisma.$transaction((tx) =>
        initializeLeaveBalances(tx, { year })
    );
    console.log(`Initialized ${created} missing leave balances for ${year}.`);
} catch (error) {
    console.error("Leave balance initialization failed:", error);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
