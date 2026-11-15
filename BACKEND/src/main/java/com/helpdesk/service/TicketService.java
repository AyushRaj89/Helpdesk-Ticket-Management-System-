package com.helpdesk.service;

import com.helpdesk.dto.request.CreateTicketRequest;
import com.helpdesk.dto.response.TicketResponse;
import com.helpdesk.entity.Role;
import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketStatus;
import com.helpdesk.entity.User;
import com.helpdesk.repository.TicketRepository;
import com.helpdesk.repository.UserRepository;
import com.helpdesk.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            UserRepository userRepository) {

        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
    }

    public TicketResponse createTicket(
            CreateTicketRequest request,
            String email) {

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        ));

        Ticket ticket = new Ticket();

        ticket.setTitle(request.getTitle());
        ticket.setDescription(request.getDescription());
        ticket.setPriority(request.getPriority());
        ticket.setStatus(TicketStatus.OPEN);

        ticket.setCustomer(customer);

        Ticket savedTicket = ticketRepository.save(ticket);

        return TicketResponse.fromTicket(savedTicket);
    }

    public List<TicketResponse> getTickets(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        List<Ticket> tickets;

        switch (user.getRole()) {

            case ADMIN:
                tickets = ticketRepository.findAll();
                break;

            case AGENT:
                tickets = ticketRepository.findByAssignedAgent(user);
                break;

            case CUSTOMER:
                tickets = ticketRepository.findByCustomer(user);
                break;

            default:
                tickets = List.of();
        }

        return tickets.stream()
                .map(TicketResponse::fromTicket)
                .toList();
    }

    public TicketResponse assignTicket(Long ticketId, Long agentId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Ticket not found with id: " + ticketId));

        User agent = userRepository.findById(agentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + agentId));

        if (agent.getRole() != com.helpdesk.entity.Role.AGENT) {
            throw new IllegalArgumentException(
                    "User is not an agent");
        }

        ticket.setAssignedAgent(agent);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return TicketResponse.fromTicket(updatedTicket);
    }

    public TicketResponse updateTicketStatus(Long ticketId, TicketStatus status, String email) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Ticket not found with id: " + ticketId));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (user.getRole() == Role.AGENT && ticket.getAssignedAgent() != null && !ticket.getAssignedAgent().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You can only update status for tickets assigned to you");
        }

        ticket.setStatus(status);
        Ticket updatedTicket = ticketRepository.save(ticket);
        return TicketResponse.fromTicket(updatedTicket);
    }
}