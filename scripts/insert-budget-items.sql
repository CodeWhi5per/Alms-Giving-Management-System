-- Insert Budget Items/Expenses from Report (23 Jun 2026)
-- Generated for NOODLES DANSALA - Kossinnawaththa Village Community

-- DECORATIONS (Main Budget Item)
INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES
('b001', 'Decorations', 'Event decoration materials', 3500.00, '2026-06-23');

INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES
('bl001', 'b001', 'Total', 1, 3500.00, 3500.00);

-- WASTAGE & CLEANING (Main Budget Item)
INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES
('b002', 'Wastage & Cleaning', 'Cleaning and sanitation supplies', 10000.00, '2026-06-23');

INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES
('bl002', 'b002', 'Garbage Bags', 30, 60.00, 1800.00),
('bl003', 'b002', 'Sign Boards', 2, 500.00, 1000.00),
('bl004', 'b002', 'Hand gloves Pack', 1, 1000.00, 1000.00),
('bl005', 'b002', 'Head Net', 50, 30.00, 1500.00),
('bl006', 'b002', 'Coir rope', 10, 150.00, 1500.00),
('bl007', 'b002', 'Face Mask Box', 2, 750.00, 1500.00),
('bl008', 'b002', 'Dish and hand Wash', 1, 1700.00, 1700.00);

-- COOKING MANAGEMENT (Main Budget Item)
INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES
('b003', 'Cooking Management', 'Cooking facilities and equipment', 15000.00, '2026-06-23');

INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES
('bl009', 'b003', 'Cooking Rent', 1, 10000.00, 10000.00),
('bl010', 'b003', 'Cooking Goods', 1, 5000.00, 5000.00);

-- OTHER (Main Budget Item)
INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES
('b004', 'Other', 'Miscellaneous expenses', 11500.00, '2026-06-23');

INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES
('bl011', 'b004', 'Other', 1, 11500.00, 11500.00);

-- Summary:
-- Total Budget Items: 4 main categories
-- Total Budget Line Items: 11 line items
-- Total Budget Expenses: LKR 40,000.00
-- Food Expenses: LKR 96,440.00
-- Grand Total Expenses: LKR 136,440.00
-- Report Generated: 24 June 2026

