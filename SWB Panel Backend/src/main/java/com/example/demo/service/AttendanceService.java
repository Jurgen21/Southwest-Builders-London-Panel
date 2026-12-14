package com.example.demo.service;

import com.example.demo.dto.AttendanceDTO;
import com.example.demo.models.Attendance;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.repository.AttendanceRepository;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;

    private static final LocalTime WORK_START = LocalTime.of(7, 0);

    private double calculateHours(LocalTime checkIn, LocalTime checkOut) {
        if(checkIn == null || checkOut == null) return 0;
        long minutes = Duration.between(checkIn, checkOut).toMinutes();
        return Math.max(0, minutes / 60.0 - 1.0);
    }

    public List<AttendanceDTO> getAttendanceByDate(Long businessId, LocalDate date) {
        return attendanceRepository.findByBusinessIdAndDate(businessId, date)
                .stream()
                .map(
                        attendance -> new AttendanceDTO(
                                attendance.getId(),
                                attendance.getEmployee().getId(),
                                attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName(),
                                attendance.getDate(),
                                attendance.getCheckIn(),
                                attendance.getCheckOut(),
                                attendance.getStatus(),
                                attendance.getBusiness().getId()
                        )
                )
                .collect(Collectors.toList());
    }

    public AttendanceDTO createAttendance(AttendanceDTO dto, Long businessId) {
        Attendance attendance = new Attendance();
        attendance.setDate(LocalDate.now());
        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        attendance.setEmployee(employee);

        if(dto.getStatus() == Attendance.Status.Absent) {
            attendance.setCheckIn(null);
            attendance.setCheckOut(null);
            attendance.setStatus(Attendance.Status.Absent);
        } else {
            attendance.setCheckIn(dto.getCheckIn());
            attendance.setCheckOut(dto.getCheckOut());
            attendance.setStatus(
                    dto.getCheckIn() != null && dto.getCheckIn().isAfter(WORK_START)
                            ? Attendance.Status.Late
                            : Attendance.Status.Present
            );
        }

        Business business = businessRepository
                .findById(dto.getBusinessId())
                .orElseThrow(() -> new RuntimeException("No business found!"));
        attendance.setBusiness(business);

        if (dto.getCheckIn() != null && dto.getCheckOut() != null
                && !dto.getCheckOut().isAfter(dto.getCheckIn())) {
            throw new RuntimeException("Check-out must be after check-in.");
        }

        Attendance saveAttendance = attendanceRepository.save(attendance);

        return new AttendanceDTO(
                saveAttendance.getId(),
                saveAttendance.getEmployee().getId(),
                saveAttendance.getEmployee().getFirstName() + " " + saveAttendance.getEmployee().getLastName(),
                saveAttendance.getDate(),
                saveAttendance.getCheckIn(),
                saveAttendance.getCheckOut(),
                saveAttendance.getStatus(),
                saveAttendance.getBusiness().getId()
        );
    }

    public AttendanceDTO updateAttendance(AttendanceDTO dto, Long businessId) {
        Attendance existingAttendance = attendanceRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No attendance found!"));

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (!existingAttendance.getBusiness().getId().equals(dto.getBusinessId())) {
            throw new RuntimeException("Unauthorized update!");
        }

        if(dto.getStatus() == Attendance.Status.Absent) {
            existingAttendance.setCheckIn(null);
            existingAttendance.setCheckOut(null);
            existingAttendance.setStatus(Attendance.Status.Absent);
        } else {
            existingAttendance.setCheckIn(dto.getCheckIn());
            existingAttendance.setCheckOut(dto.getCheckOut());
            existingAttendance.setStatus(
                    dto.getCheckIn() != null && dto.getCheckIn().isAfter(WORK_START)
                            ? Attendance.Status.Late
                            : Attendance.Status.Present
            );
        }

        existingAttendance.setEmployee(employee);
        existingAttendance.setDate(dto.getDate());

        if (dto.getCheckIn() != null && dto.getCheckOut() != null
                && !dto.getCheckOut().isAfter(dto.getCheckIn())) {
            throw new RuntimeException("Check-out must be after check-in.");
        }

        Attendance updatedAttendance = attendanceRepository.save(existingAttendance);

        return new AttendanceDTO(
                updatedAttendance.getId(),
                updatedAttendance.getEmployee().getId(),
                updatedAttendance.getEmployee().getFirstName() + " " + updatedAttendance.getEmployee().getLastName(),
                updatedAttendance.getDate(),
                updatedAttendance.getCheckIn(),
                updatedAttendance.getCheckOut(),
                updatedAttendance.getStatus(),
                updatedAttendance.getBusiness().getId()
        );
    }

    public List<AttendanceDTO> getAllAttendance(Long businessId) {
        return attendanceRepository.findByBusinessId(businessId)
                .stream()
                .map(
                        attendance -> new AttendanceDTO(
                                attendance.getId(),
                                attendance.getEmployee().getId(),
                                attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName(),
                                attendance.getDate(),
                                attendance.getCheckIn(),
                                attendance.getCheckOut(),
                                attendance.getStatus(),
                                attendance.getBusiness().getId()
                        )
                )
                .collect(Collectors.toList());
    }

    public void deleteAttendance(Long attendanceId, Long businessId) {
        Attendance existingAttendance = attendanceRepository
                .findById(attendanceId)
                .orElseThrow(() -> new RuntimeException("No attendance found"));

        if (!existingAttendance.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        attendanceRepository.delete(existingAttendance);
    }
}