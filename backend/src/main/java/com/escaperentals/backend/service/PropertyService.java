package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.PropertyRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.PropertyResponse;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.PropertyStatus;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ForbiddenException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final CategoryRepository categoryRepository;
    private final AmenityRepository amenityRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final EntityMapper entityMapper;

    public Page<PropertyResponse> getAllApprovedProperties(String keyword, Long categoryId,
                                                          BigDecimal minPrice, BigDecimal maxPrice,
                                                          Pageable pageable) {
        return propertyRepository.searchProperties(keyword, categoryId, minPrice, maxPrice, pageable)
            .map(entityMapper::toPropertyResponse);
    }

    public PropertyResponse getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", id));
        return entityMapper.toPropertyResponse(property);
    }

    public Page<PropertyResponse> getHostProperties(Long hostId, Pageable pageable) {
        return propertyRepository.findByHostId(hostId, pageable)
            .map(entityMapper::toPropertyResponse);
    }

    public Page<PropertyResponse> getAllPropertiesForAdmin(PropertyStatus status, Pageable pageable) {
        if (status != null) {
            return propertyRepository.findByStatus(status, pageable)
                .map(entityMapper::toPropertyResponse);
        }
        return propertyRepository.findAll(pageable).map(entityMapper::toPropertyResponse);
    }

    public PropertyResponse createProperty(PropertyRequest request, Long hostId) {
        User host = userRepository.findById(hostId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", hostId));

        Property property = Property.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .address(request.getAddress())
            .city(request.getCity())
            .state(request.getState())
            .country(request.getCountry())
            .zipCode(request.getZipCode())
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .pricePerNight(request.getPricePerNight())
            .maxGuests(request.getMaxGuests())
            .bedrooms(request.getBedrooms())
            .bathrooms(request.getBathrooms())
            .beds(request.getBeds())
            .host(host)
            .status(PropertyStatus.PENDING_APPROVAL)
            .isAvailable(request.getIsAvailable() != null ? request.getIsAvailable() : true)
            .build();

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
            property.setCategory(category);
        }

        if (request.getAmenityIds() != null && !request.getAmenityIds().isEmpty()) {
            List<Amenity> amenities = amenityRepository.findAllById(request.getAmenityIds());
            property.setAmenities(amenities);
        }

        Property savedProperty = propertyRepository.save(property);

        // Notify all admins
        userRepository.findAll().stream()
            .filter(u -> u.getRole().name().equals("ROLE_ADMIN"))
            .forEach(admin -> notificationService.createNotification(
                admin,
                "New Property Pending Approval",
                String.format("Host %s has listed a new property: %s", host.getFullName(), request.getTitle()),
                NotificationType.PROPERTY_APPROVED,
                savedProperty.getId(), "PROPERTY"
            ));

        return entityMapper.toPropertyResponse(savedProperty);
    }

    public PropertyResponse updateProperty(Long propertyId, PropertyRequest request, Long hostId) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        if (!property.getHost().getId().equals(hostId)) {
            throw new ForbiddenException("You can only update your own properties");
        }

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setState(request.getState());
        property.setCountry(request.getCountry());
        property.setZipCode(request.getZipCode());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
        property.setPricePerNight(request.getPricePerNight());
        property.setMaxGuests(request.getMaxGuests());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setBeds(request.getBeds());
        if (request.getIsAvailable() != null) property.setIsAvailable(request.getIsAvailable());

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
            property.setCategory(category);
        }

        if (request.getAmenityIds() != null) {
            List<Amenity> amenities = amenityRepository.findAllById(request.getAmenityIds());
            property.setAmenities(amenities);
        }

        return entityMapper.toPropertyResponse(propertyRepository.save(property));
    }

    public ApiResponse<String> deleteProperty(Long propertyId, Long hostId) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        if (!property.getHost().getId().equals(hostId)) {
            throw new ForbiddenException("You can only delete your own properties");
        }

        // Delete all images from Cloudinary
        property.getImages().forEach(img -> {
            if (img.getPublicId() != null) cloudinaryService.deleteImage(img.getPublicId());
        });

        propertyRepository.delete(property);
        return ApiResponse.success("Property deleted successfully");
    }

    public PropertyResponse uploadPropertyImages(Long propertyId, Long hostId, List<MultipartFile> files) throws IOException {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        if (!property.getHost().getId().equals(hostId)) {
            throw new ForbiddenException("You can only upload images for your own properties");
        }

        boolean hasPrimary = propertyImageRepository.findByPropertyIdAndIsPrimary(propertyId, true).isPresent();

        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            Map<String, Object> uploadResult = cloudinaryService.uploadImage(file, "properties");

            PropertyImage image = PropertyImage.builder()
                .imageUrl((String) uploadResult.get("url"))
                .publicId((String) uploadResult.get("publicId"))
                .property(property)
                .isPrimary(!hasPrimary && i == 0)
                .build();

            propertyImageRepository.save(image);
            if (!hasPrimary && i == 0) hasPrimary = true;
        }

        return entityMapper.toPropertyResponse(propertyRepository.findById(propertyId).get());
    }

    public ApiResponse<String> deletePropertyImage(Long propertyId, Long imageId, Long hostId) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        if (!property.getHost().getId().equals(hostId)) {
            throw new ForbiddenException("Access denied");
        }

        PropertyImage image = propertyImageRepository.findByIdAndPropertyId(imageId, propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Image not found"));

        if (image.getPublicId() != null) cloudinaryService.deleteImage(image.getPublicId());
        propertyImageRepository.delete(image);

        return ApiResponse.success("Image deleted successfully");
    }

    public PropertyResponse approveProperty(Long propertyId, String adminNote) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        property.setStatus(PropertyStatus.APPROVED);
        property.setAdminNote(adminNote);
        propertyRepository.save(property);

        notificationService.createNotification(
            property.getHost(),
            "Property Approved!",
            String.format("Your property '%s' has been approved and is now live on Escape Rentals.", property.getTitle()),
            NotificationType.PROPERTY_APPROVED,
            property.getId(), "PROPERTY"
        );
        emailService.sendGenericEmail(
            property.getHost().getEmail(),
            "Escape Rentals - Property Approved",
            "<p>Congratulations! Your property <strong>" + property.getTitle() + "</strong> has been approved.</p>"
        );

        return entityMapper.toPropertyResponse(property);
    }

    public PropertyResponse rejectProperty(Long propertyId, String adminNote) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", propertyId));

        property.setStatus(PropertyStatus.REJECTED);
        property.setAdminNote(adminNote);
        propertyRepository.save(property);

        notificationService.createNotification(
            property.getHost(),
            "Property Not Approved",
            String.format("Your property '%s' was not approved. Reason: %s", property.getTitle(), adminNote),
            NotificationType.PROPERTY_REJECTED,
            property.getId(), "PROPERTY"
        );

        return entityMapper.toPropertyResponse(property);
    }
}
