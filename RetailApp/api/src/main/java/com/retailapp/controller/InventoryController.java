package com.retailapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.retailapp.dto.InventoryItemRequest;
import com.retailapp.dto.InventoryItemResponse;
import com.retailapp.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.Validator;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inventory")
public class InventoryController {

    private final InventoryService inventoryService;
    private final Validator validator;
    private final ObjectMapper objectMapper;

    public InventoryController(InventoryService inventoryService,
                               Validator validator,
                               ObjectMapper objectMapper) {
        this.inventoryService = inventoryService;
        this.validator = validator;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    public ResponseEntity<List<InventoryItemResponse>> list() {
        return ResponseEntity.ok(inventoryService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryItemResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.findById(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<InventoryItemResponse> create(
            @RequestPart("item") String itemJson,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) throws Exception {

        InventoryItemRequest request = objectMapper.readValue(itemJson, InventoryItemRequest.class);
        validateRequest(request);

        InventoryItemResponse response = inventoryService.create(request, images);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<InventoryItemResponse> update(
            @PathVariable Long id,
            @RequestPart("item") String itemJson,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) throws Exception {

        InventoryItemRequest request = objectMapper.readValue(itemJson, InventoryItemRequest.class);
        validateRequest(request);

        InventoryItemResponse response = inventoryService.update(id, request, images);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        inventoryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{itemId}/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long itemId, @PathVariable Long imageId) {
        inventoryService.deleteImage(itemId, imageId);
        return ResponseEntity.noContent().build();
    }

    private void validateRequest(InventoryItemRequest request) throws BindException {
        BeanPropertyBindingResult result = new BeanPropertyBindingResult(request, "item");
        validator.validate(request, result);
        if (result.hasErrors()) {
            throw new BindException(result);
        }
    }
}
