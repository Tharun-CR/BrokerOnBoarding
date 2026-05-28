package com.broker.onboard.Module_1.entity;

import com.broker.onboard.Module_1.enums.UserEnums.*;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users") // 'user' is a reserved keyword in some databases, so 'users' is safer
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    private String name;

    // Kept so the user can actually log in!
    private String password;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;
}