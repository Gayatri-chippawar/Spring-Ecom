package com.telusko.SpringEcom.repo;

import com.telusko.SpringEcom.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepo extends JpaRepository<User,Integer> {
    User findByUsername(String username);
}
