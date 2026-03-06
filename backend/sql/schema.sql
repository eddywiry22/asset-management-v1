CREATE DATABASE IF NOT EXISTS asset_management;
USE asset_management;

CREATE TABLE IF NOT EXISTS roles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role_id INT UNSIGNED NOT NULL,
  module_name VARCHAR(100) NOT NULL,
  can_view TINYINT(1) NOT NULL DEFAULT 0,
  can_create TINYINT(1) NOT NULL DEFAULT 0,
  can_edit TINYINT(1) NOT NULL DEFAULT 0,
  can_delete TINYINT(1) NOT NULL DEFAULT 0,
  can_approve TINYINT(1) NOT NULL DEFAULT 0,
  requires_approval TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_permissions_role_module (role_id, module_name),
  CONSTRAINT fk_permissions_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS locations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL,
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_by INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone_number VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role_id INT UNSIGNED NOT NULL,
  location_id INT UNSIGNED NULL,
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id),
  CONSTRAINT fk_users_location FOREIGN KEY (location_id) REFERENCES locations (id)
) ENGINE=InnoDB;

ALTER TABLE locations
  ADD CONSTRAINT fk_locations_creator FOREIGN KEY (created_by) REFERENCES users (id);

CREATE TABLE IF NOT EXISTS goods (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  vendor VARCHAR(120) NOT NULL,
  description TEXT NULL,
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_by INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  CONSTRAINT fk_goods_creator FOREIGN KEY (created_by) REFERENCES users (id),
  CONSTRAINT fk_goods_updater FOREIGN KEY (updated_by) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stocks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  goods_id INT UNSIGNED NOT NULL,
  location_id INT UNSIGNED NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  last_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stocks_goods FOREIGN KEY (goods_id) REFERENCES goods (id),
  CONSTRAINT fk_stocks_location FOREIGN KEY (location_id) REFERENCES locations (id),
  UNIQUE KEY uq_stocks_goods_location (goods_id, location_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movement_headers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_number VARCHAR(40) NOT NULL UNIQUE,
  origin_location_id INT UNSIGNED NOT NULL,
  destination_location_id INT UNSIGNED NOT NULL,
  requested_by INT UNSIGNED NOT NULL,
  approved_by_head INT UNSIGNED NULL,
  approved_by_destination INT UNSIGNED NULL,
  finalized_by INT UNSIGNED NULL,
  rejection_reason TEXT NULL,
  status ENUM('PENDING_HEAD_APPROVAL','PENDING_DESTINATION_APPROVAL','APPROVED_READY_FOR_FINALIZATION','COMPLETED','REJECTED') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_mh_origin FOREIGN KEY (origin_location_id) REFERENCES locations (id),
  CONSTRAINT fk_mh_destination FOREIGN KEY (destination_location_id) REFERENCES locations (id),
  CONSTRAINT fk_mh_requested_by FOREIGN KEY (requested_by) REFERENCES users (id),
  CONSTRAINT fk_mh_approved_head FOREIGN KEY (approved_by_head) REFERENCES users (id),
  CONSTRAINT fk_mh_approved_destination FOREIGN KEY (approved_by_destination) REFERENCES users (id),
  CONSTRAINT fk_mh_finalized_by FOREIGN KEY (finalized_by) REFERENCES users (id),
  KEY idx_movement_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movement_details (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  movement_id INT UNSIGNED NOT NULL,
  goods_id INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  origin_qty_before INT NULL,
  origin_qty_after INT NULL,
  destination_qty_before INT NULL,
  destination_qty_after INT NULL,
  CONSTRAINT fk_md_movement FOREIGN KEY (movement_id) REFERENCES movement_headers (id),
  CONSTRAINT fk_md_goods FOREIGN KEY (goods_id) REFERENCES goods (id),
  UNIQUE KEY uq_movement_goods (movement_id, goods_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stock_adjustments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  goods_id INT UNSIGNED NOT NULL,
  location_id INT UNSIGNED NOT NULL,
  requested_by INT UNSIGNED NOT NULL,
  approved_by INT UNSIGNED NULL,
  quantity_delta INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  rejection_reason VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sa_goods FOREIGN KEY (goods_id) REFERENCES goods (id),
  CONSTRAINT fk_sa_location FOREIGN KEY (location_id) REFERENCES locations (id),
  CONSTRAINT fk_sa_requester FOREIGN KEY (requested_by) REFERENCES users (id),
  CONSTRAINT fk_sa_approver FOREIGN KEY (approved_by) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  module_name VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  old_value JSON NULL,
  new_value JSON NULL,
  description VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (id),
  KEY idx_audit_created_at (created_at)
) ENGINE=InnoDB;
