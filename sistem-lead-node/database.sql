CREATE DATABASE IF NOT EXISTS sistem_lead CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sistem_lead;

CREATE TABLE IF NOT EXISTS leads (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(120) NOT NULL,
    no_lead VARCHAR(40) NOT NULL,
    tarikh DATE NOT NULL,
    sales VARCHAR(120) NOT NULL,
    alamat VARCHAR(500) NOT NULL,
    jenis_rumah VARCHAR(100) NOT NULL,
    terima_kunci ENUM('Ya', 'Belum') NOT NULL,
    bajet DECIMAL(12,2) NOT NULL,
    sumber VARCHAR(100) NOT NULL,
    INDEX idx_tarikh (tarikh, id)
) ENGINE=InnoDB;
