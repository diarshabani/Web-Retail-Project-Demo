package com.retailapp.repository;

import com.retailapp.entity.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {

    boolean existsBySku(String sku);

    Optional<InventoryItem> findBySku(String sku);

    @Query("SELECT MAX(i.sku) FROM InventoryItem i WHERE i.sku LIKE CONCAT(:prefix, '%')")
    Optional<String> findMaxSkuByPrefix(@Param("prefix") String prefix);
}
