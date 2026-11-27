import {PrismaClient} from '@prisma/client';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url=new URL(process.env.DATABASE_URL);
if(!['localhost','127.0.0.1'].includes(url.hostname) || url.pathname !== '/callmineai_local')throw new Error('Only a local database is allowed.');
const db=new PrismaClient();
try {
 const admin=await db.adminUser.findFirst({where:{status:'ACTIVE'},include:{admin_role:{include:{roles:true}}}});
 console.log('Active admin exists:',!!admin,'Super-admin role:',!!admin?.admin_role.some(x=>x.roles.key==='SUPER_ADMIN'||x.roles.name==='Super Admin'));
 console.log('Local database:',url.pathname.slice(1));
 console.log('Demo mode:',process.env.APP_DEMO_MODE||process.env.DEMO_MODE||'off');
 console.log('Required env present:',Object.fromEntries(['APP_KEY','AUTH_SECRET','DATABASE_URL'].map(k=>[k,!!process.env[k]])));
 const user=await db.user.findFirst({where:{client_id:{not:null},role:'client',status:'active'}});
 if(!user)throw new Error('No existing local client for test fixtures.');
 const client_id=user.client_id;
 const now=new Date();
 const fixture={};
 await db.$transaction(async tx=>{
  const slug='callora-local-qa-only';
  const plan=await tx.plan.upsert({where:{slug},update:{},create:{slug,name:'Callora QA — NOT FOR SALE',description:'Local test fixture only',price_cents:0n,monthly_price_cents:0n,currency_code:'USD',enabled:false,agents_limit:3,campaigns_limit:2,contacts_limit:20,created_at:now}});
  assert.ok(plan.agents_limit>=3);fixture.plan=String(plan.id);
  let pack=await tx.creditPackage.findFirst({where:{name:'Callora QA — NOT FOR SALE'}});
  pack ??= await tx.creditPackage.create({data:{name:'Callora QA — NOT FOR SALE',credits:100,price_cents:0n,is_active:false,created_at:now}});fixture.creditPackage=String(pack.id);
  const agentName='Callora QA — Draft Agent';
  let agent=await tx.agent.findFirst({where:{client_id,name:agentName}});
  agent ??=await tx.agent.create({data:{client_id,user_id:user.id,name:agentName,status:'draft',system_prompt:'Local test only. Answer product questions and qualify a demo request.',greeting:'Hello, this is a local test agent.',created_at:now}});fixture.agent=String(agent.id);
  const contact=await tx.contact.upsert({where:{client_id_phone:{client_id,phone:'+12025550199'}},update:{},create:{client_id,name:'Callora QA — Fictional Contact',phone:'+12025550199',email:'qa@example.invalid',tags:['callora-local-qa'],created_at:now}});fixture.contact=String(contact.id);
  let campaign=await tx.campaign.findFirst({where:{client_id,name:'Callora QA — Draft Campaign'}});
  campaign ??= await tx.campaign.create({data:{client_id,user_id:user.id,name:'Callora QA — Draft Campaign',status:'draft',agent_id:agent.id,goal:'Local draft only; never launch against fictional contacts.',created_at:now}});fixture.campaign=String(campaign.id);
  assert.equal(campaign.status,'draft');
  let flow=await tx.flow.findFirst({where:{client_id,name:'Callora QA — Draft Flow'}});
  flow ??=await tx.flow.create({data:{client_id,user_id:user.id,name:'Callora QA — Draft Flow',status:'draft',description:'Local test placeholder. No actions execute.',definition:{nodes:[],edges:[]},created_at:now}});fixture.flow=String(flow.id);
 });
 console.log('QA records:',JSON.stringify(fixture));
 const queued=await db.callQueueJob.count({where:{campaign_id:BigInt(fixture.campaign)}});
 assert.equal(queued,0);console.log('QA campaign has zero queued calls. No providers were called.');
 await fs.mkdir('docs',{recursive:true});
 await fs.writeFile('docs/local-qa-records.json',JSON.stringify({clientId:String(client_id),...fixture,note:'Local drafts; plan disabled; credit pack inactive; no calls queued.'},null,2));
} finally {await db.$disconnect();}
