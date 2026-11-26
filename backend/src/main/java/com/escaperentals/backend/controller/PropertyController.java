package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.request.PropertyRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.PropertyResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.enums.PropertyStatus;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    // Public endpoints
    @GetMapping
    public ResponseEntity<ApiResponse<Page<PropertyResponse>>> getAllProperties(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
        Page<PropertyResponse> properties = propertyService.getAllApprovedProperties(
            keyword, categoryId, minPrice, maxPrice, PageRequest.of(page, size, sort)
        );
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved", properties));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyResponse>> getPropertyById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Property retrieved", propertyService.getPropertyById(id)));
    }

    // Host endpoints
    @GetMapping("/host/my-properties")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<Page<PropertyResponse>>> getMyProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved",
            propertyService.getHostProperties(host.getId(), PageRequest.of(page, size, Sort.by("createdAt").descending()))
        ));
    }

    @PostMapping
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<PropertyResponse>> createProperty(
            @Valid @RequestBody PropertyRequest request, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Property created", propertyService.createProperty(request, host.getId())));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<PropertyResponse>> updateProperty(
            @PathVariable Long id, @Valid @RequestBody PropertyRequest request, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Property updated", propertyService.updateProperty(id, request, host.getId())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<String>> deleteProperty(@PathVariable Long id, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(propertyService.deleteProperty(id, host.getId()));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<PropertyResponse>> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files,
            Authentication auth) throws IOException {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Images uploaded", propertyService.uploadPropertyImages(id, host.getId(), files)));
    }

    @DeleteMapping("/{propertyId}/images/{imageId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<String>> deleteImage(
            @PathVariable Long propertyId, @PathVariable Long imageId, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(propertyService.deletePropertyImage(propertyId, imageId, host.getId()));
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<PropertyResponse>>> getAllPropertiesAdmin(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PropertyStatus statusEnum = status != null ? PropertyStatus.valueOf(status.toUpperCase()) : null;
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved",
            propertyService.getAllPropertiesForAdmin(statusEnum, PageRequest.of(page, size, Sort.by("createdAt").descending()))
        ));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponse>> approveProperty(
            @PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String note = body != null ? body.get("note") : null;
        return ResponseEntity.ok(ApiResponse.success("Property approved", propertyService.approveProperty(id, note)));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponse>> rejectProperty(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Property rejected", propertyService.rejectProperty(id, body.get("note"))));
    }
}
