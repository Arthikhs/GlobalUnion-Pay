package com.globalunion.pay.controller;

import com.globalunion.pay.model.Employee;
import com.globalunion.pay.repository.EmployeeRepository;
import com.globalunion.pay.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired EmployeeRepository employeeRepo;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String empId = body.get("employeeId");
        String password = body.get("password");
        Optional<Employee> empOpt = employeeRepo.findByEmployeeId(empId);
        if (empOpt.isPresent() && passwordEncoder.matches(password, empOpt.get().getPassword())) {
            Employee emp = empOpt.get();
            String token = jwtUtil.generateToken(emp.getEmployeeId(), emp.getName(), emp.getRole());
            return ResponseEntity.ok(Map.of(
                "success", true, "token", token,
                "employeeId", emp.getEmployeeId(), "name", emp.getName(), "role", emp.getRole()
            ));
        }
        return ResponseEntity.status(401).body(Map.of("success", false, "message", "Invalid Employee ID or Password."));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String phone = body.get("phone");
        String password = body.get("password");
        if (phone == null || !phone.matches("\\d{10}"))
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Enter a valid 10-digit phone number."));
        if (employeeRepo.existsByPhone(phone))
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Phone number already registered."));
        String empId = "EMP" + phone;
        if (employeeRepo.existsByEmployeeId(empId))
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Employee ID already exists."));
        Employee emp = new Employee();
        emp.setEmployeeId(empId);
        emp.setName(name);
        emp.setPhone(phone);
        emp.setPassword(passwordEncoder.encode(password));
        emp.setRole("EMPLOYEE");
        employeeRepo.save(emp);
        return ResponseEntity.ok(Map.of("success", true, "message", "Account created successfully.", "employeeId", empId));
    }

    @PostMapping("/verify-reset")
    public ResponseEntity<?> verifyReset(@RequestBody Map<String, String> body) {
        String empId = body.get("employeeId");
        String phone = body.get("phone");
        Optional<Employee> empOpt = employeeRepo.findByEmployeeId(empId);
        if (empOpt.isEmpty() || !phone.equals(empOpt.get().getPhone()))
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Employee ID or Phone number does not match."));
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String empId = body.get("employeeId");
        String newPassword = body.get("newPassword");
        Optional<Employee> empOpt = employeeRepo.findByEmployeeId(empId);
        if (empOpt.isEmpty())
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Employee ID not found."));
        Employee emp = empOpt.get();
        emp.setPassword(passwordEncoder.encode(newPassword));
        employeeRepo.save(emp);
        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset successfully."));
    }
}
