
package com.telusko.SpringEcom.service;

import com.telusko.SpringEcom.model.User;
import com.telusko.SpringEcom.repo.UserRepo;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class UserService {

    private final UserRepo userRepo;

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder(12);

    public UserService(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    // Normal registration
    public User saveUser(User user) {

        if (userRepo.findByUsername(user.getUsername()) != null) {
            throw new RuntimeException("Username already exists");
        }

        user.setPassword(encoder.encode(user.getPassword()));
        user.setRole("ROLE_USER");

        return userRepo.save(user);
    }

    // Google registration/login
    public User saveGoogleUser(String email) {

        User existingUser = userRepo.findByUsername(email);

        if (existingUser != null) {
            return existingUser;
        }

        User user = new User();

        user.setUsername(email);

        // Random password because Google users authenticate through Google.
        user.setPassword(
                encoder.encode(UUID.randomUUID().toString())
        );

        user.setRole("ROLE_USER");

        return userRepo.save(user);
    }
}
