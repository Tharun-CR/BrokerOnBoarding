package com.broker.onboard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
@EnableAsync
public class BrokerOnboardApplication {

    public static void main(String[] args) {
        SpringApplication.run(BrokerOnboardApplication.class, args);
        System.out.println("Hello Frontend");
    }
}