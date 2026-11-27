export const CALLING_LIMITS = {
    agents_limit: {label:'AI agents', value:1}, campaigns_limit:{label:'Campaigns',value:1},
    contacts_limit:{label:'Contacts',value:5}, numbers_limit:{label:'Phone numbers',value:0},
    kb_mb_limit:{label:'Knowledge base (MB)',value:20}, monthly_bonus_credits:{label:'Monthly bonus credits',value:0},
    monthly_email_limit:{label:'Monthly emails',value:0}, monthly_whatsapp_limit:{label:'Monthly WhatsApp messages',value:0},
    api_keys_limit:{label:'API keys',value:0}, api_rate_limit_per_min:{label:'API requests / minute',value:100},
    team_seats_limit:{label:'Team seats',value:1}, sip_trunks_limit:{label:'SIP trunks',value:0},
    sip_numbers_limit:{label:'SIP numbers',value:0}, sip_concurrency_limit:{label:'Concurrent SIP calls',value:5},
};
export const CALLING_FEATURES = {
    priority_support:'Priority support', messaging_enabled:'Email messaging', whatsapp_enabled:'WhatsApp',
    api_enabled:'API access', custom_roles_enabled:'Custom team roles', sip_enabled:'SIP calling',
};
export function callingPlanAttributes(values) {
    const result={};
    for(const [key,field] of Object.entries(CALLING_LIMITS)) {
        if(values[key] === undefined) continue;
        const value=values[key] == null ? field.value : Number(values[key]);
        if(!Number.isInteger(value) || value < 0 || value > 4294967295) throw new Error(`Invalid calling limit: ${key}`);
        result[key]=value;
    }
    for(const key of Object.keys(CALLING_FEATURES)) if(values[key] !== undefined) result[key]=values[key] === true || values[key] === 1 || values[key] === '1';
    return result;
}
