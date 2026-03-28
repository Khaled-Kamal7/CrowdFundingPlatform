import { getData, patchData, deleteData } from './api.js';
import { getCurrentUser, logoutUser } from './auth.js';

export async function getUsers() {
    return await getData('/users');
}

export async function banUser(id) {
    return await patchData(`/users/${id}`, { isActive: false });
}

export async function getCampaigns() {
    return await getData('/campaigns');
}

export async function updateCampaignStatus(id, isApproved) {
    return await patchData(`/campaigns/${id}`, { isApproved });
}

export async function deleteCampaign(id) {
    return await deleteData(`/campaigns/${id}`);
}

export async function getPledges() {
    return await getData('/pledges');
}

export async function initializeDashboard() {
    const currentUser = getCurrentUser();

    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (event) => {
            event.preventDefault();
            logoutUser();
        });
    }

    await loadDashboardData(currentUser);
    setupEventListeners();
}

async function loadDashboardData(currentUser) {
    try {
        const [users, campaigns, pledges] = await Promise.all([
            getUsers(),
            getCampaigns(),
            getPledges()
        ]);

        document.getElementById('total-users').textContent = users ? users.length : 0;
        document.getElementById('total-campaigns').textContent = campaigns ? campaigns.length : 0;
        document.getElementById('total-pledges').textContent = pledges ? pledges.length : 0;

        renderCampaignsTable(campaigns);
        renderUsersTable(users, currentUser);
    } catch (error) {
        console.error("Dashboard Error:", error);
    }
}

function renderCampaignsTable(campaigns) {
    const tableBody = document.getElementById('campaigns-list');

    if (!campaigns || campaigns.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No campaigns found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = campaigns.map(campaign => `
        <tr>
            <td style="color: var(--text-light);">#${campaign.id}</td>
            <td style="font-weight: 500;"><a href="campaign-details.html?id=${campaign.id}">${campaign.title}</a></td>
            <td style="font-weight: 600;">$${campaign.goal.toLocaleString()}</td>
            <td>UID: ${campaign.creatorId}</td>
            <td>
                <span class="status-badge ${campaign.isApproved ? 'status-active' : 'status-pending'}">
                    ${campaign.isApproved ? 'Approved' : 'Pending'}
                </span>
            </td>
            <td>
                ${!campaign.isApproved
            ? `<button class="btn btn-sm btn-success" data-action="approve" data-id="${campaign.id}">Approve</button>`
            : `<button class="btn btn-sm btn-warning" data-action="reject" data-id="${campaign.id}">Reject</button>`
        }
                <button class="btn btn-sm btn-danger" data-action="delete" data-id="${campaign.id}">Delete</button>
            </td>
        </tr>
    `).join('');
}

function renderUsersTable(users, currentUser) {
    const tableBody = document.getElementById('users-list');

    if (!users || users.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No users found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = users.map(user => `
        <tr>
            <td style="color: var(--text-light);">#${user.id}</td>
            <td style="font-weight: 500;">${user.name} ${user.id === currentUser.id ? '(You)' : ''}</td>
            <td>${user.email}</td>
            <td style="text-transform: capitalize;">${user.role}</td>
            <td>
                <span class="status-badge ${user.isActive ? 'status-active' : 'status-banned'}">
                    ${user.isActive ? 'Active' : 'Banned'}
                </span>
            </td>
            <td>
                ${user.role === 'admin'
            ? `<span style="color: var(--text-light); font-size: 0.85rem;">Protected</span>`
            : user.isActive
                ? `<button class="btn btn-sm btn-danger" data-action="ban" data-id="${user.id}">Ban</button>`
                : `<span style="color: var(--text-light); font-size: 0.85rem;">Banned</span>`
        }
            </td>
        </tr>
    `).join('');
}

function setupEventListeners() {
    const campaignsTable = document.getElementById('campaigns-list');
    if (campaignsTable) {
        campaignsTable.addEventListener('click', async (event) => {
            const button = event.target.closest('button');
            if (!button) return;

            const action = button.dataset.action;
            const id = button.dataset.id;

            if (action === 'approve') {
                if (confirm('Approve this campaign to make it live?')) {
                    await updateCampaignStatus(id, true);
                    await loadDashboardData(getCurrentUser());
                }
            } else if (action === 'reject') {
                if (confirm('Reject this campaign to hide it from the live site?')) {
                    await updateCampaignStatus(id, false);
                    await loadDashboardData(getCurrentUser());
                }
            } else if (action === 'delete') {
                if (confirm('DANGER: Delete this campaign permanently?')) {
                    await deleteCampaign(id);
                    await loadDashboardData(getCurrentUser());
                }
            }
        });
    }

    const usersTable = document.getElementById('users-list');
    if (usersTable) {
        usersTable.addEventListener('click', async (event) => {
            const button = event.target.closest('button');
            if (!button) return;

            const action = button.dataset.action;
            const id = button.dataset.id;

            if (action === 'ban') {
                if (confirm('Ban this user? They will no longer be able to log in.')) {
                    await banUser(id);
                    await loadDashboardData(getCurrentUser());
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', initializeDashboard);
