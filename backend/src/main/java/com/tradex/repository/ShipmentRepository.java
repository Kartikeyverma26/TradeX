package com.tradex.repository;

import com.tradex.entity.Shipment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    @Override
    Page<Shipment> findAll(Pageable pageable);
}


