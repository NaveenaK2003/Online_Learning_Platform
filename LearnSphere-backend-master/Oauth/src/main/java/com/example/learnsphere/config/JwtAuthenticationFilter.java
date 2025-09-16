package com.example.learnsphere.config;
import com.example.learnsphere.entity.User;
import com.example.learnsphere.service.UserService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;

    public JwtAuthenticationFilter(JwtTokenProvider jwtTokenProvider, UserService userService) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        try {
            String jwt = getJwtFromRequest(request);
            
            if (jwt != null) {
                System.out.println("JWT token found: " + jwt.substring(0, Math.min(20, jwt.length())) + "...");
            }

            if(StringUtils.hasText(jwt) && jwtTokenProvider.validateToken(jwt)){
                String email = jwtTokenProvider.getEmailFromJWT(jwt);
                System.out.println("JWT token validated for email: " + email);
                User user = userService.getByEmail(email);
                if(user != null){
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            user, null, null
                    );
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("Authentication set for user: " + user.getEmail());
                } else {
                    System.out.println("User not found for email: " + email);
                }
            } else {
                System.out.println("JWT token validation failed or token is empty");
            }
        } catch (Exception ex){
            System.out.println("JWT authentication error: " + ex.getMessage());
            ex.printStackTrace();
        }

        filterChain.doFilter(request, response);
    }

    private String getJwtFromRequest(HttpServletRequest request){
        String bearerToken = request.getHeader("Authorization");
        System.out.println("Authorization header: " + bearerToken);
        if(StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")){
            String token = bearerToken.substring(7);
            System.out.println("Extracted JWT token: " + token.substring(0, Math.min(20, token.length())) + "...");
            return token;
        }
        System.out.println("No valid Authorization header found");
        return null;
    }
}

