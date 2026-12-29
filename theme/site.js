const backgroundVideo=document.querySelector('.backdrop video');
if(backgroundVideo){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function updatePlayback(){
    if(reduced.matches||document.hidden)backgroundVideo.pause();
    else backgroundVideo.play().catch(()=>{}); // The browser may block autoplay.
  }
  reduced.addEventListener('change',updatePlayback);
  document.addEventListener('visibilitychange',updatePlayback);
  updatePlayback();
}
// Keep galleries out of the document until a visitor opens the corresponding project.
for (const toggle of document.querySelectorAll('.project-actions button')) {
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  toggle.hidden = false;
  function collapse() {
    panel.querySelectorAll('video').forEach(video => video.pause());
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'View the build';
    toggle.focus({preventScroll:true});
    toggle.scrollIntoView({block:'nearest'});
  }
  toggle.addEventListener('click', () => {
    if (!panel.hidden) return collapse();
    const template = panel.querySelector('template');
    if (template) {
      template.replaceWith(template.content);
      panel.querySelector('.collapse').addEventListener('click', collapse);
    }
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Hide details';
    if (panel.getBoundingClientRect().top > innerHeight * .72)
      toggle.scrollIntoView({block:'start'});
  });
}
const form = document.querySelector('form');
if (form && !document.body.hasAttribute('data-preview')) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    if (button.disabled) return;
    const status = form.querySelector('[role=status]');
    const body = new FormData(form);
    if (!body.get('name').trim() || !body.get('message').trim()) {
      status.textContent = 'Please enter your name and a message.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {method:'POST',body,headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
      if (!response.ok) throw new Error();
      status.textContent = 'Thanks for reaching out. Your message was sent.';
      form.reset();
    } catch {
      status.textContent = 'Delivery couldn’t be confirmed. Your message is still here. Please try again.';
    } finally {button.disabled = false;}
  });
}
if ('IntersectionObserver' in window && !location.hash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrive');
      observer.unobserve(target);
    }
  });
  document.querySelectorAll('.item,.ongoing,.about,.contact').forEach(section => {
    if (section.getBoundingClientRect().top > innerHeight) observer.observe(section);
  });
}
