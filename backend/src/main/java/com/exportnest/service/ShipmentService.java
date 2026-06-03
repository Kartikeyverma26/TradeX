package com.exportnest.service;

import com.exportnest.entity.Shipment;
import com.exportnest.repository.ShipmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;

    public ShipmentService(ShipmentRepository shipmentRepository) {
        this.shipmentRepository = shipmentRepository;
    }

    public Page<Shipment> getPage(Pageable pageable) { return shipmentRepository.findAll(pageable); }

    public List<Shipment> getAll() { return shipmentRepository.findAll(); }

    public Optional<Shipment> getById(Long id) { return shipmentRepository.findById(id); }

    public Shipment create(Shipment shipment) { return shipmentRepository.save(shipment); }

    public Shipment update(Long id, Shipment shipment) { shipment.setId(id); return shipmentRepository.save(shipment); }

    public void delete(Long id) { shipmentRepository.deleteById(id); }

    // Dashboard statistics
    public long getTotalShipments() {
        return shipmentRepository.count();
    }

    public long getTransitShipments() {
        return shipmentRepository.findAll().stream()
                .filter(s -> "In Transit".equals(s.getStatus()))
                .count();
    }

    public long getDeliveredShipments() {
        return shipmentRepository.findAll().stream()
                .filter(s -> "Delivered".equals(s.getStatus()))
                .count();
    }

    public long getPendingShipments() {
        return shipmentRepository.findAll().stream()
                .filter(s -> "Pending".equals(s.getStatus()))
                .count();
    }
}


