package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.PropertyResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.entity.WishlistItem;
import com.escaperentals.backend.entity.Property;
import com.escaperentals.backend.repository.PropertyRepository;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.repository.WishlistRepository;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistRepository wishlistRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final EntityMapper entityMapper;

    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PropertyResponse>>> getWishlist(Authentication auth) {
        User user = getCurrentUser(auth);
        List<PropertyResponse> wishlist = wishlistRepository.findByUserId(user.getId())
            .stream()
            .map(item -> entityMapper.toPropertyResponse(item.getProperty()))
            .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Wishlist retrieved", wishlist));
    }

    @PostMapping("/{propertyId}")
    public ResponseEntity<ApiResponse<String>> addToWishlist(
            @PathVariable Long propertyId, Authentication auth) {
        User user = getCurrentUser(auth);
        if (wishlistRepository.existsByUserIdAndPropertyId(user.getId(), propertyId)) {
            return ResponseEntity.ok(ApiResponse.success("Property already in wishlist"));
        }
        Property property = propertyRepository.findById(propertyId).orElseThrow();
        WishlistItem item = WishlistItem.builder().user(user).property(property).build();
        wishlistRepository.save(item);
        return ResponseEntity.ok(ApiResponse.success("Property added to wishlist"));
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<ApiResponse<String>> removeFromWishlist(
            @PathVariable Long propertyId, Authentication auth) {
        User user = getCurrentUser(auth);
        wishlistRepository.deleteByUserIdAndPropertyId(user.getId(), propertyId);
        return ResponseEntity.ok(ApiResponse.success("Property removed from wishlist"));
    }

    @GetMapping("/{propertyId}/check")
    public ResponseEntity<ApiResponse<Boolean>> checkWishlist(
            @PathVariable Long propertyId, Authentication auth) {
        User user = getCurrentUser(auth);
        boolean exists = wishlistRepository.existsByUserIdAndPropertyId(user.getId(), propertyId);
        return ResponseEntity.ok(ApiResponse.success("Check result", exists));
    }
}
