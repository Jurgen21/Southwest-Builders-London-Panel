package com.example.demo.controller;

import com.example.demo.dto.AuthResponseDTO;
import com.example.demo.dto.LoginDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.models.Employee;
import com.example.demo.models.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.JWTService;
import com.example.demo.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final JWTService jwtService;

    record ContactDTO(Long id, String firstName, String lastName, String role) {}

    private User currentUser(String auth) {
        String email = jwtService.extractEmail(auth.substring(7));
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @PostMapping("/createUser")
    public ResponseEntity<UserDTO> createUser(@RequestBody UserDTO userDTO) {
        return ResponseEntity.ok(userService.createUser(userDTO));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> loginUser(@RequestBody LoginDTO loginDTO) {
        return ResponseEntity.ok(userService.loginUser(loginDTO));
    }

    @GetMapping("/getUsers")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<UserDTO>> getUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/deleteUser/{userId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long userId,
            @PathVariable Long businessId) {
        userService.deleteUser(userId, businessId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader("Authorization") String auth) {
        User u = currentUser(auth);
        return Map.of("id", u.getId(), "email", u.getEmail());
    }

    @GetMapping("/contacts/{businessId}")
    public List<ContactDTO> contacts(@PathVariable Long businessId,
                                     @RequestHeader("Authorization") String auth) {
        User me = currentUser(auth);
        if (!me.getBusiness().getId().equals(businessId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return userRepository.findByBusinessId(businessId).stream()
                .map(u -> {
                    Employee e = u.getEmployee();
                    String role = String.valueOf(u.getUserRole());

                    String firstName;
                    String lastName;

                    if (e != null) {
                        firstName = e.getFirstName();
                        lastName = e.getLastName();
                    } else if (role.equals("OWNER")) {
                        firstName = "Boss";
                        lastName = "";
                    } else {
                        firstName = u.getEmail();
                        lastName = "";
                    }

                    return new ContactDTO(u.getId(), firstName, lastName, role);
                })
                .toList();
    }
}