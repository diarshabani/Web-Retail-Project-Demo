package com.retailapp.dto;

import com.retailapp.entity.Category;
import com.retailapp.entity.InventoryImage;
import com.retailapp.entity.InventoryItem;

import java.util.List;

public class InventoryItemResponse {

    private Long id;
    private String sku;
    private String name;
    private String description;
    private Category category;
    private Integer priceCents;
    private String currencyCode;
    private List<ImageResponse> images;

    public static InventoryItemResponse from(InventoryItem item) {
        InventoryItemResponse r = new InventoryItemResponse();
        r.id = item.getId();
        r.sku = item.getSku();
        r.name = item.getName();
        r.description = item.getDescription();
        r.category = item.getCategory();
        r.priceCents = item.getPriceCents();
        r.currencyCode = item.getCurrencyCode();
        r.images = item.getImages().stream()
                .map(ImageResponse::from)
                .toList();
        return r;
    }

    public Long getId() { return id; }
    public String getSku() { return sku; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public Category getCategory() { return category; }
    public Integer getPriceCents() { return priceCents; }
    public String getCurrencyCode() { return currencyCode; }
    public List<ImageResponse> getImages() { return images; }

    public static class ImageResponse {
        private Long id;
        private String url;
        private Integer position;

        public static ImageResponse from(InventoryImage img) {
            ImageResponse r = new ImageResponse();
            r.id = img.getId();
            r.url = "/uploads/" + img.getFilePath();
            r.position = img.getPosition();
            return r;
        }

        public Long getId() { return id; }
        public String getUrl() { return url; }
        public Integer getPosition() { return position; }
    }
}
