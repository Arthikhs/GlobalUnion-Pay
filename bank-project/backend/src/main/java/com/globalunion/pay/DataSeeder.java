package com.globalunion.pay;

import com.globalunion.pay.model.Employee;
import com.globalunion.pay.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired EmployeeRepository employeeRepo;
    @Autowired PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!employeeRepo.existsByEmployeeId("EMP9113931848")) {
            Employee emp = new Employee();
            emp.setEmployeeId("EMP9113931848");
            emp.setName("Abhi");
            emp.setPhone("9113931848");
            emp.setPassword(passwordEncoder.encode("abhi752004"));
            emp.setRole("EMPLOYEE");
            employeeRepo.save(emp);
        }
    }
}
