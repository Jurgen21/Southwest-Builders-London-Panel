package com.example.demo.service;

import com.example.demo.dto.MessagesDTO;
import com.example.demo.models.*;
import com.example.demo.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessagesService {

    private final MessagesRepository messagesRepository;
    private final UserRepository userRepository;
    private final ProjectsRepository projectsRepository;
    private final BusinessRepository businessRepository;

    public MessagesDTO createMessage(MessagesDTO dto, Long businessId) {
        Messages messages = new Messages();

        User sender = userRepository
                .findById(dto.getSenderId())
                .orElseThrow(() -> new RuntimeException("No user found!"));
        messages.setSender(sender);

        User receiver = userRepository
                .findById(dto.getReceiverId())
                .orElseThrow(() -> new RuntimeException("No employee found!"));
        messages.setReceiver(receiver);

        Projects projects = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("No project found!"));
        messages.setProjects(projects);

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        messages.setBusiness(business);

        messages.setText(dto.getText());
        messages.setSentAt(LocalDateTime.now());
        messages.setUpdatedAt(LocalDateTime.now());

        Messages savedMessages = messagesRepository.save(messages);

        if (sender.getId().equals(receiver.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You can't message yourself");
        }

        if (!receiver.getBusiness().getId().equals(businessId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Receiver is not in your business");
        }

        return new MessagesDTO(
                savedMessages.getId(),
                savedMessages.getSender().getId(),
                savedMessages.getReceiver().getId(),
                savedMessages.getProjects().getId(),
                savedMessages.getText(),
                savedMessages.getSentAt(),
                savedMessages.getUpdatedAt(),
                savedMessages.getBusiness().getId()
        );
    }

    public MessagesDTO updateMessage(MessagesDTO dto, Long businessId) {
        Messages existingMessage = messagesRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No message found!"));

        if (!existingMessage.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingMessage.setText(dto.getText());
        existingMessage.setUpdatedAt(LocalDateTime.now());

        Messages updateMessage = messagesRepository.save(existingMessage);

        return new MessagesDTO(
                updateMessage.getId(),
                updateMessage.getSender().getId(),
                updateMessage.getReceiver().getId(),
                updateMessage.getProjects().getId(),
                updateMessage.getText(),
                updateMessage.getSentAt(),
                updateMessage.getUpdatedAt(),
                updateMessage.getBusiness().getId()
        );
    }

    public List<MessagesDTO> getAllMessages(Long businessId) {
        return messagesRepository.findByBusinessId(businessId)
                .stream()
                .map(messages -> new MessagesDTO(
                        messages.getId(),
                        messages.getSender().getId(),
                        messages.getReceiver().getId(),
                        messages.getProjects().getId(),
                        messages.getText(),
                        messages.getSentAt(),
                        messages.getUpdatedAt(),
                        messages.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteMessage(Long messageId, Long businessId) {
        Messages existingMessage = messagesRepository
                .findById(messageId)
                .orElseThrow(() -> new RuntimeException("No message found!"));

        if (!existingMessage.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        messagesRepository.delete(existingMessage);
    }

    @Transactional
    public MessagesDTO createMessage(MessagesDTO dto, Principal principal) {
        User sender = userRepository.findById(Long.parseLong(principal.getName()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        dto.setSenderId(sender.getId());
        return createMessage(dto, sender.getBusiness().getId());
    }
}