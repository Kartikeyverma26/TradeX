package com.tradex.service;

import com.tradex.entity.Client;
import com.tradex.repository.ClientRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClientService {

    private final ClientRepository clientRepository;

    public ClientService(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    public List<Client> getAll() { return clientRepository.findAll(); }

    public Optional<Client> getById(Long id) { return clientRepository.findById(id); }

    public Client create(Client client) { return clientRepository.save(client); }

    public Client update(Long id, Client client) { client.setId(id); return clientRepository.save(client); }

    public void delete(Long id) { clientRepository.deleteById(id); }
}


