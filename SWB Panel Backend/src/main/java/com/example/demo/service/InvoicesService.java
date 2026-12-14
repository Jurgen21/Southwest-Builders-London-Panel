package com.example.demo.service;

import com.example.demo.dto.InvoicesDTO;
import com.example.demo.models.*;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.ClientsRepository;
import com.example.demo.repository.InvoicesRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvoicesService {

    private final ProjectsRepository projectsRepository;
    private final ClientsRepository clientsRepository;
    private final InvoicesRepository invoicesRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "invoices/";

    private String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please upload a file!");
        }

        List<String> allowedTypes = List.of("application/pdf");

        try {
            Tika tika = new Tika();
            String detectedType = tika.detect(file.getBytes());

            if (!allowedTypes.contains(detectedType)) {
                throw new RuntimeException("Invalid file type");
            }

            String originalName = Paths.get(file.getOriginalFilename())
                    .getFileName()
                    .toString();

            String fileName = UUID.randomUUID() + "_" + originalName;
            Path path = Paths.get(uploadDir + fileName);
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());

            return path.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file");
        }
    }

    private String resolveStatus(Invoices invoice) {
        if (invoice.getStatus() == Invoices.Status.Paid) {
            return "PAID";
        }
        return invoice.isOverdue() ? "OVERDUE" : "PENDING";
    }

    public InvoicesDTO saveFile(MultipartFile file, InvoicesDTO dto, Long businessId) {
        Projects project = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("No project found!"));

        Clients client = clientsRepository
                .findById(dto.getClientId())
                .orElseThrow(() -> new RuntimeException("No client found!"));

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        Invoices invoice = new Invoices();
        invoice.setName(dto.getName());
        invoice.setProjects(project);
        invoice.setClients(client);
        invoice.setBusiness(business);
        invoice.setAmount(dto.getAmount());
        invoice.setStatus("PAID".equals(dto.getStatus()) ? Invoices.Status.Paid : Invoices.Status.Unpaid);
        invoice.setDueDate(dto.getDueDate());
        invoice.setPaidDate(dto.getPaidDate());
        invoice.setSentAt(LocalDateTime.now());
        invoice.setPdfPath(storeFile(file));

        Invoices saved = invoicesRepository.save(invoice);

        InvoicesDTO result = new InvoicesDTO();
        result.setId(saved.getId());
        result.setName(saved.getName());
        result.setClientId(saved.getClients().getId());
        result.setClientName(saved.getClients().getFirstName() + " " + saved.getClients().getLastName());
        result.setProjectId(saved.getProjects().getId());
        result.setProjectName(saved.getProjects().getName());
        result.setAmount(saved.getAmount());
        result.setStatus(resolveStatus(saved));
        result.setDueDate(saved.getDueDate());
        result.setPaidDate(saved.getPaidDate());
        result.setPdfPath(saved.getPdfPath());
        result.setSentAt(saved.getSentAt());
        result.setBusinessId(saved.getBusiness().getId());

        return result;
    }

    public InvoicesDTO updateInvoice(MultipartFile file, InvoicesDTO dto, Long businessId) {
        Invoices existing = invoicesRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Invoice not found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        if (!existing.getProjects().getId().equals(dto.getProjectId())) {
            throw new RuntimeException("Unauthorized project change!");
        }

        if (!existing.getClients().getId().equals(dto.getClientId())) {
            throw new RuntimeException("Unauthorized client change!");
        }

        String pdfPath = existing.getPdfPath();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existing.getPdfPath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old invoice PDF");
            }
            pdfPath = storeFile(file);
        }

        Projects project = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("No project found!"));

        Clients client = clientsRepository
                .findById(dto.getClientId())
                .orElseThrow(() -> new RuntimeException("No client found!"));

        existing.setName(dto.getName());
        existing.setProjects(project);
        existing.setClients(client);
        existing.setAmount(dto.getAmount());
        existing.setDueDate(dto.getDueDate());
        existing.setPaidDate(dto.getPaidDate());
        existing.setPdfPath(pdfPath);

        if ("PAID".equals(dto.getStatus())) {
            existing.setStatus(Invoices.Status.Paid);
        } else if ("PENDING".equals(dto.getStatus()) || "OVERDUE".equals(dto.getStatus())) {
            existing.setStatus(Invoices.Status.Unpaid);
        }

        Invoices updated = invoicesRepository.save(existing);

        InvoicesDTO result = new InvoicesDTO();
        result.setId(updated.getId());
        result.setName(dto.getName());
        result.setClientId(updated.getClients().getId());
        result.setClientName(updated.getClients().getFirstName() + " " + updated.getClients().getLastName());
        result.setProjectId(updated.getProjects().getId());
        result.setProjectName(updated.getProjects().getName());
        result.setAmount(updated.getAmount());
        result.setStatus(resolveStatus(updated));
        result.setDueDate(updated.getDueDate());
        result.setPaidDate(updated.getPaidDate());
        result.setPdfPath(updated.getPdfPath());
        result.setSentAt(updated.getSentAt());
        result.setBusinessId(updated.getBusiness().getId());

        return result;
    }

    public List<InvoicesDTO> getAllInvoices(Long businessId) {
        return invoicesRepository.findByBusinessId(businessId)
                .stream()
                .map(inv -> {
                    InvoicesDTO dto = new InvoicesDTO();
                    dto.setId(inv.getId());
                    dto.setName(inv.getName());
                    dto.setClientId(inv.getClients().getId());
                    dto.setClientName(inv.getClients().getFirstName() + " " + inv.getClients().getLastName());
                    dto.setProjectId(inv.getProjects().getId());
                    dto.setProjectName(inv.getProjects().getName());
                    dto.setAmount(inv.getAmount());
                    dto.setStatus(resolveStatus(inv));
                    dto.setDueDate(inv.getDueDate());
                    dto.setPaidDate(inv.getPaidDate());
                    dto.setPdfPath(inv.getPdfPath());
                    dto.setSentAt(inv.getSentAt());
                    dto.setBusinessId(inv.getBusiness().getId());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public void deleteInvoice(Long invoiceId, Long businessId) {
        Invoices existingInvoice = invoicesRepository
                .findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("No invoice found!"));

        if (!existingInvoice.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingInvoice.getPdfPath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete invoice PDF from disk");
        }

        invoicesRepository.delete(existingInvoice);
    }
}