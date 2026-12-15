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
        String empId = body.get("employeeId");
        String name = body.get("name");
        String password = body.get("password");
        if (employeeRepo.findByEmployeeId(empId).isPresent())
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Employee ID already exists."));
        Employee emp = new Employee();
        emp.setEmployeeId(empId);
        emp.setName(name);
        emp.setPassword(passwordEncoder.encode(password));
        emp.setRole("EMPLOYEE");
        employeeRepo.save(emp);
        return ResponseEntity.ok(Map.of("success", true, "message", "Account created successfully."));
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
