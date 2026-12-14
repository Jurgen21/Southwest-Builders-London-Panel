package com.example.demo.service;

import com.example.demo.dto.AdminDTO.*;
import com.example.demo.models.ActivityLog;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.User;
import com.example.demo.repository.ActivityLogRepository;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final ActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;


    private static String statusOf(Business b) {
        return b.getStatus() == null ? "Active" : b.getStatus().name();
    }

    private ActivityRow toRow(ActivityLog l) {
        return new ActivityRow(l.getId(), l.getCreatedAt(), l.getUserName(), l.getBusinessName(), l.getAction());
    }

    private void passwordValidation(String password) {
        if (password == null || password.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 chars");
        }
        if (!password.matches(".*[A-Za-z].*") || !password.matches(".*[0-9].*")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password needs a letter and a number");
        }
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found"));
    }

    private Business findBusiness(Long id) {
        return businessRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No business found"));
    }

    public void log(String userName, String businessName, String action) {
        ActivityLog entry = new ActivityLog();
        entry.setUserName(userName);
        entry.setBusinessName(businessName);
        entry.setAction(action);
        activityLogRepository.save(entry);
    }


    @Transactional(readOnly = true)
    public Stats getStats() {
        long suspended = businessRepository.findAll().stream()
                .filter(b -> b.getStatus() == Business.BusinessStatus.Suspended)
                .count();
        long activeToday = userRepository.countByLastLoginAtAfter(LocalDate.now().atStartOfDay());

        List<RecentBusiness> recentBusinesses = businessRepository.findTop5ByOrderByIdDesc().stream()
                .map(b -> new RecentBusiness(b.getId(), b.getName(), statusOf(b)))
                .toList();

        List<ActivityRow> recentActivity = activityLogRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(this::toRow)
                .toList();

        return new Stats(businessRepository.count(), userRepository.count(), activeToday,
                suspended, recentBusinesses, recentActivity);
    }

    @Transactional(readOnly = true)
    public List<BusinessRow> getBusinesses() {
        return businessRepository.findAll().stream()
                .map(b -> new BusinessRow(
                        b.getId(),
                        b.getName(),
                        userRepository.findFirstByBusinessIdAndUserRole(b.getId(), User.UserRole.OWNER)
                                .map(User::getEmail).orElse("-"),
                        employeeRepository.countByBusinessId(b.getId()),
                        statusOf(b),
                        b.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void setBusinessStatus(Long id, String status) {
        Business.BusinessStatus newStatus;
        try {
            newStatus = Business.BusinessStatus.valueOf(status);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
        }
        if (newStatus == Business.BusinessStatus.Inactive) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be Active or Suspended");
        }
        Business business = findBusiness(id);
        business.setStatus(newStatus);
        businessRepository.save(business);
        log("Admin", business.getName(),
                newStatus == Business.BusinessStatus.Suspended ? "Suspended business" : "Activated business");
    }

    @Transactional
    public void deleteBusiness(Long id) {
        Business business = findBusiness(id);
        try {
            userRepository.deleteAll(userRepository.findByBusinessId(id));
            businessRepository.delete(business);
            businessRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This business still has data (employees, projects, ...). Remove it first.");
        }
        log("Admin", business.getName(), "Deleted business");
    }

    @Transactional(readOnly = true)
    public List<UserRow> getUsers() {
        return userRepository.findAll().stream()
                .map(u -> {
                    Employee e = u.getEmployee();
                    String first = e != null ? e.getFirstName()
                            : u.getUserRole() == User.UserRole.OWNER ? "Owner" : u.getEmail();
                    String last = e != null ? e.getLastName() : "";
                    String business = u.getBusiness() != null ? u.getBusiness().getName() : "-";
                    return new UserRow(u.getId(), first, last, u.getEmail(),
                            u.getUserRole().name(), business, u.isEnabled());
                })
                .toList();
    }

    @Transactional
    public void setUserEnabled(Long id, boolean enabled) {
        User user = findUser(id);
        if (user.getUserRole() == User.UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "The admin cannot be disabled");
        }
        user.setEnabled(enabled);
        userRepository.save(user);
        log("Admin", user.getBusiness() != null ? user.getBusiness().getName() : "-",
                (enabled ? "Enabled user " : "Disabled user ") + user.getEmail());
    }

    @Transactional
    public void resetPassword(Long id, String newPassword) {
        passwordValidation(newPassword);
        User user = findUser(id);
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log("Admin", user.getBusiness() != null ? user.getBusiness().getName() : "-",
                "Reset password for " + user.getEmail());
    }

    @Transactional(readOnly = true)
    public List<ActivityRow> getActivity() {
        return activityLogRepository.findTop100ByOrderByCreatedAtDesc().stream()
                .map(this::toRow)
                .toList();
    }


    @Transactional
    public void updateProfile(String currentEmail, String newEmail) {
        if (newEmail == null || newEmail.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email cannot be empty");
        }
        User me = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found"));
        if (!newEmail.equals(currentEmail) && userRepository.existsByEmail(newEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }
        me.setEmail(newEmail);
        userRepository.save(me);
    }

    @Transactional
    public void changePassword(String email, String newPassword) {
        passwordValidation(newPassword);
        User me = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found"));
        me.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(me);
    }
}
