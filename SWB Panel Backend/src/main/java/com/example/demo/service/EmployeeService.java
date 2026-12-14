package com.example.demo.service;

import com.example.demo.dto.EmployeeDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.User;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    private final PasswordEncoder passwordEncoder;

    public EmployeeDTO getCurrentEmployee(String username) {
        return toDTO(findEmployee(username));
    }

    @Transactional
    public EmployeeDTO updateProfile(String username, Long phone, String newPassword,
                                     MultipartFile file) throws IOException {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Employee employee = user.getEmployee();

        System.out.println("FILE = " + (file == null ? "null" : file.getOriginalFilename() + " / " + file.getSize()));

        if (phone != null) employee.setPhone(phone);

        if (newPassword != null && !newPassword.isBlank()) {
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);
        }

        if (file != null && !file.isEmpty()) {
            Path dir = Paths.get("uploads/employees");
            Files.createDirectories(dir);

            String original = StringUtils.cleanPath(file.getOriginalFilename());
            String ext = original.contains(".") ? original.substring(original.lastIndexOf(".")).toLowerCase() : "";
            String name = UUID.randomUUID() + ext;

            Files.copy(file.getInputStream(), dir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
            employee.setPhotoPath("uploads/employees/" + name);
        }

        employee.setUpdatedAt(LocalDateTime.now());
        return toDTO(employeeRepository.save(employee));
    }

    private Employee findEmployee(String username) {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getEmployee();
    }


    private EmployeeDTO toDTO(Employee e) {
        return new EmployeeDTO(
                e.getId(),
                e.getFirstName(),
                e.getLastName(),
                e.getEmail(),
                e.getPhone(),
                e.getRole(),
                e.getStatus(),
                e.getCreatedAt(),
                e.getUpdatedAt(),
                e.getBusiness().getId(),
                e.getPhotoPath()
        );
    }

    @Transactional
    public EmployeeDTO createEmployee(EmployeeDTO dto, Long businessId) {
        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        Employee employee = new Employee();
        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setEmail(dto.getEmail());
        employee.setPhone(dto.getPhone());
        employee.setRole(dto.getRole());
        employee.setStatus(dto.getStatus());
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        employee.setBusiness(business);

        Employee savedEmployee = employeeRepository.save(employee);

        userService.createWorkerUser(
                savedEmployee.getEmail(),
                dto.getPassword(),
                businessId,
                savedEmployee.getId()
        );

        return toDTO(savedEmployee);
    }

    @Transactional
    public EmployeeDTO updateEmployee(EmployeeDTO dto, Long businessId) {
        Employee existingEmployee = employeeRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No employee found!"));

        if (!existingEmployee.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingEmployee.setFirstName(dto.getFirstName());
        existingEmployee.setLastName(dto.getLastName());
        existingEmployee.setEmail(dto.getEmail());
        existingEmployee.setPhone(dto.getPhone());
        existingEmployee.setRole(dto.getRole());
        existingEmployee.setStatus(dto.getStatus());
        existingEmployee.setUpdatedAt(LocalDateTime.now());

        return toDTO(employeeRepository.save(existingEmployee));
    }

    @Transactional(readOnly = true)
    public List<EmployeeDTO> getAllEmployeesByBusinessId(Long businessId) {
        return employeeRepository.findByBusinessId(businessId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteEmployee(Long employeeId, Long businessId) {
        Employee existingEmployee = employeeRepository
                .findById(employeeId)
                .orElseThrow(() -> new RuntimeException("No employee found!"));

        if (!existingEmployee.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        userRepository.findByEmployeeId(employeeId).ifPresent(user -> {
            if (user.getUserRole() == User.UserRole.OWNER) {
                throw new RuntimeException("The owner account cannot be deleted");
            }
            userRepository.delete(user);
        });

        employeeRepository.delete(existingEmployee);
    }
}