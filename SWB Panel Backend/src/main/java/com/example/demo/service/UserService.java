package com.example.demo.service;

import com.example.demo.dto.AuthResponseDTO;
import com.example.demo.dto.LoginDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.User;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JWTService jwtService;

    private void passwordValidation(String password) {
        if (password == null) {
            throw new RuntimeException("Password cannot be empty");
        } else if (password.length() < 8) {
            throw new RuntimeException("Password must be at least 8 chars");
        } else if (!password.matches(".*[A-Za-z].*")) {
            throw new RuntimeException("Password must contain at least one letter");
        } else if (!password.matches(".*[0-9].*")) {
            throw new RuntimeException("Password must contain at least one number");
        }
    }

    public UserDTO createUser(UserDTO dto) {
        if (dto.getUserRole() != User.UserRole.OWNER) {
            throw new RuntimeException("Only an owner can be registered here");
        }
        if (userRepository.existsByBusinessId(dto.getBusinessId())) {
            throw new RuntimeException("This business already has an owner");
        }
        return saveUser(dto);
    }

    public UserDTO createWorkerUser(String email, String password, Long businessId, Long employeeId) {
        return saveUser(new UserDTO(null, email, password, User.UserRole.EMPLOYEE, businessId, employeeId));
    }

    private UserDTO saveUser(UserDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        User user = new User();

        Business business = businessRepository.findById(dto.getBusinessId())
                .orElseThrow(() -> new RuntimeException("No business found!"));
        user.setBusiness(business);

        Employee employee = null;
        if (dto.getEmployeeId() != null) {
            employee = employeeRepository.findById(dto.getEmployeeId())
                    .orElseThrow(() -> new RuntimeException("No employee found!"));
        }
        user.setEmployee(employee);

        user.setEmail(dto.getEmail());

        passwordValidation(dto.getPassword());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setUserRole(dto.getUserRole());

        User savedUser = userRepository.save(user);

        return new UserDTO(
                savedUser.getId(),
                savedUser.getEmail(),
                null,
                savedUser.getUserRole(),
                savedUser.getBusiness().getId(),
                savedUser.getEmployee() != null ? savedUser.getEmployee().getId() : null
        );
    }

    public UserDTO updateUser(UserDTO dto) {
        User existingUser = userRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No user found!"));

        if (!existingUser.getBusiness().getId().equals(dto.getBusinessId())) {
            throw new RuntimeException("Unauthorized update!");
        }

        Employee employee = null;
        if (dto.getEmployeeId() != null) {
            employee = employeeRepository.findById(dto.getEmployeeId())
                    .orElseThrow(() -> new RuntimeException("No employee found!"));
        }

        existingUser.setEmail(dto.getEmail());

        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            passwordValidation(dto.getPassword());
            existingUser.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        existingUser.setUserRole(dto.getUserRole());
        existingUser.setEmployee(employee);

        User updatedUser = userRepository.save(existingUser);

        return new UserDTO(
                updatedUser.getId(),
                updatedUser.getEmail(),
                null,
                updatedUser.getUserRole(),
                updatedUser.getBusiness().getId(),
                updatedUser.getEmployee() != null ? updatedUser.getEmployee().getId() : null
        );
    }

    public AuthResponseDTO loginUser(LoginDTO dto) {
        User user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        String token = jwtService.generateToken(user);

        if (!user.isEnabled()) {
            throw new RuntimeException("This account is disabled");
        }
        if (user.getBusiness() != null
                && user.getBusiness().getStatus() == Business.BusinessStatus.Suspended) {
            throw new RuntimeException("This business is suspended");
        }
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        return new AuthResponseDTO(
                "Login successful",
                token,
                user.getUserRole().name(),
                user.getBusiness() != null ? user.getBusiness().getId() : null,
                user.getEmployee() != null ? user.getEmployee().getId() : null
        );

    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(user -> new UserDTO(
                        user.getId(),
                        user.getEmail(),
                        null,
                        user.getUserRole(),
                        user.getBusiness() != null ? user.getBusiness().getId() : null,
                        user.getEmployee() != null ? user.getEmployee().getId() : null
                ))
                .collect(Collectors.toList());
    }

    public void deleteUser(Long userId, Long businessId) {
        User existingUser = userRepository
                .findById(userId)
                .orElseThrow(() -> new RuntimeException("No user found!"));

        if (!existingUser.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        userRepository.delete(existingUser);
    }
}