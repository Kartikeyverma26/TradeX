const API_BASE = 'http://localhost:8080/api';

// ======================= MODAL CONTROL (NO BOOTSTRAP) =======================
function openModal(id) {
    document.getElementById(id).classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
    document.body.style.overflow = '';
}

// Attach close buttons automatically
document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = btn.closest('.modal');
        if (modal) modal.classList.remove('show');
        document.body.style.overflow = '';
    });
});

// Close modal on outside click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    });
});

// ======================= NAVIGATION =======================
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();

        document.querySelectorAll('.nav-link')
            .forEach(l => l.classList.remove('active'));

        link.classList.add('active');

        const section = link.getAttribute('data-section');

        document.querySelectorAll('.dashboard-section')
            .forEach(s => s.classList.add('hidden'));

        document.getElementById(`section-${section}`)
            .classList.remove('hidden');

        updateAddButton(section);
    });
});

// ======================= ALERT SYSTEM (NO BOOTSTRAP) =======================
function showAlert(message, type = 'info') {
    const div = document.createElement('div');

    div.className = `toast toast-${type}`;
    div.innerHTML = `
        <span>${message}</span>
        <button class="toast-close">×</button>
    `;

    document.body.appendChild(div);

    div.querySelector('.toast-close').onclick = () => div.remove();

    setTimeout(() => div.remove(), 4000);
}

// ======================= PRODUCT MODAL =======================
document.getElementById('addProductBtn')?.addEventListener('click', () => {
    clearProductForm();
    document.getElementById('productModalTitle').textContent = 'Add Product';
    openModal('productModal');
});

document.getElementById('addProductBtnSidebar')?.addEventListener('click', () => {
    clearProductForm();
    document.getElementById('productModalTitle').textContent = 'Add Product';
    openModal('productModal');
});

document.getElementById('saveProduct')?.addEventListener('click', async () => {
    const id = document.getElementById('productId').value;

    const payload = {
        name: document.getElementById('productName').value.trim(),
        category: document.getElementById('productCategory').value.trim(),
        price: parseFloat(document.getElementById('productPrice').value),
        quantity: parseInt(document.getElementById('productQuantity').value, 10),
        destinationCountry: document.getElementById('productDestination').value.trim(),
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/products/${id}` : `${API_BASE}/products`;

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error();

        closeModal('productModal');
        clearProductForm();
        loadProducts();

        showAlert(id ? 'Product updated' : 'Product added', 'success');
    } catch {
        showAlert('Failed to save product', 'error');
    }
});

// ======================= CLIENT MODAL =======================
document.getElementById('saveClient')?.addEventListener('click', async () => {
    const id = document.getElementById('clientId').value;

    const payload = {
        name: document.getElementById('clientName').value.trim(),
        companyName: document.getElementById('clientCompany').value.trim(),
        email: document.getElementById('clientEmail').value.trim(),
        country: document.getElementById('clientCountry').value.trim(),
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/clients/${id}` : `${API_BASE}/clients`;

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error();

        closeModal('clientModal');
        clearClientForm();
        loadClients();

        showAlert(id ? 'Client updated' : 'Client added', 'success');
    } catch {
        showAlert('Failed to save client', 'error');
    }
});

// ======================= SHIPMENT MODAL =======================
document.getElementById('saveShipment')?.addEventListener('click', async () => {
    const id = document.getElementById('shipmentId').value;

    const payload = {
        productId: parseInt(document.getElementById('shipmentProduct').value, 10),
        clientId: parseInt(document.getElementById('shipmentClient').value, 10),
        shipmentDate: document.getElementById('shipmentDate').value,
        status: document.getElementById('shipmentStatus').value,
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/shipments/${id}` : `${API_BASE}/shipments`;

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error();

        closeModal('shipmentModal');
        clearShipmentForm();
        loadShipments();

        showAlert(id ? 'Shipment updated' : 'Shipment added', 'success');
    } catch {
        showAlert('Failed to save shipment', 'error');
    }
});