
package com.telusko.SpringEcom.config;

import com.telusko.SpringEcom.model.User;
import com.telusko.SpringEcom.service.JWTService;
import com.telusko.SpringEcom.service.UserService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2SuccessHandler
        implements AuthenticationSuccessHandler {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTService jwtService;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {

        // Get authenticated Google user
        OAuth2User oauth2User =
                (OAuth2User) authentication.getPrincipal();

        // Extract Google email
        String email = oauth2User.getAttribute("email");

        if (email == null || email.isBlank()) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Google email not available"
            );
            return;
        }

        // Find existing user or register new Google user
        User user = userService.saveGoogleUser(email);

        // Generate your application's JWT
        String token = jwtService.generateToken(
                user.getUsername(),
                user.getRole()
        );
        // Redirect to React frontend with JWT
        String redirectUrl =
                "http://localhost:5173/oauth-success?token=" +
                        URLEncoder.encode(
                                token,
                                StandardCharsets.UTF_8
                        );

        response.sendRedirect(redirectUrl);
    }
}
