package com.example.demo;

import com.example.demo.models.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.JWTService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JWTService jwtService;
    private final UserRepository userRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            String header = accessor.getFirstNativeHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                throw new MessageDeliveryException("Missing token");
            }

            String token = header.substring(7);
            String email;

            try {
                email = jwtService.extractEmail(token);
            } catch (Exception e) {
                throw new MessageDeliveryException("Invalid or expired token");
            }

            if (!jwtService.isTokenValid(token, email)) {
                throw new MessageDeliveryException("Invalid token");
            }

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new MessageDeliveryException("User not found"));

            String role = jwtService.extractRole(token);
            String principalName = String.valueOf(user.getId());

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    principalName,
                    null,
                    List.of(new SimpleGrantedAuthority(role))
            );
            accessor.setUser(authentication);
        }
        return message;
    }
}