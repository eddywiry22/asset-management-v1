USE asset_management;

INSERT INTO roles (id, name, description) VALUES
(1, 'Warehouse Admin', 'Full module access'),
(2, 'Warehouse Head', 'Approver for movement and stock'),
(3, 'Warehouse Operator', 'Creates movement and destination approvals')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO permissions (role_id, module_name, can_view, can_create, can_edit, can_delete, can_approve, requires_approval)
VALUES
(1, 'goods', 1,1,1,1,1,0),(1, 'stock', 1,1,1,1,1,0),(1, 'movement', 1,1,1,1,1,0),(1, 'users', 1,1,1,1,1,0),(1, 'roles', 1,1,1,1,1,0),(1, 'location', 1,1,1,1,1,0),(1, 'dashboard', 1,1,1,1,1,0),(1, 'audit', 1,1,1,1,1,0),
(2, 'goods', 1,1,1,0,1,0),(2, 'stock', 1,1,1,0,1,0),(2, 'movement', 1,1,1,0,1,0),(2, 'users', 1,1,1,0,1,0),(2, 'roles', 1,1,1,0,1,0),(2, 'location', 1,1,1,0,1,0),(2, 'dashboard', 1,1,1,0,1,0),(2, 'audit', 1,1,1,0,1,0),
(3, 'goods', 1,0,0,0,0,0),(3, 'stock', 1,1,0,0,0,0),(3, 'movement', 1,1,0,0,1,0),(3, 'users', 1,0,0,0,0,0),(3, 'roles', 1,0,0,0,0,0),(3, 'location', 1,0,0,0,0,0),(3, 'dashboard', 1,0,0,0,0,0),(3, 'audit', 1,0,0,0,0,0)
ON DUPLICATE KEY UPDATE can_view=VALUES(can_view),can_create=VALUES(can_create),can_edit=VALUES(can_edit),can_delete=VALUES(can_delete),can_approve=VALUES(can_approve),requires_approval=VALUES(requires_approval);

-- Password hash corresponds to: Password123!
INSERT INTO users (id, name, phone_number, email, password, role_id, location_id, status) VALUES
(1, 'System Admin', '+628111111111', 'admin@assets.local', '$2b$10$eAq0vFX8vBUPf8u6f8xVQOTqfB7jRGOvVPQ.fg7QxI8S0Uj8r7guW', 1, NULL, 'ACTIVE')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO locations (id, name, address, status, created_by) VALUES
(1, 'Warehouse A', 'Jl. Merdeka 1, Jakarta', 'ACTIVE', 1),
(2, 'Warehouse B', 'Jl. Gatot Subroto 2, Jakarta', 'ACTIVE', 1)
ON DUPLICATE KEY UPDATE address=VALUES(address), status=VALUES(status);

INSERT INTO users (id, name, phone_number, email, password, role_id, location_id, status) VALUES
(2, 'Warehouse Head', '+628122222222', 'head@assets.local', '$2b$10$eAq0vFX8vBUPf8u6f8xVQOTqfB7jRGOvVPQ.fg7QxI8S0Uj8r7guW', 2, 1, 'ACTIVE'),
(3, 'Operator A', '+628133333333', 'operator.a@assets.local', '$2b$10$eAq0vFX8vBUPf8u6f8xVQOTqfB7jRGOvVPQ.fg7QxI8S0Uj8r7guW', 3, 1, 'ACTIVE'),
(4, 'Operator B', '+628144444444', 'operator.b@assets.local', '$2b$10$eAq0vFX8vBUPf8u6f8xVQOTqfB7jRGOvVPQ.fg7QxI8S0Uj8r7guW', 3, 2, 'ACTIVE')
ON DUPLICATE KEY UPDATE name=VALUES(name), location_id=VALUES(location_id);

INSERT INTO goods (id, product_id, name, category, vendor, description, status, created_by, updated_by) VALUES
(1, 'PRD-001', 'Industrial Gloves', 'Safety', 'SafeCo', 'Protective gloves', 'ACTIVE', 1, 1),
(2, 'PRD-002', 'Safety Helmet', 'Safety', 'HardHat Inc', 'Construction helmet', 'ACTIVE', 1, 1)
ON DUPLICATE KEY UPDATE name=VALUES(name), status=VALUES(status);

INSERT INTO stocks (goods_id, location_id, quantity, last_updated_at) VALUES
(1, 1, 200, NOW()),
(2, 1, 150, NOW()),
(1, 2, 20, NOW()),
(2, 2, 10, NOW())
ON DUPLICATE KEY UPDATE quantity=VALUES(quantity), last_updated_at=VALUES(last_updated_at);

INSERT INTO movement_headers (id, request_number, origin_location_id, destination_location_id, requested_by, status)
VALUES (1, 'MV-SEED-001', 1, 2, 3, 'PENDING_HEAD_APPROVAL')
ON DUPLICATE KEY UPDATE status=VALUES(status);

INSERT INTO movement_details (movement_id, goods_id, quantity)
VALUES (1, 1, 5), (1, 2, 3)
ON DUPLICATE KEY UPDATE quantity=VALUES(quantity);
