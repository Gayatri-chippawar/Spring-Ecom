
package com.telusko.SpringEcom.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JWTService {

    @Value("${jwt.secret}")
    private String secretKey;

    // Generate JWT with username and role
    public String generateToken(String username, String role) {

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(
                        new Date(System.currentTimeMillis() + 1000L * 60 * 60 * 3)
                )
                .signWith(getKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Decode secret key
    public Key getKey() {

        byte[] keysBytes = Decoders.BASE64.decode(secretKey);

        return Keys.hmacShaKeyFor(keysBytes);
    }

    // Extract username
    public String extractUserName(String token) {

        return extractClaim(token, Claims::getSubject);
    }

    // Extract role
    public String extractRole(String token) {

        return extractClaim(
                token,
                claims -> claims.get("role", String.class)
        );
    }

    // Extract specific claim
    private <T> T extractClaim(
            String token,
            Function<Claims, T> claimResolver
    ) {

        final Claims claims = extractAllClaims(token);

        return claimResolver.apply(claims);
    }

    // Parse JWT token
    private Claims extractAllClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // Validate JWT token
    public boolean validateToken(
            String token,
            UserDetails userDetails
    ) {

        try {

            final String userName = extractUserName(token);

            return userName.equals(userDetails.getUsername())
                    && !isTokenExpired(token);

        } catch (Exception e) {

            return false;
        }
    }

    // Check token expiration
    private boolean isTokenExpired(String token) {

        return extractExpiration(token).before(new Date());
    }

    // Extract expiration date
    private Date extractExpiration(String token) {

        return extractClaim(token, Claims::getExpiration);
    }
}
