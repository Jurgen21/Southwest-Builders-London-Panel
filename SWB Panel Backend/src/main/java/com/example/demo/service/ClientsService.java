package com.example.demo.service;

import com.example.demo.dto.ClientsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Clients;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.ClientsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class ClientsService {

    private final ClientsRepository clientsRepository;
    private final BusinessRepository businessRepository;

    public ClientsDTO createClient(ClientsDTO dto, Long businessId) {
        Clients client = new Clients();
        client.setFirstName(dto.getFirstName());
        client.setLastName(dto.getLastName());
        client.setEmail(dto.getEmail());
        client.setPhone(dto.getPhone());
        client.setCreatedAt(LocalDateTime.now());
        client.setUpdatedAt(LocalDateTime.now());
        client.setAddress(dto.getAddress());

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        client.setBusiness(business);

        Clients saveClient = clientsRepository.save(client);

        return new ClientsDTO(
                saveClient.getId(),
                saveClient.getFirstName(),
                saveClient.getLastName(),
                saveClient.getEmail(),
                saveClient.getPhone(),
                saveClient.getAddress(),
                saveClient.getCreatedAt(),
                saveClient.getUpdatedAt(),
                saveClient.getBusiness().getId()
        );
    }

    public ClientsDTO updateClient(ClientsDTO dto, Long businessId) {
        Clients existingClient = clientsRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No client found!"));

        if (!existingClient.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingClient.setFirstName(dto.getFirstName());
        existingClient.setLastName(dto.getLastName());
        existingClient.setEmail(dto.getEmail());
        existingClient.setPhone(dto.getPhone());
        existingClient.setUpdatedAt(LocalDateTime.now());
        existingClient.setAddress(dto.getAddress());

        Clients updateClient = clientsRepository.save(existingClient);

        return new ClientsDTO(
                updateClient.getId(),
                updateClient.getFirstName(),
                updateClient.getLastName(),
                updateClient.getEmail(),
                updateClient.getPhone(),
                updateClient.getAddress(),
                updateClient.getCreatedAt(),
                updateClient.getUpdatedAt(),
                updateClient.getBusiness().getId()
        );
    }

    public List<ClientsDTO> getAllClients(Long businessId) {
        return clientsRepository.findByBusinessId(businessId)
                .stream()
                .map(clients -> new ClientsDTO(
                        clients.getId(),
                        clients.getFirstName(),
                        clients.getLastName(),
                        clients.getEmail(),
                        clients.getPhone(),
                        clients.getAddress(),
                        clients.getCreatedAt(),
                        clients.getUpdatedAt(),
                        clients.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteClient(Long clientId, Long businessId) {
        Clients existingClient = clientsRepository
                .findById(clientId)
                .orElseThrow(() -> new RuntimeException("No client found!"));

        if (!existingClient.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        clientsRepository.delete(existingClient);
    }
}