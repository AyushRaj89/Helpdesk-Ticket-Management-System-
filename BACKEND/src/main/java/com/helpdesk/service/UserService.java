package com.helpdesk.service;

import com.helpdesk.dto.response.UserResponse;
import com.helpdesk.entity.Role;
import com.helpdesk.entity.User;
import com.helpdesk.repository.UserRepository;
import org.springframework.stereotype.Service;
import com.helpdesk.exception.ResourceNotFoundException;
import com.helpdesk.entity.Role;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserResponse> getAllUsers() {

        List<User> users = userRepository.findAll();

        return users.stream()
                .map(UserResponse::fromUser)
                .toList();
    }

    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found with id: " + id));

        return UserResponse.fromUser(user);
    }

    public UserResponse updateUserRole(Long id, Role role) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + id));

        user.setRole(role);

        User updatedUser = userRepository.save(user);

        return UserResponse.fromUser(updatedUser);
    }
}