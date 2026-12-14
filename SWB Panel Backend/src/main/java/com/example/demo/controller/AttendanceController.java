package com.example.demo.controller;

import com.example.demo.dto.AttendanceDTO;
import com.example.demo.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendances")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/addAttendance/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<AttendanceDTO> createAttendance(@RequestBody AttendanceDTO attendanceDTO,
                                                          @PathVariable Long businessId) {
        return ResponseEntity.ok(attendanceService.createAttendance(attendanceDTO, businessId));
    }

    @GetMapping("/getAttendanceByDate/{businessId}/{date}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<AttendanceDTO>> getAttendanceByDate(@PathVariable Long businessId,
                                                             @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date)
    {
        return ResponseEntity.ok(attendanceService.getAttendanceByDate(businessId, date));
    }

    @GetMapping("/getAttendance/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<AttendanceDTO>>  allAttendances(@PathVariable Long businessId) {
        return ResponseEntity.ok(attendanceService.getAllAttendance(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    @PutMapping("/editAttendance/{attendanceId}/{businessId}")
    public ResponseEntity<AttendanceDTO> editAttendance(@RequestBody AttendanceDTO attendanceDTO,
                                                        @PathVariable Long attendanceId,
                                                        @PathVariable Long businessId) {
        attendanceDTO.setId(attendanceId);
        return ResponseEntity.ok(attendanceService.updateAttendance(attendanceDTO, businessId));
    }

    @DeleteMapping("/deleteAttendance/{attendanceId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteAttendance(
            @PathVariable Long attendanceId,
            @PathVariable Long businessId) {
        attendanceService.deleteAttendance(attendanceId, businessId);
        return ResponseEntity.noContent().build();
    }
}
