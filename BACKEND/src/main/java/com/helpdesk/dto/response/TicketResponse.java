package com.helpdesk.dto.response;

import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;

import java.time.LocalDateTime;

public class TicketResponse {

    private Long id;
    private String title;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;

    private Long customerId;
    private String customerName;

    private Long assignedAgentId;
    private String assignedAgentName;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public TicketResponse() {
    }

    public static TicketResponse fromTicket(Ticket ticket) {

        TicketResponse response = new TicketResponse();

        response.id = ticket.getId();
        response.title = ticket.getTitle();
        response.description = ticket.getDescription();
        response.status = ticket.getStatus();
        response.priority = ticket.getPriority();

        response.customerId = ticket.getCustomer().getId();
        response.customerName = ticket.getCustomer().getName();

        if (ticket.getAssignedAgent() != null) {
            response.assignedAgentId =
                    ticket.getAssignedAgent().getId();

            response.assignedAgentName =
                    ticket.getAssignedAgent().getName();
        }

        response.createdAt = ticket.getCreatedAt();
        response.updatedAt = ticket.getUpdatedAt();

        return response;
    }

    // getters
    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public TicketStatus getStatus() {
        return status;
    }

    public TicketPriority getPriority() {
        return priority;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public Long getAssignedAgentId() {
        return assignedAgentId;
    }

    public String getAssignedAgentName() {
        return assignedAgentName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}