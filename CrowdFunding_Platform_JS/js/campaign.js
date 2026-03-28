import { postData, getData } from './api.js';

export async function createCampaign(campaignData) {
    campaignData.isApproved = false;
    return await postData('/campaigns', campaignData);
}

export async function getCampaignDetails(id) {
    const campaign = await getData(`/campaigns/${id}`);
    const pledges = await getData(`/pledges?campaignId=${id}`);
    return { campaign, pledges };
}

export function convertImageToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}
