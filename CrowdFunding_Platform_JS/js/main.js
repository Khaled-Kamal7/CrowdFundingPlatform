import { getData } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    const campaignList = document.getElementById('campaign-list');
    
    try {
        const campaigns = await getData('/campaigns?isApproved=true');
        
        if (!campaigns) {
            renderMessage(campaignList, 'Failed to load campaigns');
            return;
        }
        
        if (campaigns.length === 0) {
            renderMessage(campaignList, 'No campaigns available');
            return;
        }

        campaignList.innerHTML = '';
        campaigns.forEach(campaign => renderCampaignCard(campaignList, campaign));
    } catch (error) {
        renderMessage(campaignList, 'Failed to load campaigns');
    }
});

function renderMessage(container, message) {
    container.innerHTML = `<p style="text-align: center; grid-column: 1/-1;">${message}</p>`;
}

function renderCampaignCard(container, campaign) {
    const card = document.createElement('div');
    card.className = 'campaign-card';
    card.style.cursor = 'pointer';
    
    card.addEventListener('click', () => {
        window.location.href = `campaign-details.html?id=${campaign.id}`;
    });
    
    const imageUrl = campaign.image || 'https://via.placeholder.com/400x250?text=No+Image';
    const category = campaign.category || 'Campaign';
    const goalAmount = typeof campaign.goal === 'number' ? campaign.goal.toLocaleString() : campaign.goal;
    const deadline = new Date(campaign.deadline).toLocaleDateString();
    
    card.innerHTML = `
        <img src="${imageUrl}" class="card-img" alt="campaign image">
        
        <div class="card-content">
            <span class="card-category">${category}</span>
            <h3 class="card-title">${campaign.title}</h3>
            <p class="card-desc">${campaign.description}</p>
            <div class="card-footer">
                <div class="goal-info">
                    <span class="goal-amount">$${goalAmount}</span>
                    <span class="goal-label">Goal</span>
                </div>
                <span class="deadline">${deadline}</span>
            </div>
        </div>
    `;
    
    container.appendChild(card);
}
