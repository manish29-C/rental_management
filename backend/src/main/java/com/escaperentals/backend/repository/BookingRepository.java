package com.escaperentals.backend.repository;

import com.escaperentals.backend.entity.Booking;
import com.escaperentals.backend.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Page<Booking> findByUserId(Long userId, Pageable pageable);
    Page<Booking> findByPropertyId(Long propertyId, Pageable pageable);
    Page<Booking> findByPropertyHostId(Long hostId, Pageable pageable);
    Page<Booking> findByUserIdAndStatus(Long userId, BookingStatus status, Pageable pageable);
    Page<Booking> findByPropertyHostIdAndStatus(Long hostId, BookingStatus status, Pageable pageable);

    Optional<Booking> findByIdAndUserId(Long id, Long userId);
    Optional<Booking> findByIdAndPropertyHostId(Long id, Long hostId);

    long countByStatus(BookingStatus status);
    long countByPropertyId(Long propertyId);
    long countByPropertyHostId(Long hostId);

    // Check for overlapping bookings (conflict detection)
    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.property.id = :propertyId " +
           "AND b.status IN ('PENDING', 'CONFIRMED') " +
           "AND b.checkInDate < :checkOut AND b.checkOutDate > :checkIn " +
           "AND b.id != :excludeBookingId")
    boolean hasOverlappingBookings(
        @Param("propertyId") Long propertyId,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut,
        @Param("excludeBookingId") Long excludeBookingId
    );

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.property.id = :propertyId " +
           "AND b.status IN ('PENDING', 'CONFIRMED') " +
           "AND b.checkInDate < :checkOut AND b.checkOutDate > :checkIn")
    boolean hasOverlappingBookings(
        @Param("propertyId") Long propertyId,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut
    );

    @Query("SELECT b FROM Booking b WHERE b.user.id = :userId AND b.property.id = :propertyId " +
           "AND b.status = 'COMPLETED'")
    List<Booking> findCompletedBookingsByUserAndProperty(
        @Param("userId") Long userId,
        @Param("propertyId") Long propertyId
    );

    // Bookings that are confirmed and past check-out date
    @Query("SELECT b FROM Booking b WHERE b.status = 'CONFIRMED' AND b.checkOutDate < :today")
    List<Booking> findBookingsToComplete(@Param("today") LocalDate today);
}
