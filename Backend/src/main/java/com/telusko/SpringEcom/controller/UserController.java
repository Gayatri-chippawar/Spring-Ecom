
package com.telusko.SpringEcom.controller;

import com.telusko.SpringEcom.model.User;
import com.telusko.SpringEcom.service.JWTService;
import com.telusko.SpringEcom.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;

    // User Registration
    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody User user) {

        user.setId(0);
        user.setRole("ROLE_USER");

        User savedUser = userService.saveUser(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    // User and Admin Login
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody User user) {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                user.getUsername(),
                                user.getPassword()
                        )
                );

        if (authentication.isAuthenticated()) {

            // Get authenticated user's role
            String role = authentication.getAuthorities()
                    .iterator()
                    .next()
                    .getAuthority();

            // Generate JWT with username and role
            String token = jwtService.generateToken(
                    user.getUsername(),
                    role
            );

            return ResponseEntity.ok(token);
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Login failed");
    }
}
