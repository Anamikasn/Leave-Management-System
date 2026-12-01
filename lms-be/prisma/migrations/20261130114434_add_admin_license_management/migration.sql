-- AlterTable
ALTER TABLE `Employee` MODIFY `role` ENUM('SUPERADMIN', 'SECONDARY_ADMIN', 'ADMIN', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE';

-- CreateTable
CREATE TABLE `AdminLicense` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `employeeId` INTEGER NOT NULL,
    `status` ENUM('ACTIVE', 'REVOKED') NOT NULL DEFAULT 'REVOKED',
    `grantedAt` DATETIME(3) NULL,
    `grantedById` INTEGER NULL,
    `revokedAt` DATETIME(3) NULL,
    `revokedById` INTEGER NULL,
    `expiresAt` DATETIME(3) NULL,
    `reason` VARCHAR(191) NULL,

    UNIQUE INDEX `AdminLicense_employeeId_key`(`employeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LicenseAudit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `licenseId` INTEGER NOT NULL,
    `actorId` INTEGER NOT NULL,
    `action` ENUM('GRANTED', 'REVOKED') NOT NULL,
    `reason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AdminLicense` ADD CONSTRAINT `AdminLicense_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `Employee`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdminLicense` ADD CONSTRAINT `AdminLicense_grantedById_fkey` FOREIGN KEY (`grantedById`) REFERENCES `Employee`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdminLicense` ADD CONSTRAINT `AdminLicense_revokedById_fkey` FOREIGN KEY (`revokedById`) REFERENCES `Employee`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LicenseAudit` ADD CONSTRAINT `LicenseAudit_licenseId_fkey` FOREIGN KEY (`licenseId`) REFERENCES `AdminLicense`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LicenseAudit` ADD CONSTRAINT `LicenseAudit_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `Employee`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
