import { postData, getData } from './api.js';

export async function createPledge(campaignId, userId, amount) {
    const pledgeData = {
        campaignId: parseInt(campaignId),
        userId: parseInt(userId),
        amount: parseFloat(amount),
        date: new Date().toISOString()
    };
    return await postData('/pledges', pledgeData);
}

export async function getUserPledges(userId) {
    const pledges = await getData(`/pledges?userId=${userId}`);
    if (!pledges) return [];
    
    const campaigns = await getData('/campaigns');
    
    return pledges.map(pledge => {
        const matchedCampaign = campaigns ? campaigns.find(c => c.id == pledge.campaignId) : null;
        
        return {
            ...pledge,
            campaignTitle: matchedCampaign ? matchedCampaign.title : 'Deleted Campaign'
        };
    });
}

export async function getUserCampaigns(userId) {
    return await getData(`/campaigns?creatorId=${userId}`);
}
