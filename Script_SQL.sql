SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

DROP SCHEMA IF EXISTS `medtrack_db`;
DROP TABLE users;

CREATE SCHEMA IF NOT EXISTS `medtrack_db`
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE `medtrack_db`;



CREATE TABLE IF NOT EXISTS `users` (

  `id_user` INT NOT NULL AUTO_INCREMENT,

  `full_name` VARCHAR(100) NOT NULL,

  `email` VARCHAR(100) NOT NULL,

  `password_hash` VARCHAR(255) NOT NULL,

  `password_salt` VARCHAR(255) NOT NULL,

  `birthdate` DATE NULL DEFAULT NULL,

  `phone` VARCHAR(20) NULL DEFAULT NULL,

  PRIMARY KEY (`id_user`),

  UNIQUE INDEX `email_UNIQUE` (`email` ASC)

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `beneficiaries` (

  `id_beneficiary` INT NOT NULL AUTO_INCREMENT,

  `id_user` INT NOT NULL,

  `full_name` VARCHAR(100) NOT NULL,

  `birthdate` DATE NULL DEFAULT NULL,

  `relation` VARCHAR(50) NOT NULL,

  PRIMARY KEY (`id_beneficiary`),

  INDEX `fk_ben_user_idx` (`id_user` ASC),

  CONSTRAINT `fk_ben_user`

    FOREIGN KEY (`id_user`)

    REFERENCES `users` (`id_user`)

    ON DELETE CASCADE

    ON UPDATE CASCADE

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `records` (

  `id_record` INT NOT NULL AUTO_INCREMENT,

  `id_beneficiary` INT NOT NULL,

  `record_type` ENUM('medical', 'appointment') NOT NULL DEFAULT 'medical',

  `record_date` DATE NOT NULL,

  `specialty` VARCHAR(100) NULL DEFAULT NULL,

  `visit_type` VARCHAR(50) NULL DEFAULT NULL,

  `reason` TEXT NULL DEFAULT NULL,

  `result` TEXT NULL DEFAULT NULL,

  `notes` TEXT NULL DEFAULT NULL,

  `scheduled_time` TIME NULL DEFAULT NULL,

  `location` VARCHAR(255) NULL DEFAULT NULL,

  `status` VARCHAR(50) NULL DEFAULT 'pending',

  `file` LONGBLOB NULL DEFAULT NULL,

  `file_name` VARCHAR(255) NULL DEFAULT NULL,

  `file_mime` VARCHAR(100) NULL DEFAULT NULL,

  PRIMARY KEY (`id_record`),

  INDEX `fk_rec_ben_idx` (`id_beneficiary` ASC),

  CONSTRAINT `fk_rec_ben`

    FOREIGN KEY (`id_beneficiary`)

    REFERENCES `beneficiaries` (`id_beneficiary`)

    ON DELETE CASCADE

    ON UPDATE CASCADE

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `tags` (

  `id_tag` INT NOT NULL AUTO_INCREMENT,

  `name` VARCHAR(50) NOT NULL,

  PRIMARY KEY (`id_tag`),

  UNIQUE INDEX `name_UNIQUE` (`name` ASC)

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `records_has_tags` (

  `id_record` INT NOT NULL,

  `id_tag` INT NOT NULL,

  PRIMARY KEY (`id_record`, `id_tag`),

  INDEX `fk_rht_tag_idx` (`id_tag` ASC),

  INDEX `fk_rht_record_idx` (`id_record` ASC),

  CONSTRAINT `fk_rht_record`

    FOREIGN KEY (`id_record`)

    REFERENCES `records` (`id_record`)

    ON DELETE CASCADE

    ON UPDATE CASCADE,

  CONSTRAINT `fk_rht_tag`

    FOREIGN KEY (`id_tag`)

    REFERENCES `tags` (`id_tag`)

    ON DELETE CASCADE

    ON UPDATE CASCADE

)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;



SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;