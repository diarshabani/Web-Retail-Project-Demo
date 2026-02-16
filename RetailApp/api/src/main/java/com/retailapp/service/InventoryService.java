package com.retailapp.service;

import com.retailapp.dto.InventoryItemRequest;
import com.retailapp.dto.InventoryItemResponse;
import com.retailapp.entity.InventoryImage;
import com.retailapp.entity.InventoryItem;
import com.retailapp.repository.InventoryImageRepository;
import com.retailapp.repository.InventoryItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.retailapp.entity.Category;

import java.util.List;
import java.util.Map;

@Service
public class InventoryService {

    private static final Map<Category, String> CATEGORY_PREFIX = Map.of(
            Category.TOPS, "TOP",
            Category.BOTTOMS, "BOT",
            Category.SHOES, "SHO",
            Category.HATS, "HAT"
    );

    private final InventoryItemRepository itemRepository;
    private final InventoryImageRepository imageRepository;
    private final ImageStorageService storageService;

    public InventoryService(InventoryItemRepository itemRepository,
                            InventoryImageRepository imageRepository,
                            ImageStorageService storageService) {
        this.itemRepository = itemRepository;
        this.imageRepository = imageRepository;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public List<InventoryItemResponse> findAll() {
        return itemRepository.findAll().stream()
                .map(InventoryItemResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public InventoryItemResponse findById(Long id) {
        InventoryItem item = itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found"));
        return InventoryItemResponse.from(item);
    }

    @Transactional
    public InventoryItemResponse create(InventoryItemRequest request, List<MultipartFile> imageFiles) {
        InventoryItem item = new InventoryItem();
        applyFields(item, request);
        item.setSku(generateSku(request.getCategory()));
        item = itemRepository.save(item);

        if (imageFiles != null) {
            addImages(item, imageFiles);
        }

        return InventoryItemResponse.from(item);
    }

    @Transactional
    public InventoryItemResponse update(Long id, InventoryItemRequest request, List<MultipartFile> imageFiles) {
        InventoryItem item = itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found"));

        // Preserve existing SKU (immutable after creation)
        applyFields(item, request);

        if (imageFiles != null && !imageFiles.isEmpty()) {
            int currentCount = item.getImages().size();
            if (currentCount + imageFiles.size() > 5) {
                throw new ImageLimitExceededException(
                        "Cannot add " + imageFiles.size() + " images. Item already has " + currentCount + " (max 5).");
            }
            addImages(item, imageFiles);
        }

        item = itemRepository.save(item);
        return InventoryItemResponse.from(item);
    }

    @Transactional
    public void delete(Long id) {
        InventoryItem item = itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found"));

        // Delete image files from storage
        for (InventoryImage image : item.getImages()) {
            storageService.delete(image.getFilePath());
        }

        itemRepository.delete(item);
    }

    @Transactional
    public void deleteImage(Long itemId, Long imageId) {
        InventoryItem item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found"));

        InventoryImage image = item.getImages().stream()
                .filter(img -> img.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Image not found"));

        storageService.delete(image.getFilePath());
        item.getImages().remove(image);
        itemRepository.save(item);
    }

    private String generateSku(Category category) {
        String prefix = CATEGORY_PREFIX.getOrDefault(category, "GEN");
        String searchPrefix = prefix + "-";
        return itemRepository.findMaxSkuByPrefix(searchPrefix)
                .map(maxSku -> {
                    String numPart = maxSku.substring(searchPrefix.length());
                    try {
                        int next = Integer.parseInt(numPart) + 1;
                        return String.format("%s-%03d", prefix, next);
                    } catch (NumberFormatException ex) {
                        return prefix + "-001";
                    }
                })
                .orElse(prefix + "-001");
    }

    private void applyFields(InventoryItem item, InventoryItemRequest request) {
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setPriceCents(request.getPriceCents());
        item.setCurrencyCode(request.getCurrencyCode());
    }

    private void addImages(InventoryItem item, List<MultipartFile> files) {
        int currentCount = item.getImages().size();
        if (currentCount + files.size() > 5) {
            throw new ImageLimitExceededException(
                    "Cannot add " + files.size() + " images. Item already has " + currentCount + " (max 5).");
        }

        int position = currentCount;
        for (MultipartFile file : files) {
            String storedName = storageService.store(file);
            InventoryImage image = new InventoryImage();
            image.setFilePath(storedName);
            image.setPosition(position++);
            image.setInventoryItem(item);
            item.getImages().add(image);
        }
    }

    public static class DuplicateSkuException extends RuntimeException {
        public DuplicateSkuException(String message) { super(message); }
    }

    public static class ImageLimitExceededException extends RuntimeException {
        public ImageLimitExceededException(String message) { super(message); }
    }
}
