(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const toast = (message) => {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  };

  $('#year').textContent = new Date().getFullYear();

  // Smooth-scroll links and action buttons
  $$('[data-scroll]').forEach(btn => btn.addEventListener('click', () => $(btn.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' })));
  $$('a[href^="#"]').forEach(link => link.addEventListener('click', (event) => {
    if (link.matches('.solution-card, .project-cta-link')) return;
    const target = $(link.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      $('.mobile-nav')?.setAttribute('hidden', '');
      $('.mobile-menu-button')?.setAttribute('aria-expanded', 'false');
    }
  }));

  // Desktop dropdown and mobile navigation
  $$('.nav-drop-trigger').forEach(btn => btn.addEventListener('click', () => {
    const parent = btn.closest('.nav-dropdown');
    const open = parent.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  }));
  const mobileButton = $('.mobile-menu-button');
  mobileButton.addEventListener('click', () => {
    const panel = $('.mobile-nav');
    const open = panel.hasAttribute('hidden');
    panel.toggleAttribute('hidden', !open);
    mobileButton.setAttribute('aria-expanded', String(open));
    mobileButton.innerHTML = open ? '<svg><use href="#i-close"/></svg>' : '<svg><use href="#i-menu"/></svg>';
  });

  // Modals
  let lastFocus = null;
  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('button,input,textarea,select')?.focus();
  };
  const closeModal = (modal) => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  };
  $$('[data-open]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.open;
    if (id === 'projectModal') {
      projectState = { step: 0, service: btn.dataset.service || '', engagement: btn.dataset.engagement || '', values: {} };
      renderProjectStep();
    }
    openModal(id);
  }));
  $$('[data-close]').forEach(btn => btn.addEventListener('click', () => closeModal(btn.closest('.modal-backdrop'))));
  $$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(backdrop); }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.modal-backdrop.open').forEach(closeModal);
  });

  // Industry selector
  const industries = {
    ngo: { number:'01', title:'For organisations creating development impact.', text:'Digital presence, project design, results frameworks and institutional support can work together to strengthen delivery and communicate impact.', chips:['Digital presence','Project development','M&E support'], service:'NGO & Development Support' },
    sme: { number:'02', title:'For businesses ready to work smarter and grow.', text:'A stronger digital presence, connected commerce and practical systems can help your team serve customers and manage operations with more confidence.', chips:['E-commerce','Business systems','Digital presence'], service:'Digital Solutions' },
    corporate: { number:'03', title:'For firms that need reliable digital capability.', text:'Custom platforms, workflow automation and strategic support can improve service delivery, internal coordination and client experience.', chips:['Custom applications','Automation','Digital transformation'], service:'Software Development' },
    education: { number:'04', title:'For institutions making learning more accessible.', text:'Digital learning environments, knowledge resources and management tools can support structured learning and organisational capacity development.', chips:['Learning platforms','Digital resources','Capacity building'], service:'Digital Learning' }
  };
  $$('.industry-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.industry-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
    tab.classList.add('active'); tab.setAttribute('aria-selected','true');
    const d = industries[tab.dataset.industry];
    $('#industryTitle').textContent = d.title;
    $('#industryText').textContent = d.text;
    $('#industryChips').innerHTML = d.chips.map(c => `<span>${c}</span>`).join('');
    $('.industry-detail-number').innerHTML = `${d.number} <span>/ 04</span>`;
    $('.industry-detail .button').dataset.service = d.service;
  }));

  // Process timeline
  const processSteps = [
    {icon:'i-search',title:'Discover what matters.',text:'We listen, ask the right questions and examine the context around your brief. Together, we clarify the challenge, the people affected and what a successful outcome should look like.',output:'A shared understanding of the need and agreed next steps.'},
    {icon:'i-chart',title:'Set a clear direction.',text:'We translate the discovery into a workable strategy, priorities, scope and delivery plan. Options and trade-offs are made visible before work begins.',output:'An agreed direction, scope and implementation roadmap.'},
    {icon:'i-pen',title:'Shape the experience.',text:'We define the structure, user journeys, visual language and technical architecture. You can review and refine the direction before detailed build work.',output:'A reviewed design direction and solution blueprint.'},
    {icon:'i-code',title:'Build with intent.',text:'We develop the agreed solution, connect the required components and keep communication open as the work takes shape.',output:'A working solution aligned to the agreed scope.'},
    {icon:'i-shield',title:'Test and refine.',text:'We check the experience, functionality, usability and relevant quality requirements. Issues are prioritised and resolved before handover.',output:'A validated solution ready for deployment or handover.'},
    {icon:'i-rocket',title:'Launch and hand over.',text:'We coordinate deployment, provide agreed documentation and knowledge transfer, and help the team understand how to use and manage the solution.',output:'A deployed or handed-over solution with clear next steps.'},
    {icon:'i-spark',title:'Support what comes next.',text:'Where agreed, we continue with maintenance, support, improvements or advisory input as your organisation and requirements evolve.',output:'A practical support path for continuity and improvement.'}
  ];
  let currentStep = 0;
  function setProcessStep(index) {
    currentStep = (index + processSteps.length) % processSteps.length;
    const d = processSteps[currentStep];
    $$('.process-step').forEach((btn,i) => { btn.classList.toggle('active', i === currentStep); btn.setAttribute('aria-selected', String(i === currentStep)); });
    $('#processIcon').innerHTML = `<use href="#${d.icon}"/>`;
    $('#processEyebrow').textContent = `STAGE ${String(currentStep+1).padStart(2,'0')} / 07`;
    $('#processTitle').textContent = d.title;
    $('#processText').textContent = d.text;
    $('#processOutput').textContent = d.output;
  }
  $$('.process-step').forEach(btn => btn.addEventListener('click', () => setProcessStep(Number(btn.dataset.step))));
  $('#processPrev').addEventListener('click', () => setProcessStep(currentStep-1));
  $('#processNext').addEventListener('click', () => setProcessStep(currentStep+1));

  // Project enquiry multi-step demo
  let projectState = { step:0, service:'', engagement:'', values:{} };
  const projectSteps = [
    { label:'What do you need help with?', intro:'Choose the area that best describes your requirement.', render:() => `
      <div class="choice-grid">${[
        ['Digital Solutions','Websites, portals and commerce'],['Software Development','Custom systems and applications'],['AI & Automation','Intelligent workflows and tools'],['NGO & Development Support','Project design, proposals and M&E'],['Business Advisory','Strategy and organisational support'],['Digital Learning','Learning platforms and academies']
      ].map(([n,d])=>`<label class="choice-option ${projectState.service===n?'selected':''}"><input type="radio" name="service" value="${n}" ${projectState.service===n?'checked':''}><b>${n}</b><small>${d}</small></label>`).join('')}</div>` , validate:() => projectState.service || 'Please select a service area.'},
    { label:'A little about your organisation', intro:'Help us understand who the work is for and how to reach you.', render:() => `<div class="field-grid"><div class="field"><label for="orgName">Organisation / business name</label><input id="orgName" name="orgName" placeholder="Organisation name" value="${esc(projectState.values.orgName||'')}"></div><div class="field"><label for="orgType">Organisation type</label><select id="orgType" name="orgType"><option value="">Select type</option>${['NGO / Development organisation','SME / Business','Corporate / Professional firm','Educational institution','Individual / Startup','Other'].map(x=>`<option ${projectState.values.orgType===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label for="contactName">Your name</label><input id="contactName" name="contactName" placeholder="Full name" value="${esc(projectState.values.contactName||'')}"></div><div class="field"><label for="contactEmail">Email address</label><input id="contactEmail" name="contactEmail" type="email" placeholder="name@organisation.com" value="${esc(projectState.values.contactEmail||'')}"></div></div>`, validate:() => {
      const v=projectState.values; if(!v.orgName?.trim())return 'Please enter your organisation or business name.'; if(!v.orgType)return 'Please select an organisation type.'; if(!v.contactName?.trim())return 'Please enter your name.'; if(!/^\S+@\S+\.\S+$/.test(v.contactEmail||''))return 'Please enter a valid email address.'; return true;
    }},
    { label:'Tell us about the challenge', intro:'A short description is enough for this first conversation.', render:() => `<div class="field"><label for="brief">What are you trying to achieve?</label><textarea id="brief" name="brief" placeholder="Describe the challenge, opportunity or idea..."></textarea></div><div class="field"><label for="success">What would a successful outcome look like? (optional)</label><textarea id="success" name="success" placeholder="What would be different when this work is successful?"></textarea></div>`, validate:() => (projectState.values.brief||'').trim().length >= 15 || 'Please add a little more detail (at least 15 characters).'},
    { label:'Timing and engagement details', intro:'These details help frame the next conversation. They are not a commitment.', render:() => `<div class="field-grid"><div class="field"><label for="timeline">Preferred timeframe</label><select id="timeline"><option value="">Select timeframe</option>${['As soon as practical','Within 1 month','1–3 months','3–6 months','Flexible / to be discussed'].map(x=>`<option ${projectState.values.timeline===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label for="budget">Indicative budget (optional)</label><select id="budget"><option value="">Prefer to discuss</option>${['Under ₦500,000','₦500,000 – ₦2 million','₦2 million – ₦5 million','₦5 million – ₦10 million','Above ₦10 million','Not yet determined'].map(x=>`<option ${projectState.values.budget===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div class="field"><label for="engagement">How would you like to engage?</label><select id="engagement"><option value="">Select an approach</option>${['Defined project','Ongoing partnership','Advisory engagement','Help me determine the right approach'].map(x=>`<option ${projectState.values.engagement===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label for="documents">Supporting documents</label><input id="documents" type="file" disabled><small style="font-size:7px;color:#999">Document upload will be enabled in the production client workspace.</small></div>`, validate:() => true},
    { label:'Review your project enquiry', intro:'Check the information below. In the live website, you will be able to submit securely or save the request to your client account.', render:() => `<div class="review-panel">${[['Service',projectState.service],['Organisation',projectState.values.orgName],['Organisation type',projectState.values.orgType],['Contact',projectState.values.contactName],['Email',projectState.values.contactEmail],['Brief',projectState.values.brief],['Timeframe',projectState.values.timeline||'Not specified'],['Budget',projectState.values.budget||'To be discussed'],['Engagement',projectState.values.engagement||projectState.engagement||'To be discussed']].map(([k,v])=>`<div class="review-row"><span>${k}</span><b>${esc(v||'—')}</b></div>`).join('')}</div>`,validate:() => true}
  ];
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function saveProjectFields(){
    const content=$('#projectStepContent');
    $$('input[name],textarea[name],select[name]',content).forEach(el=>projectState.values[el.name]=el.value);
    ['orgName','orgType','contactName','contactEmail','brief','success','timeline','budget','engagement'].forEach(id=>{const el=$('#'+id,content);if(el)projectState.values[id]=el.value;});
    const selected=$('input[name="service"]:checked',content);if(selected)projectState.service=selected.value;
  }
  function renderProjectStep(){
    const step=projectSteps[projectState.step];
    $('#projectStepLabel').textContent=`STEP ${String(projectState.step+1).padStart(2,'0')} OF 05`;
    $('#projectPercent').textContent=`${(projectState.step+1)*20}%`;
    $('#projectProgress').style.width=`${(projectState.step+1)*20}%`;
    $('#projectAsideIndex').textContent=`${String(projectState.step+1).padStart(2,'0')} — 05`;
    $('#projectModalTitle').textContent=step.label;
    $('#projectStepIntro').textContent=step.intro;
    $('#projectStepContent').innerHTML=step.render();
    $('#projectError').textContent='';
    $('#projectBack').disabled=projectState.step===0;
    $('#projectNext').innerHTML=projectState.step===4?'Complete preview <svg><use href="#i-arrow"/></svg>':'Continue <svg><use href="#i-arrow"/></svg>';
  }
  $('#projectStepContent').addEventListener('change', e=>{ if(e.target.name==='service'){projectState.service=e.target.value;$$('.choice-option').forEach(l=>l.classList.toggle('selected',l.querySelector('input').checked));} });
  $('#projectStepContent').addEventListener('input',saveProjectFields);
  $('#projectNext').addEventListener('click',()=>{
    saveProjectFields();const validation=projectSteps[projectState.step].validate();
    if(validation!==true){$('#projectError').textContent=validation;return;}
    if(projectState.step<4){projectState.step++;renderProjectStep();}else{$('#projectFormArea').hidden=true;$('#projectSuccess').hidden=false;}
  });
  $('#projectBack').addEventListener('click',()=>{saveProjectFields();if(projectState.step>0){projectState.step--;renderProjectStep();}});
  $$('.project-cta-link').forEach(a=>a.addEventListener('click',()=>{projectState={step:0,service:'Software Development',engagement:'',values:{brief:`I would like to discuss a platform similar to ${a.dataset.project}.`}};renderProjectStep();openModal('projectModal');}));
  $$('.solution-card').forEach(card=>card.addEventListener('click',e=>{e.preventDefault();projectState={step:0,service:card.dataset.service||'',engagement:'',values:{}};renderProjectStep();openModal('projectModal');}));
  $$('.resource-open').forEach(btn=>btn.addEventListener('click',()=>toast(`${btn.dataset.resource}: this is a sample content preview for the prototype.`)));

  // Client portal demo
  let authMode='signin';
  const authTabs=$$('.auth-tabs button');
  function setAuthMode(mode){
    authMode=mode;authTabs.forEach(t=>t.classList.toggle('active',t.dataset.authTab===mode));
    $('#portalTitle').innerHTML=mode==='signin'?'Your work.<br><em>One workspace.</em>':'Create your<br><em>client space.</em>';
    $('#authSubmit').innerHTML=(mode==='signin'?'Sign in to Client Portal':'Create demo account')+' <svg><use href="#i-arrow"/></svg>';
    $('#authDemoNote').textContent=mode==='signin'?'Prototype preview: use any valid email and a password of at least 6 characters to explore the simulated workspace.':'Prototype preview: account creation is simulated. Do not enter a real password or sensitive information.';
  }
  authTabs.forEach(t=>t.addEventListener('click',()=>setAuthMode(t.dataset.authTab)));
  $('#forgotPassword').addEventListener('click',()=>{ $('#authMessage').textContent='In the live portal, a secure password-reset link would be sent to your verified email.'; });
  $('#authForm').addEventListener('submit',e=>{
    e.preventDefault();const email=$('#authEmail').value.trim();const pass=$('#authPassword').value;
    if(!/^\S+@\S+\.\S+$/.test(email)||pass.length<6){$('#authMessage').textContent='Enter a valid email and a password of at least 6 characters.';return;}
    $('#portalAuth').hidden=true;$('#portalDashboard').hidden=false;$('#portalWelcomeEmail').textContent=`Signed in for preview as ${email}`;renderPortalTab('overview');
  });
  $('#portalSignOut').addEventListener('click',()=>{ $('#portalDashboard').hidden=true;$('#portalAuth').hidden=false;$('#authPassword').value='';$('#authMessage').textContent='You have exited the demonstration workspace.';setAuthMode('signin'); });
  const portalViews={
    overview:`<h3>Workspace overview</h3><p>Here is a sample snapshot of your engagement activity.</p><div class="portal-project-row"><div><b>Digital platform engagement</b><small>Discovery and planning · Updated recently</small></div><span class="status-pill">IN PROGRESS</span></div><div class="portal-project-row"><div><b>Business advisory support</b><small>Initial review · Sample record</small></div><span class="status-pill">REVIEW</span></div>`,
    projects:`<h3>My projects</h3><p>Project milestones and progress will be presented here.</p><div class="portal-project-row"><div><b>Digital platform engagement</b><small>Discover → Strategise → Design → Develop</small></div><span class="status-pill">IN PROGRESS</span></div><div class="portal-project-row"><div><b>Business advisory support</b><small>Scope confirmation and planning</small></div><span class="status-pill">UNDER REVIEW</span></div>`,
    documents:`<h3>Shared documents</h3><p>A central place for approved briefs, proposals, deliverables and reference files.</p><div class="portal-file-row"><div><b>Project brief.pdf</b><small>PDF · Sample file record</small></div><span class="status-pill">SHARED</span></div><div class="portal-file-row"><div><b>Scope and deliverables.docx</b><small>DOCX · Sample file record</small></div><span class="status-pill">SHARED</span></div><div class="portal-file-row"><div><b>Review notes.pdf</b><small>PDF · Sample file record</small></div><span class="status-pill">NEW</span></div>`,
    messages:`<h3>Messages and updates</h3><p>Project conversations and team updates will be kept together.</p><div class="portal-message-row"><div><b>Project coordination update</b><small>Sample message · 2 days ago</small></div><span class="status-pill">UPDATE</span></div><div class="portal-message-row"><div><b>Request for review</b><small>Sample message · 5 days ago</small></div><span class="status-pill">ACTION</span></div>`,
    billing:`<h3>Billing and statements</h3><p>Approved quotations, invoices and payment records can be accessed here.</p><div class="portal-bill-row"><div><b>Invoice preview — INV-0001</b><small>Illustrative billing record</small></div><span class="status-pill">SAMPLE</span></div><p>Actual billing information will only appear after secure integration with the production finance workflow.</p>`,
    profile:`<h3>Profile and organisation</h3><p>Account details and organisation information can be maintained here.</p><div class="field-grid"><div class="field"><label>Display name</label><input value="Client preview" aria-label="Display name" disabled></div><div class="field"><label>Organisation</label><input value="Sample organisation" aria-label="Organisation" disabled></div></div><p>Profile editing, team permissions and notification preferences will be enabled in the production portal.</p>`
  };
  function renderPortalTab(tab){$('#portalPanel').innerHTML=portalViews[tab]||portalViews.overview;$$('.portal-sidebar button').forEach(b=>b.classList.toggle('active',b.dataset.portalTab===tab));}
  $$('.portal-sidebar button').forEach(btn=>btn.addEventListener('click',()=>renderPortalTab(btn.dataset.portalTab)));

  // Knowledge Centre filtering/search
  const search=$('#resourceSearch');
  function filterResources(){
    const filter=$('.filter-chip.active')?.dataset.filter||'all';const q=search.value.toLowerCase().trim();
    $$('.resource-card').forEach(card=>{const matchCat=filter==='all'||card.dataset.category===filter;const matchText=!q||`${card.dataset.search} ${card.textContent}`.toLowerCase().includes(q);card.hidden=!(matchCat&&matchText);});
  }
  $$('.filter-chip').forEach(btn=>btn.addEventListener('click',()=>{$$('.filter-chip').forEach(b=>b.classList.remove('active'));btn.classList.add('active');filterResources();}));
  search.addEventListener('input',filterResources);

  // Dynamic CTA preselection
  $$('[data-service],[data-engagement]').forEach(btn=>{
    if(btn.hasAttribute('data-open')||btn.closest('a.solution-card')) return;
    btn.addEventListener('click',()=>{
      if(btn.dataset.service||btn.dataset.engagement){projectState={step:0,service:btn.dataset.service||'',engagement:btn.dataset.engagement||'',values:{}};renderProjectStep();}
    });
  });
})();
