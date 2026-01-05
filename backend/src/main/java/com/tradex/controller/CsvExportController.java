package com.tradex.controller;

import com.tradex.entity.Client;
import com.tradex.entity.Product;
import com.tradex.entity.Shipment;
import com.tradex.service.ClientService;
import com.tradex.service.ProductService;
import com.tradex.service.ShipmentService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/exports")
public class CsvExportController {
    private final ProductService productService;
    private final ClientService clientService;
    private final ShipmentService shipmentService;

    public CsvExportController(ProductService productService, ClientService clientService,
                               ShipmentService shipmentService) {
        this.productService = productService;
        this.clientService = clientService;
        this.shipmentService = shipmentService;
    }

    @GetMapping(value = "/products.csv", produces = "text/csv")
    public ResponseEntity<byte[]> products() {
        List<Product> products = productService.getAll();
        StringBuilder csv = new StringBuilder("id,name,category,price,quantity,destination_country\n");
        products.forEach(product -> csv.append(csvLine(
                product.getId(), product.getName(), product.getCategory(), product.getPrice(),
                product.getQuantity(), product.getDestinationCountry())));
        return csvResponse("products.csv", csv.toString());
    }

    @GetMapping(value = "/clients.csv", produces = "text/csv")
    public ResponseEntity<byte[]> clients() {
        List<Client> clients = clientService.getAll();
        StringBuilder csv = new StringBuilder("id,name,company_name,email,country\n");
        clients.forEach(client -> csv.append(csvLine(
                client.getId(), client.getName(), client.getCompanyName(),
                client.getEmail(), client.getCountry())));
        return csvResponse("clients.csv", csv.toString());
    }

    @GetMapping(value = "/shipments.csv", produces = "text/csv")
    public ResponseEntity<byte[]> shipments() {
        List<Shipment> shipments = shipmentService.getAll();
        StringBuilder csv = new StringBuilder("id,product_id,client_id,shipment_date,status\n");
        shipments.forEach(shipment -> csv.append(csvLine(
                shipment.getId(), shipment.getProductId(), shipment.getClientId(),
                shipment.getShipmentDate(), shipment.getStatus())));
        return csvResponse("shipments.csv", csv.toString());
    }

    private ResponseEntity<byte[]> csvResponse(String filename, String csv) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    private String csvLine(Object... values) {
        StringBuilder line = new StringBuilder();
        for (Object value : values) {
            if (line.length() > 0) {
                line.append(',');
            }
            line.append(escape(value == null ? "" : value.toString()));
        }
        return line.append('\n').toString();
    }

    private String escape(String value) {
        String escaped = value.replace("\"", "\"\"");
        return escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n")
                ? "\"" + escaped + "\"" : escaped;
    }
}
