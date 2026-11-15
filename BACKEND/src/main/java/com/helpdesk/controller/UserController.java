package com.helpdesk.controller;

import com.helpdesk.dto.response.UserResponse;
import com.helpdesk.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.helpdesk.dto.request.UpdateRoleRequest;
import jakarta.validation.Valid;


import java.util.List;

@RestController
@RequestMapping("/api/users")

public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public String profile(Authentication authentication) {
        return "Authenticated user: " + authentication.getName();
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRoleRequest request) {

        return userService.updateUserRole(id, request.getRole());
    }

    @GetMapping("/agent")
    @PreAuthorize("hasRole('AGENT')")
    public String agentOnly() {
        return "Welcome Agent!";
    }
}