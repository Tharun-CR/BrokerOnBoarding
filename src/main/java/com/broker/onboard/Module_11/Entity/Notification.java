package com.broker.onboard.Module_11.Entity;

import com.broker.onboard.Module_11.Enums.NotificationEnums.*;
import jakarta.persistence.*;
import lombok.Data;

import java.util.Date;

@Entity
@Table(name = "Notification")
@Data
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "NotificationID")
    private int NotificationID;

    @Column(name = "UserID")
    private int UserID;

    @Column(name = "Message")
    private String Message;

    @Enumerated(EnumType.STRING)
    @Column(name = "Category")
    private NotificationCategory Category;

    @Enumerated(EnumType.STRING)
    @Column(name = "Status")
    private NotificationStatus Status;

    @Column(name = "CreatedDate")
    @Temporal(TemporalType.TIMESTAMP)
    private Date CreatedDate;
}