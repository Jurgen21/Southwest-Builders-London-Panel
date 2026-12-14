package com.example.demo.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminDTO {

    public record RecentBusiness(Long id, String name, String status) {}

    public record ActivityRow(Long id, LocalDateTime createdAt, String userName,
                              String businessName, String action) {}

    public record Stats(long businesses, long users, long activeToday, long suspended,
                        List<RecentBusiness> recentBusinesses, List<ActivityRow> recentActivity) {}

    public record BusinessRow(Long id, String name, String ownerName, long employeeCount,
                              String status, LocalDateTime createdAt) {}

    public record UserRow(Long id, String firstName, String lastName, String email,
                          String role, String businessName, boolean enabled) {}

    public record ProfileRequest(String email) {}

    public record PasswordRequest(String newPassword) {}
}
