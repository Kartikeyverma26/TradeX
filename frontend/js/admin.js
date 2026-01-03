const ADMIN_API = '/admin';
const adminState = {
    userPage: 0,
    userTotalPages: 1,
    activityPage: 0,
    activityTotalPages: 1,
    section: 'users',
};

const escapeAdminHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function adminDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function notice(message, kind = 'success') {
    const element = document.getElementById('adminNotice');
    element.textContent = message;
    element.className = `mb-4 rounded-xl border px-4 py-3 text-sm ${kind === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`;
    window.clearTimeout(notice.timer);
    notice.timer = window.setTimeout(() => element.classList.add('hidden'), 4500);
}

async function adminRequest(path, options) {
    const response = await Auth.api(`${ADMIN_API}${path}`, options);
    if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || payload.message || `Request failed (${response.status})`);
    }
    return response;
}

async function loadStats() {
    const response = await adminRequest('/stats');
    const data = await response.json();
    const values = {
        adminTotalUsers: data.totalUsers,
        adminActiveUsers: data.activeUsers,
        adminNewRegistrations: data.newRegistrations,
        adminVerifiedUsers: data.verifiedUsers,
        adminTotalAdmins: data.totalAdministrators,
        adminRecentLogins: data.recentLogins,
    };
    Object.entries(values).forEach(([id, value]) => {
        document.getElementById(id).textContent = Number(value || 0).toLocaleString();
    });
    const roles = [
        ['ADMIN', data.totalAdministrators, 'bg-emerald-600'],
        ['MANAGER', data.totalManagers, 'bg-teal-500'],
        ['STAFF', data.totalStaff, 'bg-lime-600'],
    ];
    const total = roles.reduce((sum, [, count]) => sum + Number(count || 0), 0);
    document.getElementById('roleDistribution').innerHTML = roles.map(([role, count, color]) => {
        const value = Number(count || 0);
        const width = total ? Math.round(value / total * 100) : 0;
        return `<div><div class="mb-1.5 flex justify-between text-sm"><span class="font-medium text-slate-600">${role}</span><strong>${value.toLocaleString()}</strong></div><div class="h-2 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full ${color}" style="width:${width}%"></div></div></div>`;
    }).join('');
}

function userQuery() {
    const query = new URLSearchParams({ page: adminState.userPage, size: 20 });
    const search = document.getElementById('userSearch').value.trim();
    const role = document.getElementById('userRoleFilter').value;
    const active = document.getElementById('userStatusFilter').value;
    if (search) query.set('search', search);
    if (role) query.set('role', role);
    if (active) query.set('active', active);
    return query;
}

async function loadUsers() {
    const body = document.getElementById('adminUsersBody');
    body.innerHTML = '<tr><td colspan="8" class="p-8 text-center text-slate-500">Loading users…</td></tr>';
    try {
        const response = await adminRequest(`/users?${userQuery()}`);
        const data = await response.json();
        adminState.userTotalPages = Math.max(1, data.totalPages || 1);
        body.innerHTML = data.content.length ? data.content.map(user => `
            <tr>
                <td>${escapeAdminHtml(user.id)}</td>
                <td><button type="button" class="font-semibold text-brand-700 hover:underline" data-profile="${escapeAdminHtml(user.id)}">${escapeAdminHtml(user.name)}</button></td>
                <td>${escapeAdminHtml(user.email)}</td>
                <td><select class="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold" data-role="${escapeAdminHtml(user.id)}" aria-label="Change role for ${escapeAdminHtml(user.name)}">${['ADMIN', 'MANAGER', 'STAFF'].map(role => `<option ${user.role === role ? 'selected' : ''}>${role}</option>`).join('')}</select></td>
                <td><span class="rounded-full px-2.5 py-1 text-xs font-semibold ${user.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}">${user.active ? 'Active' : 'Inactive'}</span></td>
                <td>${escapeAdminHtml(adminDate(user.createdAt))}</td>
                <td>${escapeAdminHtml(adminDate(user.lastLoginAt))}</td>
                <td><button type="button" class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold" data-toggle-user="${escapeAdminHtml(user.id)}" data-active="${user.active}">${user.active ? 'Deactivate' : 'Activate'}</button></td>
            </tr>`).join('') : '<tr><td colspan="8" class="p-8 text-center text-slate-500">No users match these filters.</td></tr>';
        document.getElementById('userPageInfo').textContent = `Page ${adminState.userPage + 1} of ${adminState.userTotalPages} · ${data.totalElements || 0} users`;
        document.getElementById('usersPrev').disabled = adminState.userPage <= 0;
        document.getElementById('usersNext').disabled = adminState.userPage >= adminState.userTotalPages - 1;
    } catch (error) {
        body.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-red-600">${escapeAdminHtml(error.message)}</td></tr>`;
    }
}

async function loadActivity() {
    const body = document.getElementById('activityBody');
    const query = new URLSearchParams({ page: adminState.activityPage, size: 20 });
    const search = document.getElementById('activitySearch').value.trim();
    const from = document.getElementById('activityFrom').value;
    const to = document.getElementById('activityTo').value;
    if (search) query.set('search', search);
    if (from) query.set('from', from);
    if (to) query.set('to', to);
    body.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-slate-500">Loading activity…</td></tr>';
    try {
        const response = await adminRequest(`/activity?${query}`);
        const data = await response.json();
        adminState.activityTotalPages = Math.max(1, data.totalPages || 1);
        body.innerHTML = data.content.length ? data.content.map(item => `
            <tr><td>${escapeAdminHtml(item.userEmail)}</td><td>${escapeAdminHtml(adminDate(item.loginAt))}</td>
            <td><span class="rounded-full px-2.5 py-1 text-xs font-semibold ${item.successful ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}">${item.successful ? 'Success' : 'Failed'}</span></td>
            <td>${escapeAdminHtml(adminDate(item.logoutAt))}</td><td>${escapeAdminHtml(item.sessionStatus)}</td></tr>`).join('')
            : '<tr><td colspan="5" class="p-8 text-center text-slate-500">No login activity matches these filters.</td></tr>';
        document.getElementById('activityPageInfo').textContent = `Page ${adminState.activityPage + 1} of ${adminState.activityTotalPages} · ${data.totalElements || 0} events`;
        document.getElementById('activityPrev').disabled = adminState.activityPage <= 0;
        document.getElementById('activityNext').disabled = adminState.activityPage >= adminState.activityTotalPages - 1;
    } catch (error) {
        body.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-red-600">${escapeAdminHtml(error.message)}</td></tr>`;
    }
}

async function loadAudit() {
    const body = document.getElementById('auditBody');
    try {
        const response = await adminRequest('/audit?page=0&size=100');
        const data = await response.json();
        body.innerHTML = data.content.length ? data.content.map(item => `<tr><td>${escapeAdminHtml(adminDate(item.createdAt))}</td><td>${escapeAdminHtml(item.actorEmail)}</td><td>${escapeAdminHtml(item.action)}</td><td>${escapeAdminHtml(item.targetUserId ?? '—')}</td><td>${escapeAdminHtml(item.description)}</td></tr>`).join('')
            : '<tr><td colspan="5" class="p-8 text-center text-slate-500">No administrative actions recorded yet.</td></tr>';
    } catch (error) {
        body.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-red-600">${escapeAdminHtml(error.message)}</td></tr>`;
    }
}

function setSection(section) {
    adminState.section = section;
    document.querySelectorAll('[data-admin-section]').forEach(button => button.classList.toggle('active', button.dataset.adminSection === section));
    document.querySelectorAll('.admin-section').forEach(panel => panel.classList.toggle('hidden', panel.id !== `adminSection${section[0].toUpperCase()}${section.slice(1)}`));
    if (section === 'activity') loadActivity();
    if (section === 'audit') loadAudit();
}

async function showProfile(id) {
    try {
        const response = await adminRequest(`/users/${id}`);
        const user = await response.json();
        const fields = [
            ['User ID', user.id], ['Full Name', user.name], ['Email Address', user.email], ['Role', user.role],
            ['Account Status', user.active ? 'Active' : 'Inactive'], ['Verified', user.verified ? 'Verified' : 'Unverified'],
            ['Registration Date', adminDate(user.createdAt)], ['Last Login', adminDate(user.lastLoginAt)],
        ];
        document.getElementById('userProfileContent').innerHTML = fields.map(([label, value]) => `<div class="flex justify-between gap-4 border-b border-slate-100 pb-2"><span class="text-sm text-slate-500">${escapeAdminHtml(label)}</span><strong class="text-right text-sm text-slate-800">${escapeAdminHtml(value)}</strong></div>`).join('');
        document.getElementById('userProfileDialog').showModal();
    } catch (error) { notice(error.message, 'error'); }
}

async function updateUserRole(id, role, select) {
    select.disabled = true;
    try {
        await adminRequest(`/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });
        notice('User role updated and recorded in the audit log.');
        await Promise.all([loadUsers(), loadStats(), loadAudit()]);
    } catch (error) {
        notice(error.message, 'error');
        await loadUsers();
    }
}

async function toggleUserStatus(id, active) {
    const action = active ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} this account?`)) return;
    try {
        await adminRequest(`/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ active: !active }) });
        notice(`Account ${!active ? 'activated' : 'deactivated'} and recorded in the audit log.`);
        await Promise.all([loadUsers(), loadStats(), loadAudit()]);
    } catch (error) { notice(error.message, 'error'); }
}

async function exportUsers(format) {
    try {
        const response = await adminRequest(`/export/users.${format}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tradex-users.${format}`;
        link.click();
        URL.revokeObjectURL(url);
    } catch (error) { notice(error.message, 'error'); }
}

document.addEventListener('DOMContentLoaded', async () => {
    const currentUser = await Auth.loadUser();
    if (!currentUser) { window.location.href = '../index.html?auth=login'; return; }
    if (currentUser.role !== 'ADMIN') { window.location.href = '../html/index.html#dashboard'; return; }

    document.getElementById('adminSignOut').addEventListener('click', () => Auth.signOut());
    document.getElementById('closeProfile').addEventListener('click', () => document.getElementById('userProfileDialog').close());
    document.querySelectorAll('[data-admin-section]').forEach(button => button.addEventListener('click', () => setSection(button.dataset.adminSection)));
    document.getElementById('usersPrev').addEventListener('click', () => { if (adminState.userPage > 0) { adminState.userPage--; loadUsers(); } });
    document.getElementById('usersNext').addEventListener('click', () => { if (adminState.userPage < adminState.userTotalPages - 1) { adminState.userPage++; loadUsers(); } });
    document.getElementById('activityPrev').addEventListener('click', () => { if (adminState.activityPage > 0) { adminState.activityPage--; loadActivity(); } });
    document.getElementById('activityNext').addEventListener('click', () => { if (adminState.activityPage < adminState.activityTotalPages - 1) { adminState.activityPage++; loadActivity(); } });
    document.getElementById('userSearch').addEventListener('input', debounceAdmin(() => { adminState.userPage = 0; loadUsers(); }));
    ['userRoleFilter', 'userStatusFilter'].forEach(id => document.getElementById(id).addEventListener('change', () => { adminState.userPage = 0; loadUsers(); }));
    document.getElementById('activitySearch').addEventListener('input', debounceAdmin(() => { adminState.activityPage = 0; loadActivity(); }));
    ['activityFrom', 'activityTo'].forEach(id => document.getElementById(id).addEventListener('change', () => { adminState.activityPage = 0; loadActivity(); }));
    document.getElementById('exportUsersCsv').addEventListener('click', () => exportUsers('csv'));
    document.getElementById('exportUsersExcel').addEventListener('click', () => exportUsers('xlsx'));
    document.getElementById('adminUsersBody').addEventListener('click', event => {
        const profile = event.target.closest('[data-profile]');
        const toggle = event.target.closest('[data-toggle-user]');
        if (profile) showProfile(profile.dataset.profile);
        if (toggle) toggleUserStatus(toggle.dataset.toggleUser, toggle.dataset.active === 'true');
    });
    document.getElementById('adminUsersBody').addEventListener('change', event => {
        const select = event.target.closest('[data-role]');
        if (select) updateUserRole(select.dataset.role, select.value, select);
    });
    try { await Promise.all([loadStats(), loadUsers()]); }
    catch (error) { notice(error.message, 'error'); }
});

function debounceAdmin(callback, delay = 300) {
    let timer;
    return (...args) => { window.clearTimeout(timer); timer = window.setTimeout(() => callback(...args), delay); };
}
