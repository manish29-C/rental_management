package com.escaperentals.backend.dto.response;

import com.escaperentals.backend.enums.PropertyStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PropertyResponse {
    private Long id;
    private String title;
    private String description;
    private String address;
    private String city;
    private String state;
    private String country;
    private String zipCode;
    private Double latitude;
    private Double longitude;
    private BigDecimal pricePerNight;
    private Integer maxGuests;
    private Integer bedrooms;
    private Integer bathrooms;
    private Integer beds;
    private PropertyStatus status;
    private Boolean isAvailable;
    private CategoryResponse category;
    private List<AmenityResponse> amenities;
    private List<PropertyImageResponse> images;
    private UserResponse host;
    private Double averageRating;
    private Long reviewCount;
    private String adminNote;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
