package com.exportnest.controller;

import com.exportnest.entity.Shipment;
import com.exportnest.service.ShipmentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) { this.shipmentService = shipmentService; }

    @GetMapping
    public Page<Shipment> getPage(@RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "10") int size,
                                  @RequestParam(defaultValue = "id,asc") String sort) {
        String[] parts = sort.split(",");
        Sort.Direction dir = parts.length > 1 && parts[1].equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(dir, parts[0]));
        return shipmentService.getPage(pageable);
    }

    @GetMapping("/all")
    public List<Shipment> getAll() { return shipmentService.getAll(); }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalShipments", shipmentService.getTotalShipments());
        stats.put("transitShipments", shipmentService.getTransitShipments());
        stats.put("deliveredShipments", shipmentService.getDeliveredShipments());
        stats.put("pendingShipments", shipmentService.getPendingShipments());
        return stats;
    }

    @PostMapping
    public ResponseEntity<Shipment> create(@RequestBody Shipment shipment) {
        Shipment saved = shipmentService.create(shipment);
        return ResponseEntity.created(URI.create("/api/shipments/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public Shipment update(@PathVariable Long id, @RequestBody Shipment shipment) { return shipmentService.update(id, shipment); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { shipmentService.delete(id); return ResponseEntity.noContent().build(); }
}


