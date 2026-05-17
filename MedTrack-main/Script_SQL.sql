SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;

SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;

SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

CREATE SCHEMA IF NOT EXISTS `medtrack_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ;

USE `medtrack_db` ;

CREATE TABLE IF NOT EXISTS `medtrack_db`.`users` (

  `id_user` INT NOT NULL AUTO_INCREMENT,

  `full_name` VARCHAR(100) NOT NULL,

  `email` VARCHAR(100) NOT NULL,

  `password` VARCHAR(255) NOT NULL,

  `birthdate` DATE NULL DEFAULT NULL,

  `phone` VARCHAR(20) NULL DEFAULT NULL,

  PRIMARY KEY (`id_user`),

  UNIQUE INDEX `email` (`email` ASC) VISIBLE)

ENGINE = InnoDB

AUTO_INCREMENT = 2

DEFAULT CHARACTER SET = utf8mb4

COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medtrack_db`.`beneficiaries` (

  `id_beneficiary` INT NOT NULL AUTO_INCREMENT,

  `id_user` INT NOT NULL,

  `full_name` VARCHAR(100) NOT NULL,

  `birthdate` DATE NULL DEFAULT NULL,

  `relation` VARCHAR(50) NOT NULL,

  PRIMARY KEY (`id_beneficiary`),

  INDEX `fk_ben_user` (`id_user` ASC) VISIBLE,

  CONSTRAINT `fk_ben_user`

    FOREIGN KEY (`id_user`)

    REFERENCES `medtrack_db`.`users` (`id_user`)

    ON DELETE CASCADE

    ON UPDATE CASCADE)

ENGINE = InnoDB

AUTO_INCREMENT = 5

DEFAULT CHARACTER SET = utf8mb4

COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medtrack_db`.`records` (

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

  INDEX `fk_rec_ben` (`id_beneficiary` ASC) VISIBLE,

  CONSTRAINT `fk_rec_ben`

    FOREIGN KEY (`id_beneficiary`)

    REFERENCES `medtrack_db`.`beneficiaries` (`id_beneficiary`)

    ON DELETE CASCADE

    ON UPDATE CASCADE)

ENGINE = InnoDB

AUTO_INCREMENT = 6

DEFAULT CHARACTER SET = utf8mb4

COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medtrack_db`.`tags` (

  `id_tag` INT NOT NULL AUTO_INCREMENT,

  `name` VARCHAR(50) NOT NULL,

  PRIMARY KEY (`id_tag`),

  UNIQUE INDEX `name` (`name` ASC) VISIBLE)

ENGINE = InnoDB

DEFAULT CHARACTER SET = utf8mb4

COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medtrack_db`.`records_has_tags` (

  `id_record` INT NOT NULL,

  `id_tag` INT NOT NULL,

  PRIMARY KEY (`id_record`, `id_tag`),

  INDEX `fk_records_has_tags_tags1_idx` (`id_tag` ASC) VISIBLE,

  INDEX `fk_records_has_tags_records1_idx` (`id_record` ASC) VISIBLE,

  CONSTRAINT `fk_records_has_tags_records1`

    FOREIGN KEY (`id_record`)

    REFERENCES `medtrack_db`.`records` (`id_record`),

  CONSTRAINT `fk_records_has_tags_tags1`

    FOREIGN KEY (`id_tag`)

    REFERENCES `medtrack_db`.`tags` (`id_tag`))

ENGINE = InnoDB

DEFAULT CHARACTER SET = utf8mb4

COLLATE = utf8mb4_unicode_ci;

SET SQL_MODE=@OLD_SQL_MODE;

SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;

SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;