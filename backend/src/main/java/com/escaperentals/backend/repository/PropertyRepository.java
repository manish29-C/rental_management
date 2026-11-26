package com.escaperentals.backend.repository;

import com.escaperentals.backend.entity.Property;
import com.escaperentals.backend.enums.PropertyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {

    Page<Property> findByStatus(PropertyStatus status, Pageable pageable);
    Page<Property> findByHostId(Long hostId, Pageable pageable);
    Page<Property> findByHostIdAndStatus(Long hostId, PropertyStatus status, Pageable pageable);
    long countByStatus(PropertyStatus status);
    long countByHostId(Long hostId);

    @Query("SELECT p FROM Property p WHERE p.status = 'APPROVED' AND p.isAvailable = true " +
           "AND (:keyword IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(p.city) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(p.address) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:categoryId IS NULL OR p.category.id = :categoryId) " +
           "AND (:minPrice IS NULL OR p.pricePerNight >= :minPrice) " +
           "AND (:maxPrice IS NULL OR p.pricePerNight <= :maxPrice)")
    Page<Property> searchProperties(
        @Param("keyword") String keyword,
        @Param("categoryId") Long categoryId,
        @Param("minPrice") BigDecimal minPrice,
        @Param("maxPrice") BigDecimal maxPrice,
        Pageable pageable
    );

    @Query("SELECT p FROM Property p WHERE p.status = 'APPROVED' AND p.isAvailable = true " +
           "AND p.id NOT IN (" +
           "  SELECT b.property.id FROM Booking b WHERE b.status IN ('PENDING', 'CONFIRMED') " +
           "  AND b.checkInDate < :checkOut AND b.checkOutDate > :checkIn" +
           ")")
    Page<Property> findAvailableProperties(
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut,
        Pageable pageable
    );

    @Query("SELECT p FROM Property p JOIN p.amenities a WHERE a.id IN :amenityIds " +
           "AND p.status = 'APPROVED' GROUP BY p.id HAVING COUNT(DISTINCT a.id) = :amenityCount")
    List<Property> findByAmenities(
        @Param("amenityIds") List<Long> amenityIds,
        @Param("amenityCount") long amenityCount
    );
}
