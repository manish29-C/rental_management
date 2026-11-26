package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.CategoryResponse;
import com.escaperentals.backend.dto.response.AmenityResponse;
import com.escaperentals.backend.entity.Amenity;
import com.escaperentals.backend.entity.Category;
import com.escaperentals.backend.entity.ContactMessage;
import com.escaperentals.backend.repository.AmenityRepository;
import com.escaperentals.backend.repository.CategoryRepository;
import com.escaperentals.backend.repository.ContactMessageRepository;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class MiscController {

    private final CategoryRepository categoryRepository;
    private final AmenityRepository amenityRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final EntityMapper entityMapper;

    // Categories
    @GetMapping("/api/categories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        List<CategoryResponse> categories = categoryRepository.findAll()
            .stream().map(entityMapper::toCategoryResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Categories retrieved", categories));
    }

    @PostMapping("/api/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(@RequestBody Map<String, String> body) {
        Category category = Category.builder()
            .name(body.get("name"))
            .description(body.get("description"))
            .icon(body.get("icon"))
            .build();
        return ResponseEntity.ok(ApiResponse.success("Category created", entityMapper.toCategoryResponse(categoryRepository.save(category))));
    }

    @PutMapping("/api/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Category category = categoryRepository.findById(id).orElseThrow();
        category.setName(body.getOrDefault("name", category.getName()));
        category.setDescription(body.getOrDefault("description", category.getDescription()));
        category.setIcon(body.getOrDefault("icon", category.getIcon()));
        return ResponseEntity.ok(ApiResponse.success("Category updated", entityMapper.toCategoryResponse(categoryRepository.save(category))));
    }

    @DeleteMapping("/api/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteCategory(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Category deleted"));
    }

    // Amenities
    @GetMapping("/api/amenities")
    public ResponseEntity<ApiResponse<List<AmenityResponse>>> getAllAmenities() {
        List<AmenityResponse> amenities = amenityRepository.findAll()
            .stream().map(entityMapper::toAmenityResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Amenities retrieved", amenities));
    }

    @PostMapping("/api/amenities")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AmenityResponse>> createAmenity(@RequestBody Map<String, String> body) {
        Amenity amenity = Amenity.builder().name(body.get("name")).icon(body.get("icon")).build();
        return ResponseEntity.ok(ApiResponse.success("Amenity created", entityMapper.toAmenityResponse(amenityRepository.save(amenity))));
    }

    @DeleteMapping("/api/amenities/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteAmenity(@PathVariable Long id) {
        amenityRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Amenity deleted"));
    }

    // Contact
    @PostMapping("/api/contact")
    public ResponseEntity<ApiResponse<String>> submitContact(@RequestBody Map<String, String> body) {
        ContactMessage message = ContactMessage.builder()
            .name(body.get("name"))
            .email(body.get("email"))
            .subject(body.get("subject"))
            .message(body.get("message"))
            .build();
        contactMessageRepository.save(message);
        return ResponseEntity.ok(ApiResponse.success("Message sent successfully. We'll get back to you soon."));
    }

    @GetMapping("/api/contact/messages")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ContactMessage>>> getAllContactMessages() {
        return ResponseEntity.ok(ApiResponse.success("Messages retrieved", contactMessageRepository.findAll()));
    }
}
