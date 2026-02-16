-- Inventory Management Schema
-- Run this against your PostgreSQL database before starting the application.

CREATE TABLE IF NOT EXISTS inventory_items (
    id              BIGSERIAL       PRIMARY KEY,
    sku             VARCHAR(255)    NOT NULL UNIQUE,
    name            VARCHAR(255)    NOT NULL,
    description     TEXT,
    category        VARCHAR(50)     NOT NULL,
    price_cents     INTEGER         NOT NULL,
    currency_code   VARCHAR(3)      NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory_images (
    id                  BIGSERIAL       PRIMARY KEY,
    file_path           VARCHAR(500)    NOT NULL,
    position            INTEGER         NOT NULL,
    inventory_item_id   BIGINT          NOT NULL,
    CONSTRAINT fk_inventory_item
        FOREIGN KEY (inventory_item_id)
        REFERENCES inventory_items(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_inventory_images_item_id ON inventory_images(inventory_item_id);
CREATE INDEX idx_inventory_items_sku ON inventory_items(sku);
