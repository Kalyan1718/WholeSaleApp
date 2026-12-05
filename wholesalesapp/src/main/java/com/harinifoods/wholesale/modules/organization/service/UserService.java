package com.harinifoods.wholesale.modules.organization.service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.InvalidCredentialsException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.organization.dto.RoleDto;
import com.harinifoods.wholesale.modules.organization.dto.UserCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.UserDto;
import com.harinifoods.wholesale.modules.organization.model.Branch;
import com.harinifoods.wholesale.modules.organization.model.Role;
import com.harinifoods.wholesale.modules.organization.model.User;
import com.harinifoods.wholesale.modules.organization.repo.BranchRepository;
import com.harinifoods.wholesale.modules.organization.repo.RoleRepository;
import com.harinifoods.wholesale.modules.organization.repo.UserRepository;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BranchRepository branchRepository;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       BranchRepository branchRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.branchRepository = branchRepository;
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
        return toDto(user);
    }

    @Transactional
    public UserDto login(String mobile, String password) {
        if (mobile == null || mobile.isBlank()) {
            throw new InvalidCredentialsException("Incorrect mobile number, Please check mobile number");
        }
        User user = userRepository.findByMobile(mobile.trim())
                .orElseThrow(() -> new InvalidCredentialsException("Incorrect mobile number, Please check mobile number"));

        if (password == null || !password.equals(user.getPasswordHash())) {
            throw new InvalidCredentialsException("Please check your password");
        }

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
        return toDto(user);
    }

    public List<RoleDto> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(r -> RoleDto.builder()
                        .id(r.getId())
                        .name(r.getName())
                        .description(r.getDescription())
                        .status(r.getStatus())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDto createUser(UserCreateRequest request) {
        Branch branch = null;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId()).orElse(null);
        }

        Set<Role> assignedRoles = new HashSet<>();
        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            for (String roleName : request.getRoles()) {
                roleRepository.findByName(roleName).ifPresent(assignedRoles::add);
            }
        }

        User user = User.builder()
                .branch(branch)
                .name(request.getName())
                .email(request.getEmail())
                .mobile(request.getMobile())
                .passwordHash(request.getPassword()) // plaintext or hash placeholder
                .status(request.getStatus() != null ? request.getStatus() : "Active")
                .roles(assignedRoles)
                .build();

        User saved = userRepository.save(user);
        return toDto(saved);
    }

    public UserDto toDto(User user) {
        if (user == null) return null;

        Set<String> roleNames = Collections.emptySet();
        if (user.getRoles() != null) {
            roleNames = user.getRoles().stream()
                    .map(Role::getName)
                    .collect(Collectors.toSet());
        }

        return UserDto.builder()
                .id(user.getId())
                .branchId(user.getBranch() != null ? user.getBranch().getId() : null)
                .branchName(user.getBranch() != null ? user.getBranch().getName() : null)
                .name(user.getName())
                .email(user.getEmail())
                .mobile(user.getMobile())
                .status(user.getStatus())
                .lastLogin(user.getLastLogin())
                .createdAt(user.getCreatedAt())
                .roles(roleNames)
                .build();
    }
}
