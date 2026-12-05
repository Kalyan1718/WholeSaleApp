package com.harinifoods.wholesale.modules.organization.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.organization.dto.RoleDto;
import com.harinifoods.wholesale.modules.organization.dto.UserCreateRequest;
import com.harinifoods.wholesale.modules.organization.dto.UserDto;
import com.harinifoods.wholesale.modules.organization.dto.UserLoginRequest;
import com.harinifoods.wholesale.modules.organization.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/users")
@CrossOrigin(origins = "*")
@Tag(name = "User & Access Management", description = "Endpoints for managing ERP platform users and security roles")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @RequireRole({RoleType.ADMIN})
    @Operation(summary = "Get all users", description = "Retrieves all users across branches with their assigned roles")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getAllUsers()));
    }

    @GetMapping("/{id}")
    @RequireRole({RoleType.ADMIN})
    @Operation(summary = "Get user by ID", description = "Retrieves user details and roles")
    public ResponseEntity<ApiResponse<UserDto>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserById(id)));
    }

    @PostMapping(value = "/login", consumes = "application/json")
    @Operation(summary = "User Login (JSON)", description = "Validates user by registered mobile and password in JSON body")
    public ResponseEntity<ApiResponse<UserDto>> loginJson(@RequestBody UserLoginRequest request) {
        String mobile = (request != null) ? request.getMobile() : null;
        String password = (request != null) ? request.getPassword() : null;
        UserDto user = userService.login(mobile, password);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", user));
    }

    @PostMapping(value = "/login", consumes = "!application/json")
    @Operation(summary = "User Login (Params/Form)", description = "Validates user by registered mobile and password passed as parameters or form")
    public ResponseEntity<ApiResponse<UserDto>> loginParams(
            @RequestParam(name = "mobile", required = false) String mobile,
            @RequestParam(name = "password", required = false) String password) {
        UserDto user = userService.login(mobile, password);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", user));
    }

    @PostMapping
    @RequireRole({RoleType.ADMIN})
    @Operation(summary = "Create user", description = "Creates a new system user and assigns roles")
    public ResponseEntity<ApiResponse<UserDto>> createUser(@Valid @RequestBody UserCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.createUser(request)));
    }

    @GetMapping("/roles")
    @RequireRole({RoleType.ADMIN})
    @Operation(summary = "Get all roles", description = "Retrieves list of system access roles")
    public ResponseEntity<ApiResponse<List<RoleDto>>> getAllRoles() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getAllRoles()));
    }
}
