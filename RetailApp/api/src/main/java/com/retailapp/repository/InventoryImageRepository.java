package com.retailapp.repository;

import com.retailapp.entity.InventoryImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryImageRepository extends JpaRepository<InventoryImage, Long> {

    int countByInventoryItemId(Long itemId);
}
