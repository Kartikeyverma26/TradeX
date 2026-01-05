package com.tradex.controller;

import com.tradex.dto.AdminRoleUpdateRequest;
import com.tradex.dto.AdminStatusUpdateRequest;
import com.tradex.dto.AdminUserResponse;
import com.tradex.entity.AdminAudit;
import com.tradex.entity.LoginActivity;
import com.tradex.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private static final int MAX_PAGE_SIZE = 100;
    private static final List<String> USER_COLUMNS = List.of("User ID", "Full Name", "Email Address", "Role", "Account Status", "Verified", "Registration Date", "Last Login");
    private final AdminService adminService;

    public AdminController(AdminService adminService) { this.adminService = adminService; }

    @GetMapping("/stats")
    public Map<String, Long> stats() { return adminService.statistics(); }

    @GetMapping("/users")
    public Page<AdminUserResponse> users(@RequestParam(required = false) String search,
                                         @RequestParam(required = false) String role,
                                         @RequestParam(required = false) Boolean active,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, MAX_PAGE_SIZE)),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return adminService.users(search, role, active, pageable);
    }

    @GetMapping("/users/{id}")
    public AdminUserResponse user(@PathVariable long id) { return adminService.user(id); }

    @PutMapping("/users/{id}/role")
    public AdminUserResponse role(@PathVariable long id, @Valid @RequestBody AdminRoleUpdateRequest request,
                                  org.springframework.security.core.Authentication authentication) {
        return adminService.updateRole(id, request.role(), authentication.getName());
    }

    @PutMapping("/users/{id}/status")
    public AdminUserResponse status(@PathVariable long id, @Valid @RequestBody AdminStatusUpdateRequest request,
                                    org.springframework.security.core.Authentication authentication) {
        return adminService.updateStatus(id, request.active(), authentication.getName());
    }

    @GetMapping("/activity")
    public Page<LoginActivity> activity(@RequestParam(required = false) String search,
                                        @RequestParam(required = false) LocalDate from,
                                        @RequestParam(required = false) LocalDate to,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) {
        return adminService.activities(search, from, to,
                PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, MAX_PAGE_SIZE)),
                        Sort.by(Sort.Direction.DESC, "loginAt")));
    }

    @GetMapping("/audit")
    public Page<AdminAudit> audit(@RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "20") int size) {
        return adminService.audit(PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, MAX_PAGE_SIZE)),
                Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @GetMapping(value = "/export/users.csv", produces = "text/csv")
    public ResponseEntity<byte[]> usersCsv() {
        List<List<String>> rows = new ArrayList<>();
        rows.add(USER_COLUMNS);
        for (AdminUserResponse user : adminService.allUsersForExport()) rows.add(userCells(user));
        String csv = rows.stream().map(row -> row.stream().map(this::csvCell).collect(Collectors.joining(",")))
                .collect(Collectors.joining("\r\n"));
        return download("tradex-users.csv", "text/csv", csv.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping(value = "/export/users.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> usersExcel() throws IOException {
        List<List<String>> rows = new ArrayList<>();
        rows.add(USER_COLUMNS);
        for (AdminUserResponse user : adminService.allUsersForExport()) rows.add(userCells(user));
        return download("tradex-users.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", xlsx(rows));
    }

    private List<String> userCells(AdminUserResponse user) {
        return List.of(String.valueOf(user.id()), user.name(), user.email(), user.role(),
                user.active() ? "Active" : "Inactive", user.verified() ? "Verified" : "Unverified",
                String.valueOf(user.createdAt()), user.lastLoginAt() == null ? "" : user.lastLoginAt().toString());
    }

    private String csvCell(String value) {
        String safe = value == null ? "" : value;
        if (!safe.isEmpty() && "=+-@\t\r".indexOf(safe.charAt(0)) >= 0) safe = "'" + safe;
        String escaped = safe.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    private byte[] xlsx(List<List<String>> rows) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(output, StandardCharsets.UTF_8)) {
            add(zip, "[Content_Types].xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/></Types>");
            add(zip, "_rels/.rels", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>");
            add(zip, "xl/workbook.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets><sheet name=\"Users\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
            add(zip, "xl/_rels/workbook.xml.rels", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet1.xml\"/></Relationships>");
            StringBuilder sheet = new StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\"?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>");
            for (int r = 0; r < rows.size(); r++) {
                sheet.append("<row r=\"").append(r + 1).append("\">");
                for (int c = 0; c < rows.get(r).size(); c++) {
                    sheet.append("<c r=\"").append(columnName(c + 1)).append(r + 1).append("\" t=\"inlineStr\"><is><t xml:space=\"preserve\">")
                            .append(xml(rows.get(r).get(c))).append("</t></is></c>");
                }
                sheet.append("</row>");
            }
            sheet.append("</sheetData></worksheet>");
            add(zip, "xl/worksheets/sheet1.xml", sheet.toString());
        }
        return output.toByteArray();
    }

    private String columnName(int column) {
        StringBuilder name = new StringBuilder();
        while (column > 0) { column--; name.insert(0, (char) ('A' + column % 26)); column /= 26; }
        return name.toString();
    }

    private String xml(String value) {
        return value == null ? "" : value.replace("&", "&amp;").replace("<", "&lt;")
                .replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&apos;");
    }

    private void add(ZipOutputStream zip, String name, String value) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(value.getBytes(StandardCharsets.UTF_8));
        zip.closeEntry();
    }

    private ResponseEntity<byte[]> download(String filename, String type, byte[] body) {
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType(type)).body(body);
    }
}
